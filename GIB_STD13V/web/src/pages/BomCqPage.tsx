import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface BomCqItem {
  id: number;
  bomNo: string;
  parentItem: string;
  parentName: string;
  childItem: string;
  childName: string;
  qty: number;
  unit: string;
  effDate: string;
  status: string;
}

function genMockData(): BomCqItem[] {
  const bomNos = ["BOM001","BOM002","BOM003","BOM004","BOM005","BOM006","BOM007","BOM008","BOM009","BOM010"];
  const parents = [
    { item: "PCM001", name: "智慧型手機主板" },
    { item: "PCM002", name: "筆記型電腦機殼" },
    { item: "PCM003", name: "平板電腦面板" },
    { item: "PCM004", name: "穿戴式裝置外殼" },
    { item: "PCM005", name: "汽車導航主機" },
    { item: "PCM006", name: "工業控制器外殼" },
    { item: "PCM007", name: "醫療儀器面板" },
    { item: "PCM008", name: "遊戲機主機板" },
    { item: "PCM009", name: "伺服器機箱" },
    { item: "PCM010", name: "智慧手表主板" },
  ];
  const children = [
    { item: "IC001", name: "主處理器晶片" },
    { item: "MEM001", name: "記憶體模組" },
    { item: "ALU001", name: "鋁合金板材" },
    { item: "OLED001", name: "OLED 顯示模組" },
    { item: "PLA001", name: "工程塑膠粒" },
    { item: "BAT001", name: "鋰離子電池組" },
    { item: "CAM001", name: "攝像頭模組" },
    { item: "SPK001", name: "揚聲器組件" },
    { item: "SEN001", name: "加速度感測器" },
    { item: "WFM001", name: "Wi-Fi 模組" },
    { item: "GPU001", name: "繪圖處理器" },
    { item: "PWR001", name: "電源管理晶片" },
    { item: "RFL001", name: "射頻濾波器" },
    { item: "CON001", name: "連接器座" },
    { item: "HSK001", name: "散熱片組" },
  ];
  const units = ["PCS", "KG", "M", "SET", "L", "G"];
  const statuses = ["啟用", "停用", "審核中"];
  const dates = ["2025-01-01","2025-02-15","2025-03-10","2025-04-01","2025-05-20","2025-06-15"];
  return Array.from({ length: 30 }, (_, i) => {
    const bomIdx = i % bomNos.length;
    const parent = parents[i % parents.length];
    const child = children[i % children.length];
    return {
      id: i + 1,
      bomNo: bomNos[bomIdx],
      parentItem: parent.item,
      parentName: parent.name,
      childItem: child.item,
      childName: child.name,
      qty: parseFloat((Math.random() * 10 + 0.01).toFixed(2)),
      unit: units[i % units.length],
      effDate: dates[i % dates.length],
      status: statuses[i % statuses.length],
    };
  });
}

const mockData = genMockData();


export function BomCqPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<BomCqItem>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.bomNo.toLowerCase().includes(q) ||
        d.parentItem.toLowerCase().includes(q) ||
        d.parentName.toLowerCase().includes(q) ||
        d.childItem.toLowerCase().includes(q) ||
        d.childName.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "bomNo");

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

  const handleEdit = (item: BomCqItem) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save BOM CQ:", formData);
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
        <h2 className="section-heading" style={{ marginBottom: 0 }}>BOM 列表</h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input type="text" className="text-input" placeholder="搜尋 BOM 號、料號、名稱..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增 BOM</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "bomNo"} dir={sortDir} onClick={() => toggleSort("bomNo")}>BOM 號</SortableTh>
              <SortableTh active={sortField === "parentItem"} dir={sortDir} onClick={() => toggleSort("parentItem")}>母件料號</SortableTh>
              <SortableTh active={sortField === "parentName"} dir={sortDir} onClick={() => toggleSort("parentName")}>母件名稱</SortableTh>
              <SortableTh active={sortField === "childItem"} dir={sortDir} onClick={() => toggleSort("childItem")}>子件料號</SortableTh>
              <SortableTh active={sortField === "childName"} dir={sortDir} onClick={() => toggleSort("childName")}>子件名稱</SortableTh>
              <SortableTh active={sortField === "qty"} dir={sortDir} onClick={() => toggleSort("qty")}>用量</SortableTh>
              <SortableTh active={sortField === "unit"} dir={sortDir} onClick={() => toggleSort("unit")}>單位</SortableTh>
              <SortableTh active={sortField === "effDate"} dir={sortDir} onClick={() => toggleSort("effDate")}>生效日</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.bomNo}</td>
                <td>{item.parentItem}</td>
                <td>{item.parentName}</td>
                <td>{item.childItem}</td>
                <td>{item.childName}</td>
                <td>{item.qty}</td>
                <td>{item.unit}</td>
                <td>{item.effDate}</td>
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

      <Modal open={modalOpen} title={formData.id ? "編輯 BOM" : "新增 BOM"} onClose={handleCloseModal}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group"><label>BOM 號</label><input type="text" className="text-input" value={formData.bomNo || ""} onChange={(e) => setFormData({ ...formData, bomNo: e.target.value })} /></div>
          <div className="form-group"><label>母件料號</label><input type="text" className="text-input" value={formData.parentItem || ""} onChange={(e) => setFormData({ ...formData, parentItem: e.target.value })} /></div>
          <div className="form-group"><label>母件名稱</label><input type="text" className="text-input" value={formData.parentName || ""} onChange={(e) => setFormData({ ...formData, parentName: e.target.value })} /></div>
          <div className="form-group"><label>子件料號</label><input type="text" className="text-input" value={formData.childItem || ""} onChange={(e) => setFormData({ ...formData, childItem: e.target.value })} /></div>
          <div className="form-group"><label>子件名稱</label><input type="text" className="text-input" value={formData.childName || ""} onChange={(e) => setFormData({ ...formData, childName: e.target.value })} /></div>
          <div className="form-group"><label>用量</label><input type="number" className="text-input" step="0.01" value={formData.qty || ""} onChange={(e) => setFormData({ ...formData, qty: Number(e.target.value) })} /></div>
          <div className="form-group"><label>單位</label><input type="text" className="text-input" value={formData.unit || ""} onChange={(e) => setFormData({ ...formData, unit: e.target.value })} /></div>
          <div className="form-group"><label>生效日</label><input type="date" className="text-input" value={formData.effDate || ""} onChange={(e) => setFormData({ ...formData, effDate: e.target.value })} /></div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseModal}>取消</button>
          <button className="btn-primary" onClick={handleSave}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
