import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface MtsItem {
  id: number;
  mtsNo: string;
  mtsDate: string;
  itemNo: string;
  itemName: string;
  txnType: string;
  qty: number;
  unit: string;
  amount: number;
  whCode: string;
  status: string;
}

function genMockData(count: number): MtsItem[] {
  const items = [
    ["MAC001", "CNC 加工機"], ["MAC002", "雷射切割機"], ["MAC003", "自動焊接機"],
    ["MAC004", "3D 列印機"], ["MAC005", "品檢設備"], ["MAC006", "組裝機械手"],
    ["MAC007", "自動包裝機"], ["MAC008", "沖壓機"], ["MAC009", "點膠機"],
    ["MAC010", "AOI 檢測儀"],
  ];
  const txnTypes = ["入庫", "出庫", "調撥"];
  const units = ["台", "套", "部", "架"];
  const whCodes = ["WH01", "WH02", "WH03"];
  const statuses = ["已確認", "待確認"];
  const data: MtsItem[] = [];
  for (let i = 1; i <= count; i++) {
    const itemIdx = (i - 1) % items.length;
    const txnIdx = (i - 1) % txnTypes.length;
    const unitIdx = (i - 1) % units.length;
    const whIdx = (i - 1) % whCodes.length;
    const statusIdx = (i - 1) % statuses.length;
    const qty = Math.floor(Math.random() * 10) + 1;
    const amount = Math.floor(Math.random() * 900000) + 100000;
    data.push({
      id: i,
      mtsNo: `MTS${String(i).padStart(4, "0")}`,
      mtsDate: `2025-${String(Math.floor((i - 1) / 10) + 6).padStart(2, "0")}-${String((i % 28) + 1).padStart(2, "0")}`,
      itemNo: items[itemIdx][0],
      itemName: items[itemIdx][1],
      txnType: txnTypes[txnIdx],
      qty: qty,
      unit: units[unitIdx],
      amount: amount,
      whCode: whCodes[whIdx],
      status: statuses[statusIdx],
    });
  }
  return data;
}
const mockData = genMockData(30);


export function MtsPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<MtsItem>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.mtsNo.toLowerCase().includes(q) ||
        d.itemNo.toLowerCase().includes(q) ||
        d.itemName.toLowerCase().includes(q) ||
        d.txnType.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "mtsNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "待確認", txnType: "入庫", mtsDate: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  const handleEdit = (item: MtsItem) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save MTS:", formData);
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
        <h2 className="section-heading" style={{ marginBottom: 0 }}>交易列表</h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input type="text" className="text-input" placeholder="搜尋交易號、料號、名稱..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增交易</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "mtsNo"} dir={sortDir} onClick={() => toggleSort("mtsNo")}>交易號</SortableTh>
              <SortableTh active={sortField === "mtsDate"} dir={sortDir} onClick={() => toggleSort("mtsDate")}>日期</SortableTh>
              <SortableTh active={sortField === "itemNo"} dir={sortDir} onClick={() => toggleSort("itemNo")}>料號</SortableTh>
              <SortableTh active={sortField === "itemName"} dir={sortDir} onClick={() => toggleSort("itemName")}>名稱</SortableTh>
              <SortableTh active={sortField === "txnType"} dir={sortDir} onClick={() => toggleSort("txnType")}>交易類型</SortableTh>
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
                <td>{item.mtsNo}</td>
                <td>{item.mtsDate}</td>
                <td>{item.itemNo}</td>
                <td>{item.itemName}</td>
                <td>{item.txnType}</td>
                <td>{item.qty}</td>
                <td>{item.unit}</td>
                <td>{item.amount.toLocaleString()}</td>
                <td>{item.whCode}</td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: item.status === "已確認" ? "rgba(34, 197, 94, 0.15)" : "rgba(245, 158, 11, 0.15)", color: item.status === "已確認" ? "var(--success)" : "var(--warning)" }}>{item.status}</span>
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
            <span style={{ color: "var(--text-secondary)", marginRight: "var(--space-2)" }}>共 {sortedData.length} 筆</span>
            <button className="btn-small" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={safePage <= 1} style={{ opacity: safePage <= 1 ? 0.4 : 1 }}>{"\u2039"}</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button key={page} className="btn-small" onClick={() => setCurrentPage(page)} style={{ background: page === safePage ? "var(--accent)" : undefined, color: page === safePage ? "white" : undefined, borderColor: page === safePage ? "var(--accent)" : undefined, minWidth: "32px", justifyContent: "center" }}>{page}</button>
            ))}
            <button className="btn-small" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={safePage >= totalPages} style={{ opacity: safePage >= totalPages ? 0.4 : 1 }}>{"\u203A"}</button>
          </div>
        )}
      </div>

      <Modal open={modalOpen} title={formData.id ? "編輯交易" : "新增交易"} onClose={handleCloseModal}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group"><label>交易號</label><input type="text" className="text-input" value={formData.mtsNo || ""} onChange={(e) => setFormData({ ...formData, mtsNo: e.target.value })} /></div>
          <div className="form-group"><label>日期</label><input type="date" className="text-input" value={formData.mtsDate || ""} onChange={(e) => setFormData({ ...formData, mtsDate: e.target.value })} /></div>
          <div className="form-group"><label>料號</label><input type="text" className="text-input" value={formData.itemNo || ""} onChange={(e) => setFormData({ ...formData, itemNo: e.target.value })} /></div>
          <div className="form-group"><label>名稱</label><input type="text" className="text-input" value={formData.itemName || ""} onChange={(e) => setFormData({ ...formData, itemName: e.target.value })} /></div>
          <div className="form-group"><label>交易類型</label><select className="select-input" value={formData.txnType || "入庫"} onChange={(e) => setFormData({ ...formData, txnType: e.target.value })}><option value="入庫">入庫</option><option value="出庫">出庫</option><option value="調撥">調撥</option></select></div>
          <div className="form-group"><label>數量</label><input type="number" className="text-input" value={formData.qty || ""} onChange={(e) => setFormData({ ...formData, qty: Number(e.target.value) })} /></div>
          <div className="form-group"><label>單位</label><input type="text" className="text-input" value={formData.unit || ""} onChange={(e) => setFormData({ ...formData, unit: e.target.value })} /></div>
          <div className="form-group"><label>金額</label><input type="number" className="text-input" value={formData.amount || ""} onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })} /></div>
          <div className="form-group"><label>倉庫</label><input type="text" className="text-input" value={formData.whCode || ""} onChange={(e) => setFormData({ ...formData, whCode: e.target.value })} /></div>
          <div className="form-group"><label>狀態</label><select className="select-input" value={formData.status || "待確認"} onChange={(e) => setFormData({ ...formData, status: e.target.value })}><option value="待確認">待確認</option><option value="已確認">已確認</option></select></div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseModal}>取消</button>
          <button className="btn-primary" onClick={handleSave}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
