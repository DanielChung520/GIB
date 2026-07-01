import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface RlaqItem {
  id: number;
  rlaqNo: string;
  rlaqDate: string;
  rlaNo: string;
  custNo: string;
  custName: string;
  itemNo: string;
  itemName: string;
  qty: number;
  appType: string;
  status: string;
}

function genMockData(count: number): RlaqItem[] {
  const custs = [
    ["C001", "鴻海精密"], ["C002", "台積電"], ["C003", "聯發科技"], ["C004", "日月光"],
    ["C005", "廣達電腦"], ["C006", "仁寶電腦"], ["C007", "英業達"], ["C008", "緯創資通"],
    ["C009", "和碩聯合"], ["C010", "華碩電腦"],
  ];
  const items = [
    ["PCM001", "智慧型手機主板"], ["PCM002", "筆記型電腦機殼"], ["PCM003", "平板電腦面板"],
    ["PCM004", "穿戴式裝置外殼"], ["PCM005", "伺服器機架"], ["PCM006", "網通設備"],
    ["PCM007", "汽車電子模組"], ["PCM008", "工業控制板"], ["PCM009", "電源供應器"],
    ["PCM010", "光學鏡頭模組"],
  ];
  const statuses = ["已查詢", "待查詢"];
  const data: RlaqItem[] = [];
  for (let i = 1; i <= count; i++) {
    const custIdx = (i - 1) % custs.length;
    const itemIdx = (i - 1) % items.length;
    const statusIdx = (i - 1) % statuses.length;
    data.push({
      id: i,
      rlaqNo: `RLAQ${String(i).padStart(4, "0")}`,
      rlaqDate: `2025-${String(Math.floor((i - 1) / 10) + 6).padStart(2, "0")}-${String((i % 28) + 1).padStart(2, "0")}`,
      rlaNo: `RLA${String(i).padStart(4, "0")}`,
      custNo: custs[custIdx][0],
      custName: custs[custIdx][1],
      itemNo: items[itemIdx][0],
      itemName: items[itemIdx][1],
      qty: Math.floor(Math.random() * 5000) + 100,
      appType: "放行申請",
      status: statuses[statusIdx],
    });
  }
  return data;
}
const mockData = genMockData(30);


export function RlaqPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<RlaqItem>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.rlaqNo.toLowerCase().includes(q) ||
        d.rlaNo.toLowerCase().includes(q) ||
        d.custNo.toLowerCase().includes(q) ||
        d.custName.toLowerCase().includes(q) ||
        d.itemNo.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "rlaqNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "待查詢", appType: "放行申請", rlaqDate: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  const handleEdit = (item: RlaqItem) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleQuery = (item: RlaqItem) => {
    console.log("Query RLAQ:", item.rlaqNo);
  };

  const handleSave = () => {
    console.log("Save RLAQ:", formData);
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
        <h2 className="section-heading" style={{ marginBottom: 0 }}>查詢列表</h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input type="text" className="text-input" placeholder="搜尋查詢號、申請號、客戶..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增查詢</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "rlaqNo"} dir={sortDir} onClick={() => toggleSort("rlaqNo")}>查詢號</SortableTh>
              <SortableTh active={sortField === "rlaqDate"} dir={sortDir} onClick={() => toggleSort("rlaqDate")}>日期</SortableTh>
              <SortableTh active={sortField === "rlaNo"} dir={sortDir} onClick={() => toggleSort("rlaNo")}>申請號</SortableTh>
              <SortableTh active={sortField === "custNo"} dir={sortDir} onClick={() => toggleSort("custNo")}>客戶代號</SortableTh>
              <SortableTh active={sortField === "custName"} dir={sortDir} onClick={() => toggleSort("custName")}>客戶名稱</SortableTh>
              <SortableTh active={sortField === "itemNo"} dir={sortDir} onClick={() => toggleSort("itemNo")}>料號</SortableTh>
              <SortableTh active={sortField === "itemName"} dir={sortDir} onClick={() => toggleSort("itemName")}>名稱</SortableTh>
              <SortableTh active={sortField === "qty"} dir={sortDir} onClick={() => toggleSort("qty")}>數量</SortableTh>
              <SortableTh active={sortField === "appType"} dir={sortDir} onClick={() => toggleSort("appType")}>申請類型</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "140px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.rlaqNo}</td>
                <td>{item.rlaqDate}</td>
                <td>{item.rlaNo}</td>
                <td>{item.custNo}</td>
                <td>{item.custName}</td>
                <td>{item.itemNo}</td>
                <td>{item.itemName}</td>
                <td>{item.qty}</td>
                <td>{item.appType}</td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: item.status === "已查詢" ? "rgba(34, 197, 94, 0.15)" : "rgba(245, 158, 11, 0.15)", color: item.status === "已查詢" ? "var(--success)" : "var(--warning)" }}>{item.status}</span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "var(--space-1)" }}>
                    {item.status === "待查詢" && (
                      <button className="btn-small" onClick={() => handleQuery(item)}>查詢</button>
                    )}
                    <button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作", arguments); }}><TrashIcon /></button>
                  </div>
                </td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr><td colSpan={11} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}>無資料</td></tr>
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

      <Modal open={modalOpen} title={formData.id ? "編輯查詢" : "新增查詢"} onClose={handleCloseModal}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group"><label>查詢號</label><input type="text" className="text-input" value={formData.rlaqNo || ""} onChange={(e) => setFormData({ ...formData, rlaqNo: e.target.value })} /></div>
          <div className="form-group"><label>日期</label><input type="date" className="text-input" value={formData.rlaqDate || ""} onChange={(e) => setFormData({ ...formData, rlaqDate: e.target.value })} /></div>
          <div className="form-group"><label>申請號</label><input type="text" className="text-input" value={formData.rlaNo || ""} onChange={(e) => setFormData({ ...formData, rlaNo: e.target.value })} /></div>
          <div className="form-group"><label>客戶代號</label><input type="text" className="text-input" value={formData.custNo || ""} onChange={(e) => setFormData({ ...formData, custNo: e.target.value })} /></div>
          <div className="form-group"><label>客戶名稱</label><input type="text" className="text-input" value={formData.custName || ""} onChange={(e) => setFormData({ ...formData, custName: e.target.value })} /></div>
          <div className="form-group"><label>料號</label><input type="text" className="text-input" value={formData.itemNo || ""} onChange={(e) => setFormData({ ...formData, itemNo: e.target.value })} /></div>
          <div className="form-group"><label>名稱</label><input type="text" className="text-input" value={formData.itemName || ""} onChange={(e) => setFormData({ ...formData, itemName: e.target.value })} /></div>
          <div className="form-group"><label>數量</label><input type="number" className="text-input" value={formData.qty || ""} onChange={(e) => setFormData({ ...formData, qty: Number(e.target.value) })} /></div>
          <div className="form-group"><label>申請類型</label><input type="text" className="text-input" value={formData.appType || ""} onChange={(e) => setFormData({ ...formData, appType: e.target.value })} /></div>
          <div className="form-group"><label>狀態</label><select className="select-input" value={formData.status || "待查詢"} onChange={(e) => setFormData({ ...formData, status: e.target.value })}><option value="待查詢">待查詢</option><option value="已查詢">已查詢</option></select></div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseModal}>取消</button>
          <button className="btn-primary" onClick={handleSave}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
