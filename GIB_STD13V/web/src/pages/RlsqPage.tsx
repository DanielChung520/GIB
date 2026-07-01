import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface RlsqItem {
  id: number;
  rlsqNo: string;
  rlsqDate: string;
  rlsNo: string;
  custNo: string;
  custName: string;
  itemNo: string;
  itemName: string;
  qty: number;
  queryType: string;
  status: string;
}

function genMockData(): RlsqItem[] {
  const customers = [
    { no: "C001", name: "鴻海精密" },
    { no: "C002", name: "台積電" },
    { no: "C003", name: "聯發科技" },
    { no: "C004", name: "日月光" },
    { no: "C005", name: "廣達電腦" },
    { no: "C006", name: "仁寶電子" },
    { no: "C007", name: "英業達" },
    { no: "C008", name: "緯創資通" },
    { no: "C009", name: "華碩電腦" },
    { no: "C010", name: "宏碁集團" },
    { no: "C011", name: "友達光電" },
    { no: "C012", name: "群創光電" },
    { no: "C013", name: "晶電科技" },
    { no: "C014", name: "億光電子" },
    { no: "C015", name: "欣興電子" },
  ];
  const items = [
    { no: "PCM001", name: "智慧型手機主板" },
    { no: "PCM002", name: "筆記型電腦機殼" },
    { no: "PCM003", name: "平板電腦面板" },
    { no: "PCM004", name: "穿戴式裝置外殼" },
    { no: "PCM005", name: "伺服器機架" },
    { no: "PCM006", name: "汽車電子模組" },
    { no: "PCM007", name: "工業控制面板" },
    { no: "PCM008", name: "醫療設備主板" },
    { no: "PCM009", name: "顯示器驅動板" },
    { no: "PCM010", name: "電源供應器" },
    { no: "PCM011", name: "網通設備外殼" },
    { no: "PCM012", name: "遊戲機主機板" },
    { no: "PCM013", name: "LED 驅動模組" },
    { no: "PCM014", name: "觸控感測器" },
    { no: "PCM015", name: "攝影模組" },
  ];
  const queryTypes = ["放行查詢", "通關查詢", "押號查詢", "退押查詢", "結案查詢"];
  const statuses = ["已查詢", "待查詢"];
  const rng = (seed: number) => { let s = seed; return () => { s = (s * 16807 + 0) % 2147483647; return (s - 1) / 2147483646; }; };
  const rand = rng(66);

  return Array.from({ length: 30 }, (_, i) => {
    const cust = customers[i % customers.length];
    const item = items[i % items.length];
    const month = 1 + Math.floor(rand() * 11);
    const day = 1 + Math.floor(rand() * 27);
    return {
      id: i + 1,
      rlsqNo: `RLSQ${String(i + 1).padStart(3, "0")}`,
      rlsqDate: `2025-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      rlsNo: `RLS${String(i + 1).padStart(3, "0")}`,
      custNo: cust.no,
      custName: cust.name,
      itemNo: item.no,
      itemName: item.name,
      qty: Math.floor(rand() * 4500) + 100,
      queryType: queryTypes[i % queryTypes.length],
      status: statuses[Math.floor(rand() * 2)],
    };
  });
}

const mockData = genMockData();


export function RlsqPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<RlsqItem>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.rlsqNo.toLowerCase().includes(q) ||
        d.rlsNo.toLowerCase().includes(q) ||
        d.custNo.toLowerCase().includes(q) ||
        d.custName.toLowerCase().includes(q) ||
        d.itemNo.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "rlsqNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "待查詢", queryType: "放行查詢", rlsqDate: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  const handleEdit = (item: RlsqItem) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleQuery = (item: RlsqItem) => {
    console.log("Query RLSQ:", item.rlsqNo);
  };

  const handleSave = () => {
    console.log("Save RLSQ:", formData);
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
          <input type="text" className="text-input" placeholder="搜尋查詢號、放行號、客戶..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增查詢</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "rlsqNo"} dir={sortDir} onClick={() => toggleSort("rlsqNo")}>查詢號</SortableTh>
              <SortableTh active={sortField === "rlsqDate"} dir={sortDir} onClick={() => toggleSort("rlsqDate")}>日期</SortableTh>
              <SortableTh active={sortField === "rlsNo"} dir={sortDir} onClick={() => toggleSort("rlsNo")}>放行號</SortableTh>
              <SortableTh active={sortField === "custNo"} dir={sortDir} onClick={() => toggleSort("custNo")}>客戶代號</SortableTh>
              <SortableTh active={sortField === "custName"} dir={sortDir} onClick={() => toggleSort("custName")}>客戶名稱</SortableTh>
              <SortableTh active={sortField === "itemNo"} dir={sortDir} onClick={() => toggleSort("itemNo")}>料號</SortableTh>
              <SortableTh active={sortField === "itemName"} dir={sortDir} onClick={() => toggleSort("itemName")}>名稱</SortableTh>
              <SortableTh active={sortField === "qty"} dir={sortDir} onClick={() => toggleSort("qty")}>數量</SortableTh>
              <SortableTh active={sortField === "queryType"} dir={sortDir} onClick={() => toggleSort("queryType")}>查詢類型</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "140px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.rlsqNo}</td>
                <td>{item.rlsqDate}</td>
                <td>{item.rlsNo}</td>
                <td>{item.custNo}</td>
                <td>{item.custName}</td>
                <td>{item.itemNo}</td>
                <td>{item.itemName}</td>
                <td>{item.qty}</td>
                <td>{item.queryType}</td>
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
          <div className="form-group"><label>查詢號</label><input type="text" className="text-input" value={formData.rlsqNo || ""} onChange={(e) => setFormData({ ...formData, rlsqNo: e.target.value })} /></div>
          <div className="form-group"><label>日期</label><input type="date" className="text-input" value={formData.rlsqDate || ""} onChange={(e) => setFormData({ ...formData, rlsqDate: e.target.value })} /></div>
          <div className="form-group"><label>放行號</label><input type="text" className="text-input" value={formData.rlsNo || ""} onChange={(e) => setFormData({ ...formData, rlsNo: e.target.value })} /></div>
          <div className="form-group"><label>客戶代號</label><input type="text" className="text-input" value={formData.custNo || ""} onChange={(e) => setFormData({ ...formData, custNo: e.target.value })} /></div>
          <div className="form-group"><label>客戶名稱</label><input type="text" className="text-input" value={formData.custName || ""} onChange={(e) => setFormData({ ...formData, custName: e.target.value })} /></div>
          <div className="form-group"><label>料號</label><input type="text" className="text-input" value={formData.itemNo || ""} onChange={(e) => setFormData({ ...formData, itemNo: e.target.value })} /></div>
          <div className="form-group"><label>名稱</label><input type="text" className="text-input" value={formData.itemName || ""} onChange={(e) => setFormData({ ...formData, itemName: e.target.value })} /></div>
          <div className="form-group"><label>數量</label><input type="number" className="text-input" value={formData.qty || ""} onChange={(e) => setFormData({ ...formData, qty: Number(e.target.value) })} /></div>
          <div className="form-group"><label>查詢類型</label><input type="text" className="text-input" value={formData.queryType || ""} onChange={(e) => setFormData({ ...formData, queryType: e.target.value })} /></div>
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
