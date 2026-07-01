import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface EndItem {
  id: number;
  period: string;
  periodName: string;
  endDate: string;
  bndAmount: number;
  taxAmount: number;
  totalAmount: number;
  status: string;
  remark: string;
}

function genMockData(): EndItem[] {
  const statuses = ["已結算", "未結算", "結算中"];
  const remarks = ["正常結算", "調整差異", "補結算", "冲销重结", ""];
  return Array.from({ length: 30 }, (_, i) => {
    const year = 2023 + Math.floor(i / 12);
    const month = (i % 12) + 1;
    const period = `${year}${String(month).padStart(2, "0")}`;
    const periodName = `${year}年${month}月`;
    const isSettled = i < 25;
    const bndAmount = isSettled ? Math.floor(Math.random() * 2000000 + 500000) : 0;
    const taxAmount = Math.floor(bndAmount * 0.05);
    const totalAmount = bndAmount + taxAmount;
    const day = isSettled ? String(Math.min(28, 15 + (i % 15))).padStart(2, "0") : "";
    return {
      id: i + 1,
      period,
      periodName,
      endDate: isSettled ? `${year}-${String(month).padStart(2, "0")}-${day}` : "",
      bndAmount,
      taxAmount,
      totalAmount,
      status: statuses[i % statuses.length],
      remark: remarks[i % remarks.length],
    };
  });
}

const mockData = genMockData();


export function EndPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<EndItem>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.period.toLowerCase().includes(q) ||
        d.periodName.toLowerCase().includes(q) ||
        d.status.includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "period");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "未結算" });
    setModalOpen(true);
  };

  const handleEdit = (item: EndItem) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleClose = (item: EndItem) => {
    console.log("Close period:", item.period);
  };

  const handleSave = () => {
    console.log("Save end:", formData);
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
        <h2 className="section-heading" style={{ marginBottom: 0 }}>結算列表</h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input type="text" className="text-input" placeholder="搜尋期間、狀態..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增期間</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "period"} dir={sortDir} onClick={() => toggleSort("period")}>期間</SortableTh>
              <SortableTh active={sortField === "periodName"} dir={sortDir} onClick={() => toggleSort("periodName")}>期間名稱</SortableTh>
              <SortableTh active={sortField === "endDate"} dir={sortDir} onClick={() => toggleSort("endDate")}>結算日期</SortableTh>
              <SortableTh active={sortField === "bndAmount"} dir={sortDir} onClick={() => toggleSort("bndAmount")}>保稅金額</SortableTh>
              <SortableTh active={sortField === "taxAmount"} dir={sortDir} onClick={() => toggleSort("taxAmount")}>稅額</SortableTh>
              <SortableTh active={sortField === "totalAmount"} dir={sortDir} onClick={() => toggleSort("totalAmount")}>合計</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <SortableTh active={sortField === "remark"} dir={sortDir} onClick={() => toggleSort("remark")}>備註</SortableTh>
              <th style={{ width: "140px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.period}</td>
                <td>{item.periodName}</td>
                <td>{item.endDate || "—"}</td>
                <td>{item.bndAmount.toLocaleString()}</td>
                <td>{item.taxAmount.toLocaleString()}</td>
                <td>{item.totalAmount.toLocaleString()}</td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: item.status === "已結算" ? "rgba(34, 197, 94, 0.15)" : "rgba(245, 158, 11, 0.15)", color: item.status === "已結算" ? "var(--success)" : "var(--warning)" }}>{item.status}</span>
                </td>
                <td>{item.remark || "—"}</td>
                <td>
                  <div style={{ display: "flex", gap: "var(--space-1)" }}>
                    {item.status === "未結算" && (
                      <button className="btn-small" onClick={() => handleClose(item)}>結算</button>
                    )}
                    <button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作", arguments); }}><TrashIcon /></button>
                  </div>
                </td>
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

      <Modal open={modalOpen} title={formData.id ? "編輯結算" : "新增結算"} onClose={handleCloseModal}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group"><label>期間</label><input type="text" className="text-input" value={formData.period || ""} onChange={(e) => setFormData({ ...formData, period: e.target.value })} /></div>
          <div className="form-group"><label>期間名稱</label><input type="text" className="text-input" value={formData.periodName || ""} onChange={(e) => setFormData({ ...formData, periodName: e.target.value })} /></div>
          <div className="form-group"><label>結算日期</label><input type="date" className="text-input" value={formData.endDate || ""} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} /></div>
          <div className="form-group"><label>保稅金額</label><input type="number" className="text-input" value={formData.bndAmount || ""} onChange={(e) => setFormData({ ...formData, bndAmount: Number(e.target.value) })} /></div>
          <div className="form-group"><label>稅額</label><input type="number" className="text-input" value={formData.taxAmount || ""} onChange={(e) => setFormData({ ...formData, taxAmount: Number(e.target.value) })} /></div>
          <div className="form-group"><label>狀態</label><select className="select-input" value={formData.status || "未結算"} onChange={(e) => setFormData({ ...formData, status: e.target.value })}><option value="未結算">未結算</option><option value="已結算">已結算</option></select></div>
          <div className="form-group" style={{ gridColumn: "span 2" }}><label>備註</label><textarea className="text-input" rows={2} value={formData.remark || ""} onChange={(e) => setFormData({ ...formData, remark: e.target.value })} /></div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseModal}>取消</button>
          <button className="btn-primary" onClick={handleSave}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
