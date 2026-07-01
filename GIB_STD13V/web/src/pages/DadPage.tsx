import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface DadItem {
  id: number;
  dadNo: string;
  dadName: string;
  dadType: string;
  fileName: string;
  fileSize: string;
  downloadDate: string;
  downloadUser: string;
  status: string;
}

function genMockData(count: number): DadItem[] {
  const types = ["交易", "庫存", "客戶", "料號", "放行", "報表", "發票", "折讓"];
  const statuses = ["已完成", "待處理", "處理中", "失敗"];
  const users = ["王小明", "李小華", "張大山", "陳美玲", "林志偉", "黃淑芬", "周文傑", "吳雅惠"];
  const data: DadItem[] = [];
  for (let i = 1; i <= count; i++) {
    const type = types[i % types.length];
    const status = statuses[i % statuses.length];
    const month = String(Math.floor((i - 1) / 10) + 1).padStart(2, "0");
    const day = String((i % 28) + 1).padStart(2, "0");
    const date = status === "已完成" ? `2025-06-${day}` : "";
    const user = status === "已完成" ? users[i % users.length] : "";
    data.push({
      id: i,
      dadNo: `DAD${String(i).padStart(3, "0")}`,
      dadName: `${type}資料匯出`,
      dadType: type,
      fileName: `${type.toUpperCase().substring(0, 4)}_2025${month}.csv`,
      fileSize: `${(Math.random() * 4 + 0.3).toFixed(1)} MB`,
      downloadDate: date,
      downloadUser: user,
      status,
    });
  }
  return data;
}
const mockData = genMockData(30);

export function DadPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<DadItem>>({});

  const pageSize = useAutoPageSize({ layout: "single" });

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.dadNo.toLowerCase().includes(q) ||
        d.dadName.toLowerCase().includes(q) ||
        d.dadType.toLowerCase().includes(q) ||
        d.fileName.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "dadNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "待處理", dadType: "交易" });
    setModalOpen(true);
  };

  const handleEdit = (item: DadItem) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleDownload = (item: DadItem) => {
    console.log("Download:", item.fileName);
  };

  const handleSave = () => {
    console.log("Save DAD:", formData);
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
        <h2 className="section-heading" style={{ marginBottom: 0 }}>下載列表</h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input type="text" className="text-input" placeholder="搜尋下載號、名稱、類型..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增下載</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "dadNo"} dir={sortDir} onClick={() => toggleSort("dadNo")}>下載號</SortableTh>
              <SortableTh active={sortField === "dadName"} dir={sortDir} onClick={() => toggleSort("dadName")}>名稱</SortableTh>
              <SortableTh active={sortField === "dadType"} dir={sortDir} onClick={() => toggleSort("dadType")}>類型</SortableTh>
              <SortableTh active={sortField === "fileName"} dir={sortDir} onClick={() => toggleSort("fileName")}>檔案名稱</SortableTh>
              <SortableTh active={sortField === "fileSize"} dir={sortDir} onClick={() => toggleSort("fileSize")}>檔案大小</SortableTh>
              <SortableTh active={sortField === "downloadDate"} dir={sortDir} onClick={() => toggleSort("downloadDate")}>下載日期</SortableTh>
              <SortableTh active={sortField === "downloadUser"} dir={sortDir} onClick={() => toggleSort("downloadUser")}>下載人</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "140px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.dadNo}</td>
                <td>{item.dadName}</td>
                <td>{item.dadType}</td>
                <td>{item.fileName}</td>
                <td>{item.fileSize}</td>
                <td>{item.downloadDate || "—"}</td>
                <td>{item.downloadUser || "—"}</td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: item.status === "已完成" ? "rgba(34, 197, 94, 0.15)" : "rgba(245, 158, 11, 0.15)", color: item.status === "已完成" ? "var(--success)" : "var(--warning)" }}>{item.status}</span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "var(--space-1)" }}>
                    {item.status === "已完成" && (
                      <button className="btn-small" onClick={() => handleDownload(item)}>下載</button>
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

      <Modal open={modalOpen} title={formData.id ? "編輯下載" : "新增下載"} onClose={handleCloseModal}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group"><label>下載號</label><input type="text" className="text-input" value={formData.dadNo || ""} onChange={(e) => setFormData({ ...formData, dadNo: e.target.value })} /></div>
          <div className="form-group"><label>名稱</label><input type="text" className="text-input" value={formData.dadName || ""} onChange={(e) => setFormData({ ...formData, dadName: e.target.value })} /></div>
          <div className="form-group"><label>類型</label><select className="select-input" value={formData.dadType || "交易"} onChange={(e) => setFormData({ ...formData, dadType: e.target.value })}><option value="交易">交易</option><option value="庫存">庫存</option><option value="客戶">客戶</option><option value="料號">料號</option><option value="放行">放行</option></select></div>
          <div className="form-group"><label>檔案名稱</label><input type="text" className="text-input" value={formData.fileName || ""} onChange={(e) => setFormData({ ...formData, fileName: e.target.value })} /></div>
          <div className="form-group"><label>狀態</label><select className="select-input" value={formData.status || "待處理"} onChange={(e) => setFormData({ ...formData, status: e.target.value })}><option value="待處理">待處理</option><option value="已完成">已完成</option></select></div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseModal}>取消</button>
          <button className="btn-primary" onClick={handleSave}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
