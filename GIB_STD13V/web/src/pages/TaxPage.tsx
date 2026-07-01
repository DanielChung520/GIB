import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface TaxItem {
  id: number;
  taxCode: string;
  taxName: string;
  taxRate: number;
  taxType: string;
  taxDesc: string;
  effDate: string;
  status: string;
}

function genMockData(count: number): TaxItem[] {
  const names = ["營業稅", "關稅", "貨物稅", "健康福利捐", "所得稅扣繳", "印花稅", "土地增值稅", "特種貨物稅", "奢侈稅", "能源稅"];
  const types = ["加值型", "從價稅", "從量稅", "扣繳", "特別稅"];
  const data: TaxItem[] = [];
  for (let i = 1; i <= count; i++) {
    const idx = i - 1;
    const rate = Math.round(Math.random() * 20 * 10) / 10;
    data.push({
      id: i,
      taxCode: `T${String(i).padStart(3, "0")}`,
      taxName: names[idx % names.length],
      taxRate: rate,
      taxType: types[idx % types.length],
      taxDesc: `${names[idx % names.length]} ${rate > 0 ? rate + "%" : "依規定"}`,
      effDate: `2025-${String((i % 12) + 1).padStart(2, "0")}-01`,
      status: i % 6 === 0 ? "停用" : "啟用",
    });
  }
  return data;
}
const mockData = genMockData(30);

export function TaxPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<TaxItem>>({});

  const pageSize = useAutoPageSize({ layout: "single" });

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.taxCode.toLowerCase().includes(q) ||
        d.taxName.toLowerCase().includes(q) ||
        d.taxType.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "taxCode");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "啟用", effDate: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  const handleEdit = (item: TaxItem) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save tax:", formData);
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
        <h2 className="section-heading" style={{ marginBottom: 0 }}>稅則列表</h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input type="text" className="text-input" placeholder="搜尋稅則代號、名稱、類型..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增稅則</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "taxCode"} dir={sortDir} onClick={() => toggleSort("taxCode")}>稅則代號</SortableTh>
              <SortableTh active={sortField === "taxName"} dir={sortDir} onClick={() => toggleSort("taxName")}>稅則名稱</SortableTh>
              <SortableTh active={sortField === "taxRate"} dir={sortDir} onClick={() => toggleSort("taxRate")}>稅率(%)</SortableTh>
              <SortableTh active={sortField === "taxType"} dir={sortDir} onClick={() => toggleSort("taxType")}>類型</SortableTh>
              <SortableTh active={sortField === "taxDesc"} dir={sortDir} onClick={() => toggleSort("taxDesc")}>說明</SortableTh>
              <SortableTh active={sortField === "effDate"} dir={sortDir} onClick={() => toggleSort("effDate")}>生效日</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.taxCode}</td>
                <td>{item.taxName}</td>
                <td>{item.taxRate.toFixed(2)}</td>
                <td>{item.taxType}</td>
                <td>{item.taxDesc}</td>
                <td>{item.effDate}</td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: "rgba(34, 197, 94, 0.15)", color: "var(--success)" }}>{item.status}</span>
                </td>
                <td><div style={{ display: "flex", gap: "var(--space-1)" }}><button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作", arguments); }}><TrashIcon /></button></div></td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr><td colSpan={8} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}>無資料</td></tr>
            )}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "var(--space-2)", padding: "var(--space-3) var(--space-4)", borderTop: "1px solid var(--border)", fontSize: "13px" }}>
            <span style={{ color: "var(--text-secondary)", marginRight: "var(--space-2)" }}>共 {sortedData.length} 筆</span>
            <button className="btn-small" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={safePage <= 1} style={{ opacity: safePage <= 1 ? 0.4 : 1 }}>{"\u2039"}</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button key={page} className="btn-small" onClick={() => setCurrentPage(page)} style={{ background: page === safePage ? "var(--accent)" : undefined, color: page === safePage ? "white" : undefined, borderColor: page === safePage ? "var(--accent)" : undefined, minWidth: "32px", justifyContent: "center" }}>{page}</button>
            ))}
            <button className="btn-small" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={safePage >= totalPages} style={{ opacity: safePage >= totalPages ? 0.4 : 1 }}>{"\u203A"}</button>
          </div>
        )}
      </div>

      <Modal open={modalOpen} title={formData.id ? "編輯稅則" : "新增稅則"} onClose={handleCloseModal}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group"><label>稅則代號</label><input type="text" className="text-input" value={formData.taxCode || ""} onChange={(e) => setFormData({ ...formData, taxCode: e.target.value })} /></div>
          <div className="form-group"><label>稅則名稱</label><input type="text" className="text-input" value={formData.taxName || ""} onChange={(e) => setFormData({ ...formData, taxName: e.target.value })} /></div>
          <div className="form-group"><label>稅率(%)</label><input type="number" className="text-input" step="0.01" value={formData.taxRate || ""} onChange={(e) => setFormData({ ...formData, taxRate: Number(e.target.value) })} /></div>
          <div className="form-group"><label>類型</label><select className="select-input" value={formData.taxType || "加值型"} onChange={(e) => setFormData({ ...formData, taxType: e.target.value })}><option value="加值型">加值型</option><option value="從價稅">從價稅</option><option value="從量稅">從量稅</option><option value="扣繳">扣繳</option></select></div>
          <div className="form-group"><label>生效日</label><input type="date" className="text-input" value={formData.effDate || ""} onChange={(e) => setFormData({ ...formData, effDate: e.target.value })} /></div>
          <div className="form-group" style={{ gridColumn: "span 2" }}><label>說明</label><textarea className="text-input" rows={2} value={formData.taxDesc || ""} onChange={(e) => setFormData({ ...formData, taxDesc: e.target.value })} /></div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseModal}>取消</button>
          <button className="btn-primary" onClick={handleSave}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
