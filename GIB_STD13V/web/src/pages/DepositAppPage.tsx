import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface DepositApp {
  id: number;
  appDate: string;
  appDateChi: string;
  docuDate: string;
  docuDateChi: string;
  periodId: number;
  nextId: number;
  closeFlag: "Y" | "N";
}

function genMockData(count: number): DepositApp[] {
  const data: DepositApp[] = [];
  for (let i = 1; i <= count; i++) {
    const month = ((i - 1) % 12) + 1;
    const day = ((i * 5) % 28) + 1;
    const rocYear = 114;
    data.push({
      id: i,
      appDate: `2025-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      appDateChi: `${rocYear}/${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}`,
      docuDate: `2025-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      docuDateChi: `${rocYear}/${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}`,
      periodId: ((i - 1) % 12) + 1,
      nextId: i + 1,
      closeFlag: i <= 10 ? "Y" : "N",
    });
  }
  return data;
}
const mockData = genMockData(30);


export function DepositAppPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DepositApp | null>(null);
  const [formData, setFormData] = useState<Partial<DepositApp>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim();
    return mockData.filter(
      (d) =>
        d.appDate.includes(q) ||
        d.appDateChi.includes(q) ||
        String(d.periodId).includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "appDate");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setEditingItem(null);
    setFormData({ closeFlag: "N" });
    setModalOpen(true);
  };

  const handleEdit = (item: DepositApp) => {
    setEditingItem(item);
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save deposit app:", formData);
    setModalOpen(false);
    setEditingItem(null);
    setFormData({});
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingItem(null);
    setFormData({});
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="panel-fade">

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "var(--space-4)",
          flexWrap: "wrap",
          gap: "var(--space-3)",
        }}
      >
        <h2 className="section-heading" style={{ marginBottom: 0 }}>
          申請列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋日期、期間..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "200px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增申請
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "appDate"} dir={sortDir} onClick={() => toggleSort("appDate")}>申請日期</SortableTh>
              <SortableTh active={sortField === "appDateChi"} dir={sortDir} onClick={() => toggleSort("appDateChi")}>申請日期(民國)</SortableTh>
              <SortableTh active={sortField === "docuDate"} dir={sortDir} onClick={() => toggleSort("docuDate")}>文件日期</SortableTh>
              <SortableTh active={sortField === "periodId"} dir={sortDir} onClick={() => toggleSort("periodId")}>期間代號</SortableTh>
              <SortableTh active={sortField === "closeFlag"} dir={sortDir} onClick={() => toggleSort("closeFlag")}>結案標記</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.appDate}</td>
                <td>{item.appDateChi}</td>
                <td>{item.docuDate}</td>
                <td>{item.periodId}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.closeFlag === "Y"
                          ? "rgba(34, 197, 94, 0.15)"
                          : "rgba(156, 163, 175, 0.15)",
                      color:
                        item.closeFlag === "Y"
                          ? "var(--success)"
                          : "var(--text-secondary)",
                    }}
                  >
                    {item.closeFlag === "Y" ? "已結案" : "未結案"}
                  </span>
                </td>
                <td>
                  <button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作"); }}><TrashIcon /></button>
                </td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  style={{
                    textAlign: "center",
                    color: "var(--text-muted)",
                    padding: "var(--space-6)",
                  }}
                >
                  無資料
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: "var(--space-2)",
              padding: "var(--space-3) var(--space-4)",
              borderTop: "1px solid var(--border)",
              fontSize: "13px",
            }}
          >
            <span style={{ color: "var(--text-secondary)", marginRight: "var(--space-2)" }}>
              共 {filteredData.length} 筆
            </span>
            <button
              className="btn-small"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              style={{ opacity: safePage <= 1 ? 0.4 : 1 }}
            >
              {"\u2039"}
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                className="btn-small"
                onClick={() => setCurrentPage(page)}
                style={{
                  background: page === safePage ? "var(--accent)" : undefined,
                  color: page === safePage ? "white" : undefined,
                  borderColor: page === safePage ? "var(--accent)" : undefined,
                  minWidth: "32px",
                  justifyContent: "center",
                }}
              >
                {page}
              </button>
            ))}
            <button
              className="btn-small"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              style={{ opacity: safePage >= totalPages ? 0.4 : 1 }}
            >
              {"\u203A"}
            </button>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title={editingItem ? "編輯存款申請" : "新增存款申請"}
        onClose={handleCloseModal}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "var(--space-4)",
          }}
        >
          <div className="form-group">
            <label>申請日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.appDate || ""}
              onChange={(e) => setFormData({ ...formData, appDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>申請日期(民國)</label>
            <input
              type="text"
              className="text-input"
              value={formData.appDateChi || ""}
              onChange={(e) => setFormData({ ...formData, appDateChi: e.target.value })}
              placeholder="114/01/01"
            />
          </div>
          <div className="form-group">
            <label>文件日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.docuDate || ""}
              onChange={(e) => setFormData({ ...formData, docuDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>文件日期(民國)</label>
            <input
              type="text"
              className="text-input"
              value={formData.docuDateChi || ""}
              onChange={(e) => setFormData({ ...formData, docuDateChi: e.target.value })}
              placeholder="114/01/01"
            />
          </div>
          <div className="form-group">
            <label>期間代號</label>
            <input
              type="number"
              className="text-input"
              value={formData.periodId || ""}
              onChange={(e) => setFormData({ ...formData, periodId: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>結案標記</label>
            <select
              className="select-input"
              value={formData.closeFlag || "N"}
              onChange={(e) => setFormData({ ...formData, closeFlag: e.target.value as "Y" | "N" })}
            >
              <option value="N">未結案 (N)</option>
              <option value="Y">已結案 (Y)</option>
            </select>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            gap: "var(--space-3)",
            marginTop: "var(--space-5)",
            justifyContent: "flex-end",
          }}
        >
          <button className="btn-secondary" onClick={handleCloseModal}>
            取消
          </button>
          <button className="btn-primary" onClick={handleSave}>
            儲存
          </button>
        </div>
      </Modal>
    </div>
  );
}
