import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface MacBegItem {
  id: number;
  begNo: string;
  begDate: string;
  itemNo: string;
  itemName: string;
  qty: number;
  unit: string;
  amount: number;
  whCode: string;
  status: string;
}

function genMockData(count: number): MacBegItem[] {
  const names = ["CNC 加工機", "雷射切割機", "自動焊接機", "3D 列印機", "品檢設備", "沖壓機", "成型機", "塗裝設備", "包裝機", "物流設備"];
  const units = ["台", "套", "組", "部", "架"];
  const warehouses = ["WH01", "WH02", "WH03", "WH04"];
  const statuses = ["已確認", "待確認", "已作廢"];
  const data: MacBegItem[] = [];
  for (let i = 1; i <= count; i++) {
    const idx = (i - 1) % names.length;
    const month = String(Math.floor((i - 1) / 10) + 1).padStart(2, "0");
    data.push({
      id: i,
      begNo: `BEG${String(i).padStart(3, "0")}`,
      begDate: `2025-${month}-01`,
      itemNo: `MAC${String((i % 20) + 1).padStart(3, "0")}`,
      itemName: names[idx],
      qty: (i % 10) + 1,
      unit: units[idx % units.length],
      amount: Math.round((Math.random() * 2000000 + 200000) / 1000) * 1000,
      whCode: warehouses[idx % warehouses.length],
      status: statuses[i % 3],
    });
  }
  return data;
}
const mockData = genMockData(30);


export function MacBegPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<MacBegItem>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.begNo.toLowerCase().includes(q) ||
        d.itemNo.toLowerCase().includes(q) ||
        d.itemName.toLowerCase().includes(q) ||
        d.whCode.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "begNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "已確認", begDate: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  const handleEdit = (item: MacBegItem) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save MAC BEG:", formData);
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
        <h2 className="section-heading" style={{ marginBottom: 0 }}>期初列表</h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input type="text" className="text-input" placeholder="搜尋期初號、料號、名稱..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增期初</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "begNo"} dir={sortDir} onClick={() => toggleSort("begNo")}>期初號</SortableTh>
              <SortableTh active={sortField === "begDate"} dir={sortDir} onClick={() => toggleSort("begDate")}>日期</SortableTh>
              <SortableTh active={sortField === "itemNo"} dir={sortDir} onClick={() => toggleSort("itemNo")}>料號</SortableTh>
              <SortableTh active={sortField === "itemName"} dir={sortDir} onClick={() => toggleSort("itemName")}>名稱</SortableTh>
              <SortableTh active={sortField === "qty"} dir={sortDir} onClick={() => toggleSort("qty")}>數量</SortableTh>
              <SortableTh active={sortField === "unit"} dir={sortDir} onClick={() => toggleSort("unit")}>單位</SortableTh>
              <SortableTh active={sortField === "amount"} dir={sortDir} onClick={() => toggleSort("amount")}>金額</SortableTh>
              <SortableTh active={sortField === "whCode"} dir={sortDir} onClick={() => toggleSort("whCode")}>倉庫</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.begNo}</td>
                <td>{item.begDate}</td>
                <td>{item.itemNo}</td>
                <td>{item.itemName}</td>
                <td>{item.qty}</td>
                <td>{item.unit}</td>
                <td>{item.amount.toLocaleString()}</td>
                <td>{item.whCode}</td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: "rgba(34, 197, 94, 0.15)", color: "var(--success)" }}>{item.status}</span>
                </td>
                <td><div style={{ display: "flex", gap: "var(--space-1)" }}><button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作", arguments); }}><TrashIcon /></button></div></td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr><td colSpan={10} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}>無資料</td></tr>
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

      <Modal open={modalOpen} title={formData.id ? "編輯期初" : "新增期初"} onClose={handleCloseModal}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group"><label>期初號</label><input type="text" className="text-input" value={formData.begNo || ""} onChange={(e) => setFormData({ ...formData, begNo: e.target.value })} /></div>
          <div className="form-group"><label>日期</label><input type="date" className="text-input" value={formData.begDate || ""} onChange={(e) => setFormData({ ...formData, begDate: e.target.value })} /></div>
          <div className="form-group"><label>料號</label><input type="text" className="text-input" value={formData.itemNo || ""} onChange={(e) => setFormData({ ...formData, itemNo: e.target.value })} /></div>
          <div className="form-group"><label>名稱</label><input type="text" className="text-input" value={formData.itemName || ""} onChange={(e) => setFormData({ ...formData, itemName: e.target.value })} /></div>
          <div className="form-group"><label>數量</label><input type="number" className="text-input" value={formData.qty || ""} onChange={(e) => setFormData({ ...formData, qty: Number(e.target.value) })} /></div>
          <div className="form-group"><label>單位</label><input type="text" className="text-input" value={formData.unit || ""} onChange={(e) => setFormData({ ...formData, unit: e.target.value })} /></div>
          <div className="form-group"><label>金額</label><input type="number" className="text-input" value={formData.amount || ""} onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })} /></div>
          <div className="form-group"><label>倉庫</label><input type="text" className="text-input" value={formData.whCode || ""} onChange={(e) => setFormData({ ...formData, whCode: e.target.value })} /></div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseModal}>取消</button>
          <button className="btn-primary" onClick={handleSave}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
