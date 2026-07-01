#!/usr/bin/env python3
"""
fmb_to_react.py — FMB JSON + Schema JSON → React TSX 頁面產生器

Usage:
    python3 scripts/fmb_to_react.py                           # 全部產生
    python3 scripts/fmb_to_react.py --form 10001SGIB_RSN      # 單一表單
    python3 scripts/fmb_to_react.py --list                     # 列出可產生的表單

輸入:
    ../fmb_extracted/*.json   — fmb_struct_extractor.py 產出
    schema.json               — parse_schema.py 產出（175 張表）

輸出:
    ../src/pages/XxxPage.tsx  — 完整 React 頁面
"""

import json, re, os, sys
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
WEB_DIR = SCRIPT_DIR.parent
FMB_DIR = WEB_DIR.parent / "fmb_extracted"
SCHEMA_PATH = WEB_DIR / "schema.json"
OUTPUT_DIR = WEB_DIR / "src" / "pages"

# ── 表單代號 → 頁面名稱、主表、中文標題對照 ──
PAGE_MAP = {
    # [form_suffix] = (PageName, PrimaryTable, Title, Subtitle)
    "RSN": ("Reason", "BND_REASON", "原因代碼", "Reason Code (10001SGIB_RSN)"),
    "CUS": ("Customer", "BND_CUSTS", "客戶資料", "Customer Master (11001SGIB_CUS)"),
    "RLS": ("Release", "BND_RLS", "銷貨放行", "Release/Sales (10001SRLS_RLS)"),
    "BOM_M": ("Bom", "BND_BOM_M", "BOM 主檔", "BOM Master (10001SGIB_BOM)"),
    "PAR": ("Param", "BND_PARAMETER", "參數設定", "Parameter (10001SGIB_PAR)"),
    "BMU": ("Bmu", None, "保稅單位", "Bonded Unit (13001SGib_bmu)"),
    "DEPT": ("Dept", "SC_DEPT", "部門資料", "Department (SC_DEPT)"),
    "CUR": ("Currency", "CURRENCY", "幣別", "Currency (CURRENCY)"),
}


def load_schema():
    return json.loads(SCHEMA_PATH.read_text())


def find_fmb_files(form_filter=None):
    files = []
    for path in sorted(FMB_DIR.glob("*.json")):
        if form_filter and form_filter not in path.stem:
            continue
        files.append(path)
    return files


def extract_form_code(form_name):
    """從 10001SGIB_RSN 提取 RSN"""
    parts = form_name.split("_")
    return parts[-1] if len(parts) > 1 else form_name


def guess_table(fmb_data, schema, form_code):
    """猜測主資料表"""
    # 1. 從 PAGE_MAP 查
    for code, (_, table, _, _) in PAGE_MAP.items():
        if form_code == code or form_code.startswith(code):
            if table and table in schema:
                return table

    # 2. 從表單使用的 tables 清單找
    tables = fmb_data.get("tables", [])
    # 優先找 GIB_ 開頭的
    for t in tables:
        if t.upper() in schema:
            return t.upper()

    # 3. 用 form_code 猜（RSN → BND_RSN 或 GIB_RSN）
    for prefix in ["BND_", "GIB_", "SC_"]:
        guess = f"{prefix}{form_code}"
        if guess in schema:
            return guess

    return None


def ts_type(col_type):
    """Oracle type → TypeScript type"""
    t = col_type.upper()
    if "NUMBER" in t or "FLOAT" in t or "INT" in t:
        return "number"
    if "DATE" in t:
        return "string"
    return "string"


def to_camel(name):
    """BND_CUSTS → bndCusts / CODE → code"""
    parts = name.lower().split("_")
    return parts[0] + "".join(p.capitalize() for p in parts[1:])


def gen_interface(table_def, table_name):
    """產出 TypeScript interface"""
    lines = [f"interface {table_name.title().replace('_', '')} {{"]
    lines.append("  id: number;")
    for col in table_def["columns"]:
        name = to_camel(col["name"])
        t = ts_type(col["type"])
        lines.append(f"  {name}: {t};")
    lines.append("}")
    return "\n".join(lines)


def ts_val(col, var="i"):
    name = col["name"].upper()
    t = ts_type(col["type"])
    camel = to_camel(col["name"])
    prefix = camel[:4]
    if name == "CODE":
        return f'      {camel}: `{prefix}${{{var}}}`,'
    if t == "number":
        return f"      {camel}: {100} + {var},"
    if "DATE" in col["type"].upper():
        return f'      {camel}: `2025-${{String(Math.ceil({var} / 28)).padStart(2, "0")}}-${{String(({var} % 28) + 1).padStart(2, "0")}}`,'
    return f'      {camel}: `{prefix}${{{var}}}`,'


