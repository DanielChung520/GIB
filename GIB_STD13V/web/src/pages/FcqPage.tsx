import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface FcqItem {
  id: number;
  fcqNo: string;
  fcqName: string;
  fcqType: string;
  querySql: string;
  resultCols: string;
  effDate: string;
  status: string;
}

function genMockData(count: number): FcqItem[] {
  const fcqTypes = ["交易", "庫存", "客戶", "料號", "放行"];
  const names = [
    "交易明細查詢", "庫存現況查詢", "客戶交易查詢", "料號異動查詢", "放行單查詢",
    "帳款衝帳查詢", "退貨處理查詢", "期間結算查詢", "設備折舊查詢", "海關報單查詢",
    "保稅工廠查詢", "原料損耗查詢", "成品入庫查詢", "出貨排程查詢", "在途庫存查詢",
    "應收帳款查詢", "應付帳款查詢", "庫存盤點查詢", "交易憑證查詢", "關稅繳納查詢",
    "保稅貨品查詢", "進出口報單查詢", "加工別查詢", "檢驗記錄查詢", "樣品申請查詢",
    "設備借出查詢", "模具管理查詢", "不良品查詢", "重工記錄查詢", "庫存異動查詢",
  ];
  const statuses = ["啟用", "停用"];
  const data: FcqItem[] = [];
  for (let i = 1; i <= count; i++) {
    data.push({
      id: i,
      fcqNo: `FCQ${String(i).padStart(3, "0")}`,
      fcqName: names[(i - 1) % names.length],
      fcqType: fcqTypes[(i - 1) % fcqTypes.length],
      querySql: `SELECT * FROM GIB_${fcqTypes[(i - 1) % fcqTypes.length].toUpperCase()} WHERE ...`,
      resultCols: ["txnNo,txnDate,itemNo,qty,amount", "whCode,itemNo,qtyOnHand,qtyAvail", "custNo,txnDate,amount,currency", "itemNo,txnType,qty,txnDate", "rlsNo,rlsDate,custNo,status"][(i - 1) % 5],
      effDate: `2025-${String(Math.floor((i - 1) / 2) + 1).padStart(2, "0")}-01`,
      status: statuses[(i - 1) % statuses.length],
    });
  }
  return data;
}
const mockData = genMockData(30);


export function FcqPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<FcqItem>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.fcqNo.toLowerCase().includes(q) ||
        d.fcqName.toLowerCase().includes(q) ||
        d.fcqType.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "fcqNo");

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

  const handleEdit = (item: FcqItem) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save FCQ:", formData);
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
        <h2 className="section-heading" style={{ marginBottom: 0 }}>查詢設定列表</h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input type="text" className="text-input" placeholder="搜尋查詢代號、名稱、類型..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增查詢</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "fcqNo"} dir={sortDir} onClick={() => toggleSort("fcqNo")}>查詢代號</SortableTh>
              <SortableTh active={sortField === "fcqName"} dir={sortDir} onClick={() => toggleSort("fcqName")}>查詢名稱</SortableTh>
              <SortableTh active={sortField === "fcqType"} dir={sortDir} onClick={() => toggleSort("fcqType")}>類型</SortableTh>
              <SortableTh active={sortField === "resultCols"} dir={sortDir} onClick={() => toggleSort("resultCols")}>結果欄位</SortableTh>
              <SortableTh active={sortField === "effDate"} dir={sortDir} onClick={() => toggleSort("effDate")}>生效日</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.fcqNo}</td>
                <td>{item.fcqName}</td>
                <td>{item.fcqType}</td>
                <td>{item.resultCols}</td>
                <td>{item.effDate}</td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: "rgba(34, 197, 94, 0.15)", color: "var(--success)" }}>{item.status}</span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "var(--space-1)" }}>
                    <button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作", arguments); }}><TrashIcon /></button>
                  </div>
                </td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}>無資料</td></tr>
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

      <Modal open={modalOpen} title={formData.id ? "編輯查詢" : "新增查詢"} onClose={handleCloseModal}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group"><label>查詢代號</label><input type="text" className="text-input" value={formData.fcqNo || ""} onChange={(e) => setFormData({ ...formData, fcqNo: e.target.value })} /></div>
          <div className="form-group"><label>查詢名稱</label><input type="text" className="text-input" value={formData.fcqName || ""} onChange={(e) => setFormData({ ...formData, fcqName: e.target.value })} /></div>
          <div className="form-group"><label>類型</label><select className="select-input" value={formData.fcqType || "交易"} onChange={(e) => setFormData({ ...formData, fcqType: e.target.value })}><option value="交易">交易</option><option value="庫存">庫存</option><option value="客戶">客戶</option><option value="料號">料號</option><option value="放行">放行</option></select></div>
          <div className="form-group"><label>生效日</label><input type="date" className="text-input" value={formData.effDate || ""} onChange={(e) => setFormData({ ...formData, effDate: e.target.value })} /></div>
          <div className="form-group" style={{ gridColumn: "span 2" }}><label>查詢 SQL</label><textarea className="text-input" rows={3} value={formData.querySql || ""} onChange={(e) => setFormData({ ...formData, querySql: e.target.value })} /></div>
          <div className="form-group" style={{ gridColumn: "span 2" }}><label>結果欄位</label><input type="text" className="text-input" value={formData.resultCols || ""} onChange={(e) => setFormData({ ...formData, resultCols: e.target.value })} /></div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseModal}>取消</button>
          <button className="btn-primary" onClick={handleSave}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
