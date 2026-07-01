import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface RlspItem {
  id: number;
  rlspNo: string;
  rlspDate: string;
  rlsNo: string;
  custNo: string;
  custName: string;
  itemNo: string;
  itemName: string;
  qty: number;
  printUser: string;
  printCount: number;
  status: string;
}

function genMockData(count: number): RlspItem[] {
  const customers = [
    { no: "C001", name: "鴻海精密" },
    { no: "C002", name: "台積電" },
    { no: "C003", name: "聯發科技" },
    { no: "C004", name: "日月光" },
    { no: "C005", name: "廣達電腦" },
    { no: "C006", name: "仁寶電腦" },
    { no: "C007", name: "緯創資通" },
    { no: "C008", name: "英業達" },
  ];
  const items = [
    { no: "PCM001", name: "智慧型手機主板" },
    { no: "PCM002", name: "筆記型電腦機殼" },
    { no: "PCM003", name: "平板電腦面板" },
    { no: "PCM004", name: "穿戴式裝置外殼" },
    { no: "PCM005", name: "伺服器機架" },
  ];
  const users = ["王小明", "李小華", "張大山", "陳美玲", "林志偉"];
  const data: RlspItem[] = [];
  for (let i = 1; i <= count; i++) {
    const cust = customers[i % customers.length];
    const item = items[i % items.length];
    const isPrinted = i % 3 !== 0;
    const month = String(Math.floor((i - 1) / 10) + 6).padStart(2, "0");
    const day = String((i % 28) + 1).padStart(2, "0");
    data.push({
      id: i,
      rlspNo: `RLSP${String(i).padStart(3, "0")}`,
      rlspDate: `2025-${month}-${day}`,
      rlsNo: `RLS${String((i % 20) + 1).padStart(3, "0")}`,
      custNo: cust.no,
      custName: cust.name,
      itemNo: item.no,
      itemName: item.name,
      qty: (i % 20 + 1) * 100,
      printUser: isPrinted ? users[i % users.length] : "",
      printCount: isPrinted ? (i % 3) + 1 : 0,
      status: isPrinted ? "已列印" : "待列印",
    });
  }
  return data;
}
const mockData = genMockData(30);


export function RlspPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<RlspItem>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.rlspNo.toLowerCase().includes(q) ||
        d.rlsNo.toLowerCase().includes(q) ||
        d.custNo.toLowerCase().includes(q) ||
        d.custName.toLowerCase().includes(q) ||
        d.itemNo.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "rlspNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "待列印", rlspDate: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  const handleEdit = (item: RlspItem) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handlePrint = (item: RlspItem) => {
    console.log("Print RLSP:", item.rlspNo);
  };

  const handleSave = () => {
    console.log("Save RLSP:", formData);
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
        <h2 className="section-heading" style={{ marginBottom: 0 }}>列印列表</h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input type="text" className="text-input" placeholder="搜尋列印號、放行號、客戶..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增列印</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "rlspNo"} dir={sortDir} onClick={() => toggleSort("rlspNo")}>列印號</SortableTh>
              <SortableTh active={sortField === "rlspDate"} dir={sortDir} onClick={() => toggleSort("rlspDate")}>日期</SortableTh>
              <SortableTh active={sortField === "rlsNo"} dir={sortDir} onClick={() => toggleSort("rlsNo")}>放行號</SortableTh>
              <SortableTh active={sortField === "custNo"} dir={sortDir} onClick={() => toggleSort("custNo")}>客戶代號</SortableTh>
              <SortableTh active={sortField === "custName"} dir={sortDir} onClick={() => toggleSort("custName")}>客戶名稱</SortableTh>
              <SortableTh active={sortField === "itemNo"} dir={sortDir} onClick={() => toggleSort("itemNo")}>料號</SortableTh>
              <SortableTh active={sortField === "itemName"} dir={sortDir} onClick={() => toggleSort("itemName")}>名稱</SortableTh>
              <SortableTh active={sortField === "qty"} dir={sortDir} onClick={() => toggleSort("qty")}>數量</SortableTh>
              <SortableTh active={sortField === "printUser"} dir={sortDir} onClick={() => toggleSort("printUser")}>列印人</SortableTh>
              <SortableTh active={sortField === "printCount"} dir={sortDir} onClick={() => toggleSort("printCount")}>列印次數</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "140px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.rlspNo}</td>
                <td>{item.rlspDate}</td>
                <td>{item.rlsNo}</td>
                <td>{item.custNo}</td>
                <td>{item.custName}</td>
                <td>{item.itemNo}</td>
                <td>{item.itemName}</td>
                <td>{item.qty}</td>
                <td>{item.printUser || "—"}</td>
                <td>{item.printCount}</td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: item.status === "已列印" ? "rgba(34, 197, 94, 0.15)" : "rgba(245, 158, 11, 0.15)", color: item.status === "已列印" ? "var(--success)" : "var(--warning)" }}>{item.status}</span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "var(--space-1)" }}>
                    {item.status === "待列印" && (
                      <button className="btn-small" onClick={() => handlePrint(item)}>列印</button>
                    )}
                    <button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作", arguments); }}><TrashIcon /></button>
                  </div>
                </td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr><td colSpan={12} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}>無資料</td></tr>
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

      <Modal open={modalOpen} title={formData.id ? "編輯列印" : "新增列印"} onClose={handleCloseModal}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group"><label>列印號</label><input type="text" className="text-input" value={formData.rlspNo || ""} onChange={(e) => setFormData({ ...formData, rlspNo: e.target.value })} /></div>
          <div className="form-group"><label>日期</label><input type="date" className="text-input" value={formData.rlspDate || ""} onChange={(e) => setFormData({ ...formData, rlspDate: e.target.value })} /></div>
          <div className="form-group"><label>放行號</label><input type="text" className="text-input" value={formData.rlsNo || ""} onChange={(e) => setFormData({ ...formData, rlsNo: e.target.value })} /></div>
          <div className="form-group"><label>客戶代號</label><input type="text" className="text-input" value={formData.custNo || ""} onChange={(e) => setFormData({ ...formData, custNo: e.target.value })} /></div>
          <div className="form-group"><label>客戶名稱</label><input type="text" className="text-input" value={formData.custName || ""} onChange={(e) => setFormData({ ...formData, custName: e.target.value })} /></div>
          <div className="form-group"><label>料號</label><input type="text" className="text-input" value={formData.itemNo || ""} onChange={(e) => setFormData({ ...formData, itemNo: e.target.value })} /></div>
          <div className="form-group"><label>名稱</label><input type="text" className="text-input" value={formData.itemName || ""} onChange={(e) => setFormData({ ...formData, itemName: e.target.value })} /></div>
          <div className="form-group"><label>數量</label><input type="number" className="text-input" value={formData.qty || ""} onChange={(e) => setFormData({ ...formData, qty: Number(e.target.value) })} /></div>
          <div className="form-group"><label>列印人</label><input type="text" className="text-input" value={formData.printUser || ""} onChange={(e) => setFormData({ ...formData, printUser: e.target.value })} /></div>
          <div className="form-group"><label>列印次數</label><input type="number" className="text-input" value={formData.printCount || ""} onChange={(e) => setFormData({ ...formData, printCount: Number(e.target.value) })} /></div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseModal}>取消</button>
          <button className="btn-primary" onClick={handleSave}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
