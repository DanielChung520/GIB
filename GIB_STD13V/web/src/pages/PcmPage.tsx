import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface PcmItem {
  id: number;
  pcmNo: string;
  pcmName: string;
  pcmSpec: string;
  unit: string;
  stdCost: number;
  curCode: string;
  bndFlag: string;
  status: string;
}

function genMockData(count: number): PcmItem[] {
  const data: PcmItem[] = [];
  const curCodes = ["TWD", "USD", "EUR", "JPY"];
  for (let i = 1; i <= count; i++) {
    data.push({
      id: i,
      pcmNo: `PCM${String(i).padStart(3, "0")}`,
      pcmName: `產品名稱 ${i}`,
      pcmSpec: `規格 ${i}`,
      unit: "PCS",
      stdCost: 100 + i * 10,
      curCode: curCodes[i % curCodes.length],
      bndFlag: i % 3 === 0 ? "N" : "Y",
      status: i % 5 === 0 ? "停用" : "啟用",
    });
  }
  return data;
}

const mockData = genMockData(30);

export function PcmPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<PcmItem>>({});

  const pageSize = useAutoPageSize({ layout: "single" });

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.pcmNo.toLowerCase().includes(q) ||
        d.pcmName.toLowerCase().includes(q) ||
        d.pcmSpec.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "pcmNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "啟用", bndFlag: "Y", curCode: "TWD" });
    setModalOpen(true);
  };

  const handleEdit = (item: PcmItem) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save PCM:", formData);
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
        <h2 className="section-heading" style={{ marginBottom: 0 }}>成品列表</h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input type="text" className="text-input" placeholder="搜尋料號、名稱、規格..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增成品</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "pcmNo"} dir={sortDir} onClick={() => toggleSort("pcmNo")}>料號</SortableTh>
              <SortableTh active={sortField === "pcmName"} dir={sortDir} onClick={() => toggleSort("pcmName")}>名稱</SortableTh>
              <SortableTh active={sortField === "pcmSpec"} dir={sortDir} onClick={() => toggleSort("pcmSpec")}>規格</SortableTh>
              <SortableTh active={sortField === "unit"} dir={sortDir} onClick={() => toggleSort("unit")}>單位</SortableTh>
              <SortableTh active={sortField === "stdCost"} dir={sortDir} onClick={() => toggleSort("stdCost")}>標準成本</SortableTh>
              <SortableTh active={sortField === "curCode"} dir={sortDir} onClick={() => toggleSort("curCode")}>幣別</SortableTh>
              <SortableTh active={sortField === "bndFlag"} dir={sortDir} onClick={() => toggleSort("bndFlag")}>保稅</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.pcmNo}</td>
                <td>{item.pcmName}</td>
                <td>{item.pcmSpec}</td>
                <td>{item.unit}</td>
                <td>{item.stdCost.toFixed(2)}</td>
                <td>{item.curCode}</td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: item.bndFlag === "Y" ? "rgba(34, 197, 94, 0.15)" : "rgba(239, 68, 68, 0.15)", color: item.bndFlag === "Y" ? "var(--success)" : "var(--danger)" }}>
                    {item.bndFlag === "Y" ? "是" : "否"}
                  </span>
                </td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: "rgba(34, 197, 94, 0.15)", color: "var(--success)" }}>{item.status}</span>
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
            <span style={{ color: "var(--text-secondary)", marginRight: "var(--space-2)" }}>共 {sortedData.length} 筆</span>
            <button className="btn-small" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={safePage <= 1} style={{ opacity: safePage <= 1 ? 0.4 : 1 }}>{"\u2039"}</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button key={page} className="btn-small" onClick={() => setCurrentPage(page)} style={{ background: page === safePage ? "var(--accent)" : undefined, color: page === safePage ? "white" : undefined, borderColor: page === safePage ? "var(--accent)" : undefined, minWidth: "32px", justifyContent: "center" }}>{page}</button>
            ))}
            <button className="btn-small" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={safePage >= totalPages} style={{ opacity: safePage >= totalPages ? 0.4 : 1 }}>{"\u203A"}</button>
          </div>
        )}
      </div>

      <Modal open={modalOpen} title={formData.id ? "編輯成品" : "新增成品"} onClose={handleCloseModal}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group"><label>料號</label><input type="text" className="text-input" value={formData.pcmNo || ""} onChange={(e) => setFormData({ ...formData, pcmNo: e.target.value })} /></div>
          <div className="form-group"><label>名稱</label><input type="text" className="text-input" value={formData.pcmName || ""} onChange={(e) => setFormData({ ...formData, pcmName: e.target.value })} /></div>
          <div className="form-group"><label>規格</label><input type="text" className="text-input" value={formData.pcmSpec || ""} onChange={(e) => setFormData({ ...formData, pcmSpec: e.target.value })} /></div>
          <div className="form-group"><label>單位</label><input type="text" className="text-input" value={formData.unit || ""} onChange={(e) => setFormData({ ...formData, unit: e.target.value })} /></div>
          <div className="form-group"><label>標準成本</label><input type="number" className="text-input" step="0.01" value={formData.stdCost || ""} onChange={(e) => setFormData({ ...formData, stdCost: Number(e.target.value) })} /></div>
          <div className="form-group"><label>幣別</label><select className="select-input" value={formData.curCode || "TWD"} onChange={(e) => setFormData({ ...formData, curCode: e.target.value })}><option value="TWD">TWD</option><option value="USD">USD</option><option value="EUR">EUR</option><option value="JPY">JPY</option></select></div>
          <div className="form-group"><label>保稅</label><select className="select-input" value={formData.bndFlag || "Y"} onChange={(e) => setFormData({ ...formData, bndFlag: e.target.value })}><option value="Y">是</option><option value="N">否</option></select></div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseModal}>取消</button>
          <button className="btn-primary" onClick={handleSave}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