def gen_mock_data(table_def, table_name):
    cols = [c for c in table_def["columns"] if c["name"] != "ID"][:10]
    fields = [ts_val(c, "i") for c in cols]
    name = table_name.title().replace("_", "")
    return f"""function genMockData(count: number): {name}[] {{
  const data: {name}[] = [];
  for (let i = 1; i <= count; i++) {{
    data.push({{
      id: i,
{chr(10).join(fields)}
    }});
  }}
  return data;
}}"""


def gen_sortable_ths(cols):
    """產出 SortableTh 列表"""
    lines = []
    for col in cols:
        name = to_camel(col["name"])
        cmt = col["comment"] or name
        lines.append(f'              <SortableTh active={{sortField === "{name}"}} dir={{sortDir}} onClick={{() => toggleSort("{name}")}}>{cmt}</SortableTh>')
    lines.append('              <th style={{ width: "100px" }}>操作</th>')
    return "\n".join(lines)


def gen_tds(cols):
    """產出 tbody 的 td 列表"""
    lines = []
    for col in cols:
        name = to_camel(col["name"])
        if name == "status" or col["name"].upper().find("FLAG") >= 0:
            lines.append(f"""                <td>
                  <span style={{{{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: "rgba(34, 197, 94, 0.15)", color: "var(--success)" }}}}>
                    {{item.{name}}}
                  </span>
                </td>""")
        else:
            lines.append(f"                <td>{{item.{name}}}</td>")
    lines.append("""                <td><div style={{ display: "flex", gap: "var(--space-1)" }}><button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button></div></td>""")
    return "\n".join(lines)


def gen_form_fields(cols):
    """產出 Modal 表單欄位"""
    lines = []
    for i, col in enumerate(cols):
        name = to_camel(col["name"])
        cmt = col["comment"] or name
        t = ts_type(col["type"])
        inp_type = "number" if t == "number" else "text"
        span = ' style={{ gridColumn: "span 2" }}' if i == len(cols) - 1 and i % 2 == 1 else ""
        lines.append(f'          <div className="form-group"{span}><label>{cmt}</label><input type="{inp_type}" className="text-input" value={{formData.{name} || ""}} onChange={{(e) => setFormData({{ ...formData, {name}: {"Number(e.target.value)" if t == "number" else "e.target.value"} }})}} /></div>')
    return "\n".join(lines)


