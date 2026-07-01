import pg from "pg";
import type { SchemaProvider, TableDef } from "../types/schema.js";

const { Pool } = pg;

/**
 * PgSchemaProvider — 直接連線 PostgreSQL
 *
 * 環境變數:
 *   PGHOST     (預設 localhost)
 *   PGPORT     (預設 5432)
 *   PGDATABASE (預設 gibsys)
 *   PGUSER     (預設 gibuser)
 *   PGPASSWORD (預設 gibpass)
 */
export class PgSchemaProvider implements SchemaProvider {
  private pool: pg.Pool;
  private cache: Map<string, TableDef | null> = new Map();

  constructor() {
    this.pool = new Pool({
      host: process.env.PGHOST ?? "localhost",
      port: Number(process.env.PGPORT ?? 5432),
      database: process.env.PGDATABASE ?? "gibsys",
      user: process.env.PGUSER ?? "gibuser",
      password: process.env.PGPASSWORD ?? "gibpass",
    });
  }

  async getTable(name: string): Promise<TableDef | null> {
    const key = name.toUpperCase();
    if (this.cache.has(key)) return this.cache.get(key)!;

    const { rows } = await this.pool.query(
      `
      SELECT c.column_name, c.data_type, c.is_nullable, pgd.description AS comment
      FROM information_schema.columns c
      LEFT JOIN pg_class pc ON pc.relname = c.table_name AND pc.relnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public')
      LEFT JOIN pg_description pgd ON pgd.objoid = pc.oid AND pgd.objsubid = c.ordinal_position
      WHERE c.table_name = $1 AND c.table_schema = 'public'
      ORDER BY c.ordinal_position
      `,
      [key]
    );

    if (rows.length === 0) {
      this.cache.set(key, null);
      return null;
    }

    const tableDef: TableDef = {
      comment: "",
      columns: rows.map((r: any) => ({
        name: r.column_name,
        type: r.data_type,
        notNull: r.is_nullable === "NO",
        comment: r.comment ?? "",
      })),
    };

    this.cache.set(key, tableDef);
    return tableDef;
  }

  async getTables(): Promise<string[]> {
    const { rows } = await this.pool.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`
    );
    return rows.map((r: any) => r.table_name);
  }

  async query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]> {
    const { rows } = await this.pool.query(sql, params);
    return rows as T[];
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}
