import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface BegItem {
  id: number;
  periodId: number;
  year: number;
  period: number;
  prtNo: string;
  prtDesc: string;
  onhandQty: number;
  begQty: number;
  prtType: string;
}

function genMockData(count: number): BegItem[] {
  const prtTypes = ["FG", "SF", "RM", "MA"];
  const products = [
    { no: "PRD001", desc: "液晶面板 15.6吋" },
    { no: "PRD002", desc: "背光模組 15.6吋" },
    { no: "PRD003", desc: "LED 燈條" },
    { no: "PRD004", desc: "導光板" },
    { no: "PRD005", desc: "反射片" },
    { no: "PRD006", desc: "擴散片" },
    { no: "PRD007", desc: "偏光片" },
    { no: "PRD008", desc: "光學膠" },
    { no: "RM001", desc: "玻璃基板" },
    { no: "RM002", desc: "彩色濾光片" },
    { no: "RM003", desc: "ITO 導電膜" },
    { no: "RM004", desc: "LED 晶片" },
    { no: "SF001", desc: "觸控面板半成品" },
    { no: "SF002", desc: "光學膜半成品" },
  ];
  const data: BegItem[] = [];
  for (let i = 1; i <= count; i++) {
    const product = products[(i - 1) % products.length];
    const prtType = prtTypes[(i - 1) % prtTypes.length];
    const qty = Math.floor(Math.random() * 9000) + 1000;
    data.push({
      id: i,
      periodId: ((i - 1) % 12) + 1,
      year: 2025,
      period: ((i - 1) % 12) + 1,
      prtNo: product.no + (i > products.length ? `-${Math.floor((i - 1) / products.length) + 1}` : ""),
      prtDesc: product.desc,
      onhandQty: qty,
      begQty: qty,
      prtType,
    });
  }
  return data;
}
const mockData = genMockData(30);


export function BegPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BegItem | null>(null);
  const [formData, setFormData] = useState<Partial<BegItem>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.prtNo.toLowerCase().includes(q) ||
        d.prtDesc.toLowerCase().includes(q) ||
        d.prtType.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "year");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setEditingItem(null);
    setFormData({ year: 2025, period: 1, prtType: "FG" });
    setModalOpen(true);
  };

  const handleEdit = (item: BegItem) => {
    setEditingItem(item);
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save beg:", formData);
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
          期初庫存列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋料號、品名、類型..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "260px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增期初
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "year"} dir={sortDir} onClick={() => toggleSort("year")}>年度</SortableTh>
              <SortableTh active={sortField === "period"} dir={sortDir} onClick={() => toggleSort("period")}>期間</SortableTh>
              <SortableTh active={sortField === "prtNo"} dir={sortDir} onClick={() => toggleSort("prtNo")}>料號</SortableTh>
              <SortableTh active={sortField === "prtDesc"} dir={sortDir} onClick={() => toggleSort("prtDesc")}>品名</SortableTh>
              <SortableTh active={sortField === "onhandQty"} dir={sortDir} onClick={() => toggleSort("onhandQty")}>現有庫存</SortableTh>
              <SortableTh active={sortField === "begQty"} dir={sortDir} onClick={() => toggleSort("begQty")}>期初數量</SortableTh>
              <SortableTh active={sortField === "prtType"} dir={sortDir} onClick={() => toggleSort("prtType")}>類型</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.year}</td>
                <td>{item.period}</td>
                <td>{item.prtNo}</td>
                <td>{item.prtDesc}</td>
                <td>{item.onhandQty.toLocaleString()}</td>
                <td>{item.begQty.toLocaleString()}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.prtType === "FG"
                          ? "rgba(99, 102, 241, 0.15)"
                          : item.prtType === "SF"
                          ? "rgba(6, 182, 212, 0.15)"
                          : "rgba(34, 197, 94, 0.15)",
                      color:
                        item.prtType === "FG"
                          ? "var(--accent)"
                          : item.prtType === "SF"
                          ? "var(--info)"
                          : "var(--success)",
                    }}
                  >
                    {item.prtType}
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
                  colSpan={8}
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
        title={editingItem ? "編輯期初" : "新增期初"}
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
            <label>年度</label>
            <input
              type="number"
              className="text-input"
              value={formData.year || ""}
              onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>期間</label>
            <input
              type="number"
              className="text-input"
              value={formData.period || ""}
              onChange={(e) => setFormData({ ...formData, period: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>料號</label>
            <input
              type="text"
              className="text-input"
              value={formData.prtNo || ""}
              onChange={(e) => setFormData({ ...formData, prtNo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>品名</label>
            <input
              type="text"
              className="text-input"
              value={formData.prtDesc || ""}
              onChange={(e) => setFormData({ ...formData, prtDesc: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>現有庫存</label>
            <input
              type="number"
              className="text-input"
              value={formData.onhandQty || ""}
              onChange={(e) => setFormData({ ...formData, onhandQty: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>期初數量</label>
            <input
              type="number"
              className="text-input"
              value={formData.begQty || ""}
              onChange={(e) => setFormData({ ...formData, begQty: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>類型</label>
            <select
              className="select-input"
              value={formData.prtType || "FG"}
              onChange={(e) => setFormData({ ...formData, prtType: e.target.value })}
            >
              <option value="FG">成品 (FG)</option>
              <option value="SF">半成品 (SF)</option>
              <option value="RM">原料 (RM)</option>
              <option value="MA">物料 (MA)</option>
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
