#!/usr/bin/env python3
"""
Parse Oracle Schema HTML (TOAD export) into schema.json

Usage:
    python3 parse_schema.py                                    # 解析所有表存到 schema.json
    python3 parse_schema.py --table BND_REASON                 # 只查一張表
    python3 parse_schema.py --search 客戶                      # 搜尋表名/註解

Output: schema.json — 供 fmb_to_react.py 離線查表
"""

import re
import json
import sys
from pathlib import Path

SCHEMA_HTML_DIR = Path(__file__).resolve().parent.parent.parent / "技術文件" / "GIBSYS_Schema" / "manager_cmmt_tables"
OUTPUT = Path(__file__).resolve().parent.parent / "schema.json"


def parse_table_html(path: Path) -> dict | None:
    html = path.read_text(encoding="utf-8")
    html = html.replace("&nbsp;", "")

    # Table name
    m = re.search(r"Table\s+(\w+)", html)
    if not m:
        return None
    table_name = m.group(1).upper()

    # Chinese comment (inside <CAPTION> tag)
    m = re.search(r'<CAPTION[^>]*>\s*<i>\s*([^<]+?)\s*</i>\s*</CAPTION>', html)
    comment = m.group(1).strip() if m else ""

    # Columns
    columns = []
    rows = re.findall(r"<TR>.*?</TR>", html, re.DOTALL)
    for row in rows:
        cols = re.findall(r"<TD[^>]*>(.*?)</TD>", row, re.DOTALL)
        if len(cols) < 5:
            continue
        clean = [re.sub(r"<[^>]+>", "", c).strip() for c in cols[:5]]
        col_num = clean[0]
        if not col_num.isdigit():
            continue
        col_name = clean[1].upper()
        col_type = clean[2]
        not_null = clean[3] == "Y"
        col_comment = clean[4] if clean[4] and clean[4] != "&nbsp;" else ""
        columns.append({
            "name": col_name,
            "type": col_type,
            "notNull": not_null,
            "comment": col_comment,
        })

    return {
        "table": table_name,
        "comment": comment,
        "columns": columns,
    }


def build_schema():
    tables = {}
    for path in sorted(SCHEMA_HTML_DIR.glob("*.htm")):
        result = parse_table_html(path)
        if result:
            tables[result["table"]] = {
                "comment": result["comment"],
                "columns": result["columns"],
            }
    return tables


def main():
    if not SCHEMA_HTML_DIR.exists():
        print(f"Error: schema HTML dir not found: {SCHEMA_HTML_DIR}")
        sys.exit(1)

    if "--table" in sys.argv:
        idx = sys.argv.index("--table")
        name = sys.argv[idx + 1].upper()
        path = SCHEMA_HTML_DIR / f"{name.lower()}.htm"
        if not path.exists():
            # Try matching partial
            matches = list(SCHEMA_HTML_DIR.glob(f"*{name.lower()}*.htm"))
            if not matches:
                print(f"Table {name} not found")
                sys.exit(1)
            path = matches[0]
        result = parse_table_html(path)
        if result:
            print(json.dumps(result, indent=2, ensure_ascii=False))
        return

    if "--search" in sys.argv:
        idx = sys.argv.index("--search")
        keyword = sys.argv[idx + 1].lower()
        for path in sorted(SCHEMA_HTML_DIR.glob("*.htm")):
            html = path.read_text(encoding="utf-8")
            if keyword in html.lower():
                m = re.search(r"Table\s+(\w+)", html)
                name = m.group(1) if m else path.stem
                m = re.search(r"<center>\s*<h2>\s*([^<]+?)\s*</h2>", html)
                comment = m.group(1).strip() if m else ""
                print(f"{name:30s} {comment}")
        return

    # Default: build full schema.json
    tables = build_schema()
    OUTPUT.write_text(json.dumps(tables, indent=2, ensure_ascii=False))
    print(f"Written {len(tables)} tables to {OUTPUT}")


if __name__ == "__main__":
    main()