def gen_page(fmb_data, schema, form_filter=None):
    """產生一個 React Page"""
    form_name = fmb_data["form_name"]
    form_code = extract_form_code(form_name)
    page_key = form_code

    # 查 PAGE_MAP 或自動偵測
    info = PAGE_MAP.get(page_key)
    if info:
        page_name, primary_table, title, subtitle = info
    else:
        primary_table = guess_table(fmb_data, schema, form_code)
        page_name = form_code.title().replace("_", "")
        title = primary_table or form_name
        subtitle = form_name

    if not primary_table or primary_table not in schema:
        print(f"  SKIP {form_name}: table {primary_table} not in schema")
        return None

    table_def = schema[primary_table]
    # 顯示用的欄位（排除 ID 等系統欄位）
    display_cols = [
        c for c in table_def["columns"]
        if c["name"] not in ("ID", "Q_ID", "Q_POSITION", "Q_TYPE", "REMARK")
    ][:10]  # 最多 10 欄
    form_cols = table_def["columns"][:8]  # Modal 表單欄位

    first_field = to_camel(display_cols[0]["name"]) if display_cols else "id"

    interface_str = gen_interface(table_def, primary_table)
    mock_str = gen_mock_data(table_def, primary_table)
    th_str = gen_sortable_ths(display_cols)
    td_str = gen_tds(display_cols)
    form_str = gen_form_fields(form_cols)

    search_parts = []
    for c in display_cols:
        n = to_camel(c["name"])
        if ts_type(c["type"]) == "number":
            search_parts.append(f"        String(d.{n}).includes(q)")
        else:
            search_parts.append(f"        d.{n}.toLowerCase().includes(q)")
    search_fields = " ||\n".join(search_parts)

    page = f"""import {{ useState, useMemo }} from "react";
import {{ Modal }} from "../components/Modal";
import {{ useSort }} from "../hooks/useSort";
import {{ SortableTh }} from "../components/SortableTh";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

{interface_str}

{mock_str}

const mockData = genMockData(30);

const pageSize = 12;

export function {page_name}Page() {{
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<{primary_table.title().replace('_', '')}>>({{}});

  const filteredData = useMemo(() => {{
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        {search_fields}
    );
  }}, [searchQuery]);

  const {{ sortedData, sortField, sortDir, toggleSort }} = useSort(filteredData, "{first_field}");
  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {{
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }}, [sortedData, safePage]);

  const handleAdd = () => {{ setFormData({{}}); setModalOpen(true); }};
  const handleEdit = (item: {primary_table.title().replace('_', '')}) => {{ setFormData({{ ...item }}); setModalOpen(true); }};
  const handleSave = () => {{ console.log("Save", formData); setModalOpen(false); setFormData({{}}); }};
  const handleCloseModal = () => {{ setModalOpen(false); setFormData({{}}); }};
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {{ setSearchQuery(e.target.value); setCurrentPage(1); }};

  return (
    <div className="panel-fade">
      <div className="panel-header">
        <div>
          <h1 className="panel-title">{title}</h1>
          <p className="panel-subtitle">{subtitle}</p>
        </div>
      </div>

      <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-4)", flexWrap: "wrap", gap: "var(--space-3)" }}}}>
        <h2 className="section-heading" style={{{{ marginBottom: 0 }}}}>{title}列表</h2>
        <div style={{{{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}}}>
          <input type="text" className="text-input" placeholder="搜尋..." value={{searchQuery}} onChange={{handleSearch}} style={{{{ width: "260px" }}}} />
          <button className="btn-primary" onClick={{handleAdd}}>+ 新增</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
{th_str}
            </tr>
          </thead>
          <tbody>
            {{paginatedData.map((item) => (
              <tr key={{item.id}}>
{td_str}
              </tr>
            ))}}
            {{paginatedData.length === 0 && (
              <tr><td colSpan={{{len(display_cols) + 1}}} style={{{{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}}}>無資料</td></tr>
            )}}
          </tbody>
        </table>

        {{totalPages > 1 && (
          <div style={{{{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "var(--space-2)", padding: "var(--space-3) var(--space-4)", borderTop: "1px solid var(--border)", fontSize: "13px" }}}}>
            <span style={{{{ color: "var(--text-secondary)", marginRight: "var(--space-2)" }}}}>共 {{filteredData.length}} 筆</span>
            <button className="btn-small" onClick={{() => setCurrentPage((p) => Math.max(1, p - 1))}} disabled={{safePage <= 1}} style={{{{ opacity: safePage <= 1 ? 0.4 : 1 }}}}>{{"\\u2039"}}</button>
            {{Array.from({{ length: totalPages }}, (_, i) => i + 1).map((page) => (
              <button key={{page}} className="btn-small" onClick={{() => setCurrentPage(page)}} style={{{{ background: page === safePage ? "var(--accent)" : undefined, color: page === safePage ? "white" : undefined, borderColor: page === safePage ? "var(--accent)" : undefined, minWidth: "32px", justifyContent: "center" }}}}>{{page}}</button>
            ))}}
            <button className="btn-small" onClick={{() => setCurrentPage((p) => Math.min(totalPages, p + 1))}} disabled={{safePage >= totalPages}} style={{{{ opacity: safePage >= totalPages ? 0.4 : 1 }}}}>{{"\\u203A"}}</button>
          </div>
        )}}
      </div>

      <Modal open={{modalOpen}} title={{formData.id ? "編輯" : "新增"}} onClose={{handleCloseModal}}>
        <div style={{{{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}}}>
{form_str}
        </div>
        <div style={{{{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}}}>
          <button className="btn-secondary" onClick={{handleCloseModal}}>取消</button>
          <button className="btn-primary" onClick={{handleSave}}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}}
"""
    return page


def main():
    schema = load_schema()
    form_filter = None

    if "--list" in sys.argv:
        print("可產生的表單與對應頁面：")
        for path in sorted(FMB_DIR.glob("*.json")):
            d = json.loads(path.read_text())
            fn = d["form_name"]
            fc = extract_form_code(fn)
            info = PAGE_MAP.get(fc)
            table = info[1] if info else guess_table(d, schema, fc)
            name = info[0] if info else fc.title()
            print(f"  {fn:30s} → {name}Page.tsx  ({table or '?'})")
        return

    if "--form" in sys.argv:
        idx = sys.argv.index("--form")
        form_filter = sys.argv[idx + 1]

    files = find_fmb_files(form_filter)
    if not files:
        print("No matching fmb files found")
        return

    generated = 0
    for path in files:
        d = json.loads(path.read_text())
        result = gen_page(d, schema, form_filter)
        if result:
            form_code = extract_form_code(d["form_name"])
            info = PAGE_MAP.get(form_code)
            page_name = info[0] if info else form_code.title().replace("_", "")
            out_path = OUTPUT_DIR / f"{page_name}Page.tsx"
            out_path.write_text(result)
            print(f"  ✓ {page_name}Page.tsx")
            generated += 1

    print(f"\nDone: {generated} pages generated")


if __name__ == "__main__":
    main()
