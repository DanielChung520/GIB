export interface ColumnDef {
  name: string;
  type: string;
  notNull: boolean;
  comment: string;
}

export interface TableDef {
  comment: string;
  columns: ColumnDef[];
}

export interface SchemaProvider {
  getTable(name: string): Promise<TableDef | null>;
  getTables(): Promise<string[]>;
  close(): Promise<void>;
}
