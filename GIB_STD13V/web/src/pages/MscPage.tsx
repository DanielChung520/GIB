import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface MscItem {
  id: number;
  mscNo: string;
  mscDate: string;
  period: string;
  itemNo: string;
  itemName: string;
  begQty: number;
  endQty: number;
  diffQty: number;
  amount: number;
  status: string;
}

function genMockData(): MscItem[] {
  const items = [
    { itemNo: "MAC001", itemName: "CNC 加工機" },
    { itemNo: "MAC002", itemName: "雷射切割機" },
    { itemNo: "MAC003", itemName: "自動焊接機" },
    { itemNo: "MAC004", itemName: "3D 列印機" },
    { itemNo: "MAC005", itemName: "品檢設備" },
    { itemNo: "MAC006", itemName: "沖壓成型機" },
    { itemNo: "MAC007", itemName: "雷射刻印機" },
    { itemNo: "MAC008", itemName: "超純水設備" },
    { itemNo: "MAC009", itemName: "空壓機組" },
    { itemNo: "MAC010", itemName: "塗佈機" },
  ];

  return Array.from({ length: 30 }, (_, i) => {
    const item = items[i % items.length];
    const year = 2025;
    const month = String(((i % 6) + 1)).padStart(2, "0");
    const period = `${year}${month}`;
    const lastDay = ["31", "28", "31", "30", "31", "30", "31", "31", "30", "31", "30", "31"][Number(month) - 1];
    const mscDate = `${year}-${month}-${lastDay}`;
    const begQty = ((i % 10) + 1);
    const endQty = begQty + ((i % 3) - 1);
    const diffQty = endQty - begQty;
    const amount = (begQty * 50000) + ((i % 20) * 10000);
    return {
      id: i + 1,
      mscNo: `MSC${String(i + 1).padStart(3, "0")}`,
      mscDate,
      period,
      itemNo: item.itemNo,
      itemName: item.itemName,
      begQty,
      endQty,
      diffQty,
      amount,
      status: i % 4 !== 3 ? "已結算" : "未結算",
    };
  });
}
const mockData = genMockData();


export function MscPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<MscItem>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.mscNo.toLowerCase().includes(q) ||
        d.itemNo.toLowerCase().includes(q) ||
        d.itemName.toLowerCase().includes(q) ||
        d.period.includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "mscNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "未結算", mscDate: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  const handleEdit = (item: MscItem) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save MSC:", formData);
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
          <input type="text" className="text-input" placeholder="搜尋結算號、料號、名稱..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增結算</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "mscNo"} dir={sortDir} onClick={() => toggleSort("mscNo")}>結算號</SortableTh>
              <SortableTh active={sortField === "mscDate"} dir={sortDir} onClick={() => toggleSort("mscDate")}>日期</SortableTh>
              <SortableTh active={sortField === "period"} dir={sortDir} onClick={() => toggleSort("period")}>期間</SortableTh>
              <SortableTh active={sortField === "itemNo"} dir={sortDir} onClick={() => toggleSort("itemNo")}>料號</SortableTh>
              <SortableTh active={sortField === "itemName"} dir={sortDir} onClick={() => toggleSort("itemName")}>名稱</SortableTh>
              <SortableTh active={sortField === "begQty"} dir={sortDir} onClick={() => toggleSort("begQty")}>期初數</SortableTh>
              <SortableTh active={sortField === "endQty"} dir={sortDir} onClick={() => toggleSort("endQty")}>期末數</SortableTh>
              <SortableTh active={sortField === "diffQty"} dir={sortDir} onClick={() => toggleSort("diffQty")}>差異</SortableTh>
              <SortableTh active={sortField === "amount"} dir={sortDir} onClick={() => toggleSort("amount")}>金額</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.mscNo}</td>
                <td>{item.mscDate}</td>
                <td>{item.period}</td>
                <td>{item.itemNo}</td>
                <td>{item.itemName}</td>
                <td>{item.begQty}</td>
                <td>{item.endQty}</td>
                <td>{item.diffQty}</td>
                <td>{item.amount.toLocaleString()}</td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: item.status === "已結算" ? "rgba(34, 197, 94, 0.15)" : "rgba(245, 158, 11, 0.15)", color: item.status === "已結算" ? "var(--success)" : "var(--warning)" }}>{item.status}</span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "var(--space-1)" }}>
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
          <div className="form-group"><label>結算號</label><input type="text" className="text-input" value={formData.mscNo || ""} onChange={(e) => setFormData({ ...formData, mscNo: e.target.value })} /></div>
          <div className="form-group"><label>日期</label><input type="date" className="text-input" value={formData.mscDate || ""} onChange={(e) => setFormData({ ...formData, mscDate: e.target.value })} /></div>
          <div className="form-group"><label>期間</label><input type="text" className="text-input" value={formData.period || ""} onChange={(e) => setFormData({ ...formData, period: e.target.value })} /></div>
          <div className="form-group"><label>料號</label><input type="text" className="text-input" value={formData.itemNo || ""} onChange={(e) => setFormData({ ...formData, itemNo: e.target.value })} /></div>
          <div className="form-group"><label>名稱</label><input type="text" className="text-input" value={formData.itemName || ""} onChange={(e) => setFormData({ ...formData, itemName: e.target.value })} /></div>
          <div className="form-group"><label>期初數</label><input type="number" className="text-input" value={formData.begQty || ""} onChange={(e) => setFormData({ ...formData, begQty: Number(e.target.value) })} /></div>
          <div className="form-group"><label>期末數</label><input type="number" className="text-input" value={formData.endQty || ""} onChange={(e) => setFormData({ ...formData, endQty: Number(e.target.value) })} /></div>
          <div className="form-group"><label>金額</label><input type="number" className="text-input" value={formData.amount || ""} onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })} /></div>
          <div className="form-group"><label>狀態</label><select className="select-input" value={formData.status || "未結算"} onChange={(e) => setFormData({ ...formData, status: e.target.value })}><option value="未結算">未結算</option><option value="已結算">已結算</option></select></div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseModal}>取消</button>
          <button className="btn-primary" onClick={handleSave}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
