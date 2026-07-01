import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface PeriodMaster {
  year: number;
}

interface PeriodDetail {
  id: number;
  year: number;
  period: number;
  startDate: string;
  endDate: string;
  closeFlag: "Y" | "N";
}

function genMockMasters(): PeriodMaster[] {
  return Array.from({ length: 30 }, (_, i) => ({ year: 1996 + i }));
}

function genMockDetails(): PeriodDetail[] {
  const rng = (seed: number) => { let s = seed; return () => { s = (s * 16807 + 0) % 2147483647; return (s - 1) / 2147483646; }; };
  const rand = rng(99);
  const records: PeriodDetail[] = [];
  let id = 1;
  for (let y = 1996; y <= 2025; y++) {
    const periodsThisYear = y >= 2023 ? 12 : (y === 2020 ? 13 : 12);
    for (let p = 1; p <= periodsThisYear; p++) {
      const month = Math.min(p, 12);
      const daysInMonth = new Date(y, month, 0).getDate();
      const startDate = `${y}-${String(month).padStart(2, "0")}-01`;
      const endDate = `${y}-${String(month).padStart(2, "0")}-${String(daysInMonth).padStart(2, "0")}`;
      const closeFlag: "Y" | "N" = rand() > 0.35 ? "Y" : "N";
      records.push({ id: id++, year: y, period: p, startDate, endDate, closeFlag });
    }
  }
  return records;
}

const mockMasters = genMockMasters();
const mockDetails = genMockDetails();

export function PeriodSettingPage() {
  const [selectedYear, setSelectedYear] = useState<number | null>(2025);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDetail, setEditingDetail] = useState<PeriodDetail | null>(null);
  const [formData, setFormData] = useState<Partial<PeriodDetail>>({});

  const pageSize = useAutoPageSize({ layout: "single" });

  const yearDetails = useMemo(
    () =>
      selectedYear
        ? mockDetails.filter((d) => d.year === selectedYear)
        : [],
    [selectedYear]
  );

  const { sortedData: sortedDetails, sortField, sortDir, toggleSort } = useSort(yearDetails, "period");

  const filteredDetails = useMemo(() => {
    if (!searchQuery.trim()) return sortedDetails;
    const q = searchQuery.trim();
    return sortedDetails.filter(
      (d) =>
        String(d.period).includes(q) ||
        d.startDate.includes(q) ||
        d.endDate.includes(q)
    );
  }, [sortedDetails, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredDetails.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedDetails = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredDetails.slice(start, start + pageSize);
  }, [filteredDetails, safePage]);

  const handleAdd = () => {
    setEditingDetail(null);
    setFormData({
      year: selectedYear ?? new Date().getFullYear(),
      period: yearDetails.length + 1,
      closeFlag: "N",
    });
    setModalOpen(true);
  };

  const handleEdit = (detail: PeriodDetail) => {
    setEditingDetail(detail);
    setFormData({ ...detail });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save:", formData);
    setModalOpen(false);
    setEditingDetail(null);
    setFormData({});
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingDetail(null);
    setFormData({});
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="panel-fade">

      <div className="master-detail">
        <div className="master-section">
          <h2 className="section-heading">年度選擇</h2>
          <div className="stats-grid">
            {mockMasters.map((master) => (
              <div
                key={master.year}
                className={`stat-card ${selectedYear === master.year ? "selected" : ""}`}
                style={{
                  cursor: "pointer",
                  border:
                    selectedYear === master.year
                      ? "1px solid var(--accent)"
                      : undefined,
                }}
                onClick={() => {
                  setSelectedYear(master.year);
                  setCurrentPage(1);
                  setSearchQuery("");
                }}
              >
                <div className="stat-value">{master.year}</div>
                <div className="stat-label">
                  期間數: {mockDetails.filter((d) => d.year === master.year).length}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="detail-section">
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
              {selectedYear} 年期間明細
            </h2>
            <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
              <input
                type="text"
                className="text-input"
                placeholder="搜尋期間、日期..."
                value={searchQuery}
                onChange={handleSearch}
                style={{ width: "200px" }}
              />
              <button className="btn-primary" onClick={handleAdd}>
                + 新增期間
              </button>
            </div>
          </div>

          <div className="table-panel">
            <table className="data-table">
              <thead>
                <tr>
                  <SortableTh active={sortField === "period"} dir={sortDir} onClick={() => toggleSort("period")}>期間</SortableTh>
                  <SortableTh active={sortField === "startDate"} dir={sortDir} onClick={() => toggleSort("startDate")}>起始日期</SortableTh>
                  <SortableTh active={sortField === "endDate"} dir={sortDir} onClick={() => toggleSort("endDate")}>結束日期</SortableTh>
                  <SortableTh active={sortField === "closeFlag"} dir={sortDir} onClick={() => toggleSort("closeFlag")}>結案標記</SortableTh>
                  <th style={{ width: "100px" }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paginatedDetails.map((detail) => (
                  <tr key={detail.id}>
                    <td>{detail.period}</td>
                    <td>{detail.startDate}</td>
                    <td>{detail.endDate}</td>
                    <td>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "2px 8px",
                          borderRadius: "99px",
                          fontSize: "11px",
                          fontWeight: 600,
                          background:
                            detail.closeFlag === "Y"
                              ? "rgba(34, 197, 94, 0.15)"
                              : "rgba(156, 163, 175, 0.15)",
                          color:
                            detail.closeFlag === "Y"
                              ? "var(--success)"
                              : "var(--text-secondary)",
                        }}
                      >
                        {detail.closeFlag === "Y" ? "已結案" : "未結案"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn-small edit"
                        title="編輯"
                        onClick={() => handleEdit(detail)}
                      ><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作"); }}><TrashIcon /></button>
                    </td>
                  </tr>
                ))}
                {paginatedDetails.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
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

            {/* Pagination */}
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
                  共 {filteredDetails.length} 筆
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
        </div>
      </div>

      {/* Modal for Add/Edit */}
      <Modal
        open={modalOpen}
        title={editingDetail ? "編輯期間" : "新增期間"}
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
              onChange={(e) =>
                setFormData({ ...formData, year: Number(e.target.value) })
              }
            />
          </div>
          <div className="form-group">
            <label>期間</label>
            <input
              type="number"
              className="text-input"
              value={formData.period || ""}
              onChange={(e) =>
                setFormData({ ...formData, period: Number(e.target.value) })
              }
            />
          </div>
          <div className="form-group">
            <label>起始日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.startDate || ""}
              onChange={(e) =>
                setFormData({ ...formData, startDate: e.target.value })
              }
            />
          </div>
          <div className="form-group">
            <label>結束日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.endDate || ""}
              onChange={(e) =>
                setFormData({ ...formData, endDate: e.target.value })
              }
            />
          </div>
          <div className="form-group" style={{ gridColumn: "1 / -1" }}>
            <label>結案標記</label>
            <select
              className="select-input"
              value={formData.closeFlag || "N"}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  closeFlag: e.target.value as "Y" | "N",
                })
              }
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
