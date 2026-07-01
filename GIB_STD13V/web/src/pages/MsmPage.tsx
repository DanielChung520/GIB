import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface MsmItem {
  id: number;
  msmNo: string;
  msmDate: string;
  itemNo: string;
  itemName: string;
  maintType: string;
  maintDesc: string;
  cost: number;
  maintUser: string;
  status: string;
}

function genMockData(): MsmItem[] {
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
  const maintTypes = ["定期保養", "故障維修", "零件更換"];
  const maintDescs: Record<string, string[]> = {
    "定期保養": ["更換潤滑油、清潔濾網", "清潔保養、潤滑軸承", "例行檢查、更換耗材", "校準精度、清潔內部"],
    "故障維修": ["更換雷射管、校正光路", "維修電路板、更換零件", "馬達故障排除、軸承更換", "液壓系統維修、密封件更換"],
    "零件更換": ["更換噴頭、校正平台", "更換皮帶、調整張力", "更換刀片、清潔刀具", "更換軸承、潤滑導軌"],
  };
  const techs = ["張技師", "李技師", "王技師", "陳技師", "林技師", "趙技師"];
  const statuses = ["已完成", "進行中", "待處理"];

  return Array.from({ length: 30 }, (_, i) => {
    const item = items[i % items.length];
    const maintType = maintTypes[i % maintTypes.length];
    const descs = maintDescs[maintType];
    const year = 2025;
    const month = String(((i % 6) + 1)).padStart(2, "0");
    const day = String(((i % 28) + 1)).padStart(2, "0");
    return {
      id: i + 1,
      msmNo: `MSM${String(i + 1).padStart(3, "0")}`,
      msmDate: `${year}-${month}-${day}`,
      itemNo: item.itemNo,
      itemName: item.itemName,
      maintType,
      maintDesc: descs[i % descs.length],
      cost: ((i % 30) + 1) * 1000 + (i % 5) * 500,
      maintUser: techs[i % techs.length],
      status: statuses[i % statuses.length],
    };
  });
}
const mockData = genMockData();


export function MsmPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<MsmItem>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.msmNo.toLowerCase().includes(q) ||
        d.itemNo.toLowerCase().includes(q) ||
        d.itemName.toLowerCase().includes(q) ||
        d.maintType.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "msmNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "待處理", maintType: "定期保養", msmDate: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  const handleEdit = (item: MsmItem) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save MSM:", formData);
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
        <h2 className="section-heading" style={{ marginBottom: 0 }}>維護列表</h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input type="text" className="text-input" placeholder="搜尋維護號、料號、名稱..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增維護</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "msmNo"} dir={sortDir} onClick={() => toggleSort("msmNo")}>維護號</SortableTh>
              <SortableTh active={sortField === "msmDate"} dir={sortDir} onClick={() => toggleSort("msmDate")}>日期</SortableTh>
              <SortableTh active={sortField === "itemNo"} dir={sortDir} onClick={() => toggleSort("itemNo")}>料號</SortableTh>
              <SortableTh active={sortField === "itemName"} dir={sortDir} onClick={() => toggleSort("itemName")}>名稱</SortableTh>
              <SortableTh active={sortField === "maintType"} dir={sortDir} onClick={() => toggleSort("maintType")}>維護類型</SortableTh>
              <SortableTh active={sortField === "maintDesc"} dir={sortDir} onClick={() => toggleSort("maintDesc")}>說明</SortableTh>
              <SortableTh active={sortField === "cost"} dir={sortDir} onClick={() => toggleSort("cost")}>費用</SortableTh>
              <SortableTh active={sortField === "maintUser"} dir={sortDir} onClick={() => toggleSort("maintUser")}>技師</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.msmNo}</td>
                <td>{item.msmDate}</td>
                <td>{item.itemNo}</td>
                <td>{item.itemName}</td>
                <td>{item.maintType}</td>
                <td>{item.maintDesc}</td>
                <td>{item.cost.toLocaleString()}</td>
                <td>{item.maintUser}</td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: item.status === "已完成" ? "rgba(34, 197, 94, 0.15)" : item.status === "進行中" ? "rgba(59, 130, 246, 0.15)" : "rgba(245, 158, 11, 0.15)", color: item.status === "已完成" ? "var(--success)" : item.status === "進行中" ? "var(--accent)" : "var(--warning)" }}>{item.status}</span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "var(--space-1)" }}>
                    <button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作", arguments); }}><TrashIcon /></button>
                  </div>
                </td>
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

      <Modal open={modalOpen} title={formData.id ? "編輯維護" : "新增維護"} onClose={handleCloseModal}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group"><label>維護號</label><input type="text" className="text-input" value={formData.msmNo || ""} onChange={(e) => setFormData({ ...formData, msmNo: e.target.value })} /></div>
          <div className="form-group"><label>日期</label><input type="date" className="text-input" value={formData.msmDate || ""} onChange={(e) => setFormData({ ...formData, msmDate: e.target.value })} /></div>
          <div className="form-group"><label>料號</label><input type="text" className="text-input" value={formData.itemNo || ""} onChange={(e) => setFormData({ ...formData, itemNo: e.target.value })} /></div>
          <div className="form-group"><label>名稱</label><input type="text" className="text-input" value={formData.itemName || ""} onChange={(e) => setFormData({ ...formData, itemName: e.target.value })} /></div>
          <div className="form-group"><label>維護類型</label><select className="select-input" value={formData.maintType || "定期保養"} onChange={(e) => setFormData({ ...formData, maintType: e.target.value })}><option value="定期保養">定期保養</option><option value="故障維修">故障維修</option><option value="零件更換">零件更換</option></select></div>
          <div className="form-group"><label>費用</label><input type="number" className="text-input" value={formData.cost || ""} onChange={(e) => setFormData({ ...formData, cost: Number(e.target.value) })} /></div>
          <div className="form-group"><label>技師</label><input type="text" className="text-input" value={formData.maintUser || ""} onChange={(e) => setFormData({ ...formData, maintUser: e.target.value })} /></div>
          <div className="form-group"><label>狀態</label><select className="select-input" value={formData.status || "待處理"} onChange={(e) => setFormData({ ...formData, status: e.target.value })}><option value="待處理">待處理</option><option value="進行中">進行中</option><option value="已完成">已完成</option></select></div>
          <div className="form-group" style={{ gridColumn: "span 2" }}><label>說明</label><textarea className="text-input" rows={2} value={formData.maintDesc || ""} onChange={(e) => setFormData({ ...formData, maintDesc: e.target.value })} /></div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseModal}>取消</button>
          <button className="btn-primary" onClick={handleSave}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
