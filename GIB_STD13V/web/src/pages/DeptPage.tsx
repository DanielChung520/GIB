import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface Department {
  id: number;
  deptNo: string;
  deptName: string;
  deptShort: string;
  parentDept: string;
  manager: string;
  costCenter: string;
  status: string;
}

function genMockData(count: number): Department[] {
  const depts = [
    { name: "業務部", short: "業務" },
    { name: "財務部", short: "財務" },
    { name: "生產部", short: "生產" },
    { name: "資材部", short: "資材" },
    { name: "品保部", short: "品保" },
    { name: "資訊部", short: "資訊" },
    { name: "人資部", short: "人資" },
    { name: "研發部", short: "研發" },
    { name: "客服部", short: "客服" },
    { name: "物流部", short: "物流" },
  ];
  const managers = ["張經理", "李經理", "王經理", "陳經理", "林經理", "黃經理", "劉經理", "許經理", "蔡經理", "楊經理"];
  const data: Department[] = [];
  for (let i = 1; i <= count; i++) {
    const idx = (i - 1) % depts.length;
    const d = depts[idx];
    data.push({
      id: i,
      deptNo: `D${String(i).padStart(3, "0")}`,
      deptName: d.name,
      deptShort: d.short,
      parentDept: i > 5 ? "D001" : "",
      manager: managers[idx],
      costCenter: `CC${String(i).padStart(3, "0")}`,
      status: i % 8 === 0 ? "停用" : "啟用",
    });
  }
  return data;
}
const mockData = genMockData(30);


export function DeptPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Department>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.deptNo.toLowerCase().includes(q) ||
        d.deptName.toLowerCase().includes(q) ||
        d.deptShort.toLowerCase().includes(q) ||
        d.manager.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "deptNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "啟用" });
    setModalOpen(true);
  };

  const handleEdit = (item: Department) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save department:", formData);
    setModalOpen(false);
    setFormData({});
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setFormData({});
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="panel-fade">

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-4)", flexWrap: "wrap", gap: "var(--space-3)" }}>
        <h2 className="section-heading" style={{ marginBottom: 0 }}>部門列表</h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input type="text" className="text-input" placeholder="搜尋部門代號、名稱、主管..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增部門</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "deptNo"} dir={sortDir} onClick={() => toggleSort("deptNo")}>部門代號</SortableTh>
              <SortableTh active={sortField === "deptName"} dir={sortDir} onClick={() => toggleSort("deptName")}>部門名稱</SortableTh>
              <SortableTh active={sortField === "deptShort"} dir={sortDir} onClick={() => toggleSort("deptShort")}>簡稱</SortableTh>
              <SortableTh active={sortField === "manager"} dir={sortDir} onClick={() => toggleSort("manager")}>主管</SortableTh>
              <SortableTh active={sortField === "costCenter"} dir={sortDir} onClick={() => toggleSort("costCenter")}>成本中心</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.deptNo}</td>
                <td>{item.deptName}</td>
                <td>{item.deptShort}</td>
                <td>{item.manager}</td>
                <td>{item.costCenter}</td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: "rgba(34, 197, 94, 0.15)", color: "var(--success)" }}>{item.status}</span>
                </td>
                <td><div style={{ display: "flex", gap: "var(--space-1)" }}><button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作", arguments); }}><TrashIcon /></button></div></td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}>無資料</td></tr>
            )}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "var(--space-2)", padding: "var(--space-3) var(--space-4)", borderTop: "1px solid var(--border)", fontSize: "13px" }}>
            <span style={{ color: "var(--text-secondary)", marginRight: "var(--space-2)" }}>共 {filteredData.length} 筆</span>
            <button className="btn-small" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={safePage <= 1} style={{ opacity: safePage <= 1 ? 0.4 : 1 }}>{"\u2039"}</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button key={page} className="btn-small" onClick={() => setCurrentPage(page)} style={{ background: page === safePage ? "var(--accent)" : undefined, color: page === safePage ? "white" : undefined, borderColor: page === safePage ? "var(--accent)" : undefined, minWidth: "32px", justifyContent: "center" }}>{page}</button>
            ))}
            <button className="btn-small" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={safePage >= totalPages} style={{ opacity: safePage >= totalPages ? 0.4 : 1 }}>{"\u203A"}</button>
          </div>
        )}
      </div>

      <Modal open={modalOpen} title={formData.id ? "編輯部門" : "新增部門"} onClose={handleCloseModal}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group"><label>部門代號</label><input type="text" className="text-input" value={formData.deptNo || ""} onChange={(e) => setFormData({ ...formData, deptNo: e.target.value })} /></div>
          <div className="form-group"><label>部門名稱</label><input type="text" className="text-input" value={formData.deptName || ""} onChange={(e) => setFormData({ ...formData, deptName: e.target.value })} /></div>
          <div className="form-group"><label>簡稱</label><input type="text" className="text-input" value={formData.deptShort || ""} onChange={(e) => setFormData({ ...formData, deptShort: e.target.value })} /></div>
          <div className="form-group"><label>主管</label><input type="text" className="text-input" value={formData.manager || ""} onChange={(e) => setFormData({ ...formData, manager: e.target.value })} /></div>
          <div className="form-group"><label>成本中心</label><input type="text" className="text-input" value={formData.costCenter || ""} onChange={(e) => setFormData({ ...formData, costCenter: e.target.value })} /></div>
          <div className="form-group"><label>狀態</label><select className="select-input" value={formData.status || "啟用"} onChange={(e) => setFormData({ ...formData, status: e.target.value })}><option value="啟用">啟用</option><option value="停用">停用</option></select></div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseModal}>取消</button>
          <button className="btn-primary" onClick={handleSave}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
