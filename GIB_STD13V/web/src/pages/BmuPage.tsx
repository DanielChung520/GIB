import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface BmuItem {
  id: number;
  bmuNo: string;
  bmuName: string;
  bmuType: string;
  bndNo: string;
  addr: string;
  tel: string;
  contact: string;
  status: string;
}

function genMockData(count: number): BmuItem[] {
  const bmuTypes = ["倉庫", "工廠", "保稅倉"];
  const data: BmuItem[] = [];
  for (let i = 1; i <= count; i++) {
    data.push({
      id: i,
      bmuNo: `BMU${String(i).padStart(3, "0")}`,
      bmuName: `保稅單位 ${i}`,
      bmuType: bmuTypes[i % bmuTypes.length],
      bndNo: `BND${String(i).padStart(4, "0")}`,
      addr: `台北市${i}號`,
      tel: `02-${String(1000 + i).padStart(4, "0")}-${String(1000 + i * 2).padStart(4, "0")}`,
      contact: `聯絡人${i}`,
      status: i % 5 === 0 ? "停用" : "啟用",
    });
  }
  return data;
}

const mockData = genMockData(30);


export function BmuPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<BmuItem>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.bmuNo.toLowerCase().includes(q) ||
        d.bmuName.toLowerCase().includes(q) ||
        d.bmuType.toLowerCase().includes(q) ||
        d.bndNo.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "bmuNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "啟用", bmuType: "倉庫" });
    setModalOpen(true);
  };

  const handleEdit = (item: BmuItem) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save BMU:", formData);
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
        <h2 className="section-heading" style={{ marginBottom: 0 }}>單位列表</h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input type="text" className="text-input" placeholder="搜尋單位代號、名稱、類型..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增單位</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "bmuNo"} dir={sortDir} onClick={() => toggleSort("bmuNo")}>單位代號</SortableTh>
              <SortableTh active={sortField === "bmuName"} dir={sortDir} onClick={() => toggleSort("bmuName")}>單位名稱</SortableTh>
              <SortableTh active={sortField === "bmuType"} dir={sortDir} onClick={() => toggleSort("bmuType")}>類型</SortableTh>
              <SortableTh active={sortField === "bndNo"} dir={sortDir} onClick={() => toggleSort("bndNo")}>保稅編號</SortableTh>
              <SortableTh active={sortField === "addr"} dir={sortDir} onClick={() => toggleSort("addr")}>地址</SortableTh>
              <SortableTh active={sortField === "tel"} dir={sortDir} onClick={() => toggleSort("tel")}>電話</SortableTh>
              <SortableTh active={sortField === "contact"} dir={sortDir} onClick={() => toggleSort("contact")}>聯絡人</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.bmuNo}</td>
                <td>{item.bmuName}</td>
                <td>{item.bmuType}</td>
                <td>{item.bndNo}</td>
                <td>{item.addr}</td>
                <td>{item.tel}</td>
                <td>{item.contact}</td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: item.status === "啟用" ? "rgba(34, 197, 94, 0.15)" : "rgba(239, 68, 68, 0.15)", color: item.status === "啟用" ? "var(--success)" : "var(--danger)" }}>{item.status}</span>
                </td>
                <td><div style={{ display: "flex", gap: "var(--space-1)" }}><button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作", arguments); }}><TrashIcon /></button></div></td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr><td colSpan={9} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}>無資料</td></tr>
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

      <Modal open={modalOpen} title={formData.id ? "編輯單位" : "新增單位"} onClose={handleCloseModal}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group"><label>單位代號</label><input type="text" className="text-input" value={formData.bmuNo || ""} onChange={(e) => setFormData({ ...formData, bmuNo: e.target.value })} /></div>
          <div className="form-group"><label>單位名稱</label><input type="text" className="text-input" value={formData.bmuName || ""} onChange={(e) => setFormData({ ...formData, bmuName: e.target.value })} /></div>
          <div className="form-group"><label>類型</label><select className="select-input" value={formData.bmuType || "倉庫"} onChange={(e) => setFormData({ ...formData, bmuType: e.target.value })}><option value="倉庫">倉庫</option><option value="工廠">工廠</option></select></div>
          <div className="form-group"><label>保稅編號</label><input type="text" className="text-input" value={formData.bndNo || ""} onChange={(e) => setFormData({ ...formData, bndNo: e.target.value })} /></div>
          <div className="form-group"><label>電話</label><input type="text" className="text-input" value={formData.tel || ""} onChange={(e) => setFormData({ ...formData, tel: e.target.value })} /></div>
          <div className="form-group"><label>聯絡人</label><input type="text" className="text-input" value={formData.contact || ""} onChange={(e) => setFormData({ ...formData, contact: e.target.value })} /></div>
          <div className="form-group" style={{ gridColumn: "span 2" }}><label>地址</label><input type="text" className="text-input" value={formData.addr || ""} onChange={(e) => setFormData({ ...formData, addr: e.target.value })} /></div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseModal}>取消</button>
          <button className="btn-primary" onClick={handleSave}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
