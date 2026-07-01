import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { SchemaProvider, TableDef } from "../types/schema";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SCHEMA_PATH = resolve(__dirname, "../../../web/schema.json");

export class FileSchemaProvider implements SchemaProvider {
  private data: Record<string, TableDef> | null = null;

  private load(): Record<string, TableDef> {
    if (!this.data) {
      this.data = JSON.parse(readFileSync(SCHEMA_PATH, "utf-8"));
    }
    return this.data!;
  }

  async getTable(name: string): Promise<TableDef | null> {
    const key = name.toUpperCase();
    return this.load()[key] ?? null;
  }

  async getTables(): Promise<string[]> {
    return Object.keys(this.load()).sort();
  }

  async close() {
    // no-op
  }
}
