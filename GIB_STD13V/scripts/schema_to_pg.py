#!/usr/bin/env python3
"""
schema_to_pg.py — 將 schema.json（Oracle 類型）轉換為 PostgreSQL DDL

使用方式:
    python3 scripts/schema_to_pg.py [schema.json] [output.sql]

預設:
    輸入: GIB_STD13V/web/schema.json
    輸出: GIB_STD13V/scripts/init_postgres.sql
"""

import json
import re
import sys
from pathlib import Path

# ── Oracle → PostgreSQL 類型對照表 ──
TYPE_MAP = {
    "VARCHAR2": "VARCHAR",
    "NVARCHAR2": "VARCHAR",
    "CHAR": "CHAR",
    "NCHAR": "CHAR",
    "NUMBER": "NUMERIC",
    "FLOAT": "DOUBLE PRECISION",
    "DATE": "TIMESTAMP",
    "TIMESTAMP": "TIMESTAMP",
    "CLOB": "TEXT",
    "NCLOB": "TEXT",
    "BLOB": "BYTEA",
    "LONG": "TEXT",
    "RAW": "BYTEA",
    "ROWID": "VARCHAR(18)",
}


def oracle_type_to_pg(oracle_type: str) -> str:
    """將 Oracle 類型字串轉為 PostgreSQL 類型。"""
    oracle_type = oracle_type.strip().upper()

    # 處理帶精度的 NUMBER，例如 NUMBER(10,2) → NUMERIC(10,2)
    m = re.match(r"NUMBER\s*\((\d+)(?:\s*,\s*(\d+))?\)", oracle_type)
    if m:
        p1, p2 = m.group(1), m.group(2)
        if p2:
            return f"NUMERIC({p1},{p2})"
        return f"NUMERIC({p1})"

    # 處理 VARCHAR2(100 BYTE) → VARCHAR(100)
    m = re.match(r"(VARCHAR2|NVARCHAR2|CHAR|NCHAR)\s*\((\d+)\s*(?:BYTE|CHAR)?\)", oracle_type)
    if m:
        base = TYPE_MAP.get(m.group(1), m.group(1))
        return f"{base}({m.group(2)})"

    # 純類型名稱
    for ora, pg in TYPE_MAP.items():
        if oracle_type.startswith(ora):
            return pg

    # 未知類型：保守回傳 TEXT
    return "TEXT"


def build_create_table(table_name: str, table_def: dict) -> str:
    """產生單張表的 CREATE TABLE 語句。"""
    lines = []
    pk_cols = []

    for col in table_def["columns"]:
        col_name = col["name"]
        col_type = oracle_type_to_pg(col["type"])
        nullable = "NOT NULL" if col.get("notNull") else "NULL"
        comment = col.get("comment", "")
        lines.append(f'    "{col_name}" {col_type} {nullable}')

        # 簡易 PK 推測：名為 ID 且 NOT NULL
        if col_name.upper() == "ID" and col.get("notNull"):
            pk_cols.append(col_name)

    # 組裝 CREATE TABLE
    ddl = f'CREATE TABLE IF NOT EXISTS "{table_name}" (\n'
    ddl += ",\n".join(lines)

    if pk_cols:
        ddl += f',\n    PRIMARY KEY ("{pk_cols[0]}")'

    ddl += "\n);\n"

    # 加上表層註解
    table_comment = table_def.get("comment", "")
    if table_comment:
        esc = table_comment.replace("'", "''")
        ddl += f'COMMENT ON TABLE "{table_name}" IS \'{esc}\';\n'

    # 加上欄位註解
    for col in table_def["columns"]:
        col_comment = col.get("comment", "")
        if col_comment:
            esc = col_comment.replace("'", "''")
            ddl += f'COMMENT ON COLUMN "{table_name}"."{col["name"]}" IS \'{esc}\';\n'

    return ddl + "\n"


def main():
    # 預設路徑
    base_dir = Path(__file__).parent.parent.resolve()
    input_path = Path(sys.argv[1]) if len(sys.argv) > 1 else base_dir / "web" / "schema.json"
    output_path = Path(sys.argv[2]) if len(sys.argv) > 2 else base_dir / "scripts" / "init_postgres.sql"

    print(f"[INFO] 讀取: {input_path}")
    with open(input_path, "r", encoding="utf-8") as f:
        schema = json.load(f)

    print(f"[INFO] 共 {len(schema)} 張表")

    ddl_all = []
    ddl_all.append("-- ============================================")
    ddl_all.append("-- Auto-generated PostgreSQL DDL from schema.json")
    ddl_all.append("-- Tool: scripts/schema_to_pg.py")
    ddl_all.append("-- ============================================")
    ddl_all.append("")
    ddl_all.append("-- 啟用 UTF8 與民國年支援擴充（可選）")
    ddl_all.append("CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";")
    ddl_all.append("")

    # 可選：只產出核心表，或全部表
    # 預設產出全部
    for table_name in sorted(schema.keys()):
        table_def = schema[table_name]
        ddl = build_create_table(table_name, table_def)
        ddl_all.append(ddl)

    with open(output_path, "w", encoding="utf-8") as f:
        f.write("\n".join(ddl_all))

    print(f"[OK] 已寫入 {output_path}")
    print(f"     總行數: {len(ddl_all)} 行 SQL")


if __name__ == "__main__":
    main()
