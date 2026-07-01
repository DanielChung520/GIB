"""
CRUD Generator for GIB_STD13V
Reads fmb_extracted/*.json → produces DDL + Service + Page
"""
import json, os, re, sys
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
EXTRACTED = BASE / "fmb_extracted"

MODULE_NAMES = {
    "DIS": "保稅帳務管理", "GIB": "基礎資料管理", "IEP": "進出口",
    "CIEP": "進出口", "MAC": "機器設備", "OUT": "委外加工",
    "RLS": "銷貨放行", "SC": "系統設置", "SSC": "系統設置",
    "SGIB": "基礎資料管理", "SRLS": "銷貨放行", "SMAC": "機器設備",
}


def parse_name(name):
    m = re.match(r'(\d+S)?([A-Z]+)_(.+)', name)
    if m:
        return {"module": m.group(2), "func": m.group(3),
                "module_name": MODULE_NAMES.get(m.group(2), m.group(2)),
                "display": m.group(3).replace("_", " ").title()}
    return {"module": "GIB", "func": name, "module_name": "基礎資料管理", "display": name}


def generate_ddl(name, table):
    return '-- DDL for ' + name + '\nCREATE TABLE IF NOT EXISTS "' + table + '" (\n  "ID" SERIAL PRIMARY KEY,\n  "CODE" VARCHAR(50),\n  "NAME" VARCHAR(200),\n  "STATUS" VARCHAR(10) DEFAULT \'Y\',\n  "CREATE_USER" VARCHAR(50),\n  "CREATE_DATE" TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);\n'


def generate_service(name, table):
    cls = ''.join(w.capitalize() for w in re.split(r'[_\\W]+', name.split("_", 1)[-1]))
    if not cls[0].isalpha():
        cls = "X" + cls
    q = chr(96)  # backtick
    return f'''import type {{ PgSchemaProvider }} from "../providers/pg-schema.js";

export class {cls}Service {{
  constructor(private schema: PgSchemaProvider) {{}}

  async list() {{
    return this.schema.query({q}SELECT * FROM "{table}"{q});
  }}
  async get(id: number) {{
    const rows = await this.schema.query({q}SELECT * FROM "{table}" WHERE "ID" = $1{q}, [id]);
    return rows[0] || null;
  }}
  async create(data: any) {{
    const res = await this.schema.query({q}INSERT INTO "{table}" ("CODE","NAME") VALUES ($1,$2) RETURNING *{q}, [data.code, data.name]);
    return res.rows?.[0] || null;
  }}
  async update(id: number, data: any) {{
    const res = await this.schema.query({q}UPDATE "{table}" SET "CODE"=$1,"NAME"=$2 WHERE "ID"=$3 RETURNING *{q}, [data.code, data.name, id]);
    return res.rows?.[0] || null;
  }}
  async delete(id: number) {{
    await this.schema.query({q}DELETE FROM "{table}" WHERE "ID" = $1{q}, [id]);
  }}
}}
'''


def generate_page(name, table, display):
    cls = name.split("_")[-1].title() + "Page"
    return '''import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { EditIcon, TrashIcon } from "../components/Icons";

interface ''' + cls + '''Item {
  id: number; code: string; name: string; status: string;
}

function genMock(n: number): ''' + cls + '''Item[] {
  return Array.from({length: n}, (_, i) => ({
    id: i + 1, code: "C" + String(i+1).padStart(3,"0"),
    name: "''' + display + ''' " + (i+1), status: "Y",
  }));
}

export function ''' + cls + '''() {
  const [data, setData] = useState(genMock(30));
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState<Partial<''' + cls + '''Item>>({});
  const ps = 10;

  const filtered = useMemo(() => {
    if (!search) return data;
    const q = search.toLowerCase();
    return data.filter(d => d.code.includes(q) || d.name.includes(q));
  }, [data, search]);

  const paged = filtered.slice((page - 1) * ps, page * ps);

  const handleEdit = (item: ''' + cls + '''Item) => { setForm(item); setModal(true); };
  const handleDelete = (item: ''' + cls + '''Item) => {
    if (!confirm("Delete " + item.code + "?")) return;
    setData(d => d.filter(x => x.id !== item.id));
  };
  const handleSave = () => {
    setData(d => {
      const i = d.findIndex(x => x.id === form.id);
      if (i >= 0) { const n = [...d]; n[i] = form as ''' + cls + '''Item; return n; }
      return [{...form, id: Date.now()} as ''' + cls + '''Item, ...d];
    });
    setModal(false);
  };

  return (
    <div className="panel-fade">
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:"var(--space-4)"}}>
        <input className="text-input" placeholder="Search..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{width:"260px"}} />
        <button className="btn-primary" onClick={() => { setForm({}); setModal(true); }}>+ Add</button>
      </div>
      <table className="data-table">
        <thead><tr><th>Code</th><th>Name</th><th>Status</th><th style={{width:"90px"}}>Actions</th></tr></thead>
        <tbody>
          {paged.map(item => (
            <tr key={item.id}>
              <td>{item.code}</td><td>{item.name}</td><td>{item.status}</td>
              <td><div style={{display:"flex",gap:"var(--space-1)"}}>
                <button className="btn-small edit" title="Edit" onClick={() => handleEdit(item)}><EditIcon /></button>
                <button className="btn-small danger" title="Delete" onClick={() => handleDelete(item)}><TrashIcon /></button>
              </div></td>
            </tr>
          ))}
        </tbody>
      </table>
      <Modal open={modal} title={form.id ? "Edit" : "Add"} onClose={() => setModal(false)}>
        <div className="form-group"><label>Code</label><input className="text-input" value={form.code || ""} onChange={e => setForm({...form, code: e.target.value})} /></div>
        <div className="form-group"><label>Name</label><input className="text-input" value={form.name || ""} onChange={e => setForm({...form, name: e.target.value})} /></div>
        <div style={{display:"flex",justifyContent:"flex-end",gap:"var(--space-3)",marginTop:"var(--space-4)"}}>
          <button className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
          <button className="btn-primary" onClick={handleSave}>Save</button>
        </div>
      </Modal>
    </div>
  );
}
'''


def main():
    target = sys.argv[1] if len(sys.argv) > 1 else None
    for fp in sorted(EXTRACTED.glob("*.json")):
        name = fp.stem
        if name.startswith("_") or (target and target not in name):
            continue
        data = json.loads(fp.read_text())
        p = parse_name(name)
        tables = data.get("tables", [])
        # Pick the most specific table: prefer table containing the function name, then BND/GIB prefix, then first
        func_upper = p["func"].upper()
        table = next((t for t in tables if func_upper in t.upper() and not t.startswith("H_")), None)
        if not table:
            table = next((t for t in tables if ("BND_" + func_upper[:3]) in t), None)
        if not table:
            table = next((t for t in tables if t.startswith("BND_") or t.startswith("GIB_")), tables[0] if tables else "UNKNOWN")
        print(f"{name:40s} {p['module_name']:12s} {table:25s} {data.get('estimated_complexity','?')}")

        if target:
            outdir = BASE / "generated" / name
            outdir.mkdir(parents=True, exist_ok=True)
            (outdir / f"{name}.sql").write_text(generate_ddl(name, table))
            (outdir / f"{name}.service.ts").write_text(generate_service(name, table))
            (outdir / f"{name}.page.tsx").write_text(generate_page(name, table, p["display"]))
            print(f"  -> Generated in {outdir}/")


if __name__ == "__main__":
    main()
