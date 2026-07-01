/**
 * FormService — 通用表單 CRUD 服務（PostgreSQL 真實版）
 */

import type { PgSchemaProvider } from "../providers/pg-schema.js";
import type { TableDef } from "../types/schema.js";

export class FormService {
  constructor(private schema: PgSchemaProvider) {}

  async getTable(name: string): Promise<TableDef | null> {
    return this.schema.getTable(name);
  }

  async list(tableName: string): Promise<Record<string, unknown>[]> {
    const rows = await this.schema.query(`SELECT * FROM "${tableName.toUpperCase()}"`);
    return rows;
  }

  async getByKey(
    tableName: string,
    keyColumn: string,
    keyValue: string
  ): Promise<Record<string, unknown> | null> {
    const rows = await this.schema.query(
      `SELECT * FROM "${tableName.toUpperCase()}" WHERE "${keyColumn}" = $1`,
      [keyValue]
    );
    return rows[0] ?? null;
  }

  async create(tableName: string, data: Record<string, unknown>): Promise<void> {
    const cols = Object.keys(data);
    const placeholders = cols.map((_, i) => `$${i + 1}`).join(", ");
    const values = Object.values(data);

    await this.schema.query(
      `INSERT INTO "${tableName.toUpperCase()}" ("${cols.join('", "')}") VALUES (${placeholders})`,
      values
    );
  }

  async update(
    tableName: string,
    keyColumn: string,
    keyValue: string,
    data: Record<string, unknown>
  ): Promise<void> {
    const cols = Object.keys(data);
    const setClause = cols.map((c, i) => `"${c}" = $${i + 1}`).join(", ");
    const values = [...Object.values(data), keyValue];

    await this.schema.query(
      `UPDATE "${tableName.toUpperCase()}" SET ${setClause} WHERE "${keyColumn}" = $${values.length}`,
      values
    );
  }

  async delete(tableName: string, keyColumn: string, keyValue: string): Promise<void> {
    await this.schema.query(
      `DELETE FROM "${tableName.toUpperCase()}" WHERE "${keyColumn}" = $1`,
      [keyValue]
    );
  }
}
