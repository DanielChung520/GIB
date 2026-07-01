import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface JobEvent {
  id: number;
  jobEventId: string;
  jobEventDesc: string;
  interval: string;
  lastDate: string;
  nextDate: string;
  jobEventLog: string;
  status: string;
}

function genMockData(count: number): JobEvent[] {
  const statuses = ["啟用", "停用"];
  const intervals = ["每日 02:00", "每日 01:00", "每日 06:00", "每週日 02:00", "每月 1 日 01:00", "每月 15 日 03:00", "每週三 04:00", "每日 03:30"];
  const logs = ["成功", "失敗", "成功", "成功", "警告"];
  const jobs = ["日結批次作業", "月結批次作業", "資料備份", "歷史資料歸檔", "報表產生", "庫存重算", "資料同步", "報表發送", "帳號清理", "效能監控"];
  const data: JobEvent[] = [];
  for (let i = 1; i <= count; i++) {
    const jobIdx = (i - 1) % jobs.length;
    const month = String(((i * 7) % 12) + 1).padStart(2, "0");
    const day = String(((i * 13) % 28) + 1).padStart(2, "0");
    const hour = String((i * 3) % 24).padStart(2, "0");
    const lastDt = `2025-${month}-${day} ${hour}:00:00`;
    const nextDay = String(((i * 13) % 28) + 2).padStart(2, "0");
    const nextDt = `2025-${month}-${nextDay} ${hour}:00:00`;
    data.push({
      id: i,
      jobEventId: `JOB${String(i).padStart(3, "0")}`,
      jobEventDesc: jobs[jobIdx],
      interval: intervals[(i * 2) % intervals.length],
      lastDate: lastDt,
      nextDate: nextDt,
      jobEventLog: logs[(i * 3) % logs.length],
      status: statuses[i % 5 === 0 ? 1 : 0],
    });
  }
  return data;
}
const mockData = genMockData(30);


export function SubmitJobPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<JobEvent>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.jobEventId.toLowerCase().includes(q) ||
        d.jobEventDesc.toLowerCase().includes(q) ||
        d.status.includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "jobEventId");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "啟用", interval: "每日 02:00" });
    setModalOpen(true);
  };

  const handleEdit = (item: JobEvent) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleExecute = (item: JobEvent) => {
    console.log("Execute job:", item.jobEventId);
  };

  const handleSave = () => {
    console.log("Save job event:", formData);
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
          批次工作列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋工作代號、說明..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "260px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增工作
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "jobEventId"} dir={sortDir} onClick={() => toggleSort("jobEventId")}>工作代號</SortableTh>
              <SortableTh active={sortField === "jobEventDesc"} dir={sortDir} onClick={() => toggleSort("jobEventDesc")}>工作說明</SortableTh>
              <SortableTh active={sortField === "interval"} dir={sortDir} onClick={() => toggleSort("interval")}>執行頻率</SortableTh>
              <SortableTh active={sortField === "lastDate"} dir={sortDir} onClick={() => toggleSort("lastDate")}>最後執行</SortableTh>
              <SortableTh active={sortField === "nextDate"} dir={sortDir} onClick={() => toggleSort("nextDate")}>下次執行</SortableTh>
              <SortableTh active={sortField === "jobEventLog"} dir={sortDir} onClick={() => toggleSort("jobEventLog")}>執行日誌</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "140px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.jobEventId}</td>
                <td>{item.jobEventDesc}</td>
                <td>{item.interval}</td>
                <td>{item.lastDate}</td>
                <td>{item.nextDate}</td>
                <td>{item.jobEventLog}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.status === "啟用"
                          ? "rgba(34, 197, 94, 0.15)"
                          : "rgba(239, 68, 68, 0.15)",
                      color:
                        item.status === "啟用"
                          ? "var(--success)"
                          : "var(--error)",
                    }}
                  >
                    {item.status}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "var(--space-1)" }}>
                    {item.status === "啟用" && (
                      <button className="btn-small" onClick={() => handleExecute(item)}>
                        執行
                      </button>
                    )}
                    <button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作", arguments); }}><TrashIcon /></button>
                  </div>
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
              共 {sortedData.length} 筆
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
        title={formData.id ? "編輯批次工作" : "新增批次工作"}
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
            <label>工作代號</label>
            <input
              type="text"
              className="text-input"
              value={formData.jobEventId || ""}
              onChange={(e) => setFormData({ ...formData, jobEventId: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>工作說明</label>
            <input
              type="text"
              className="text-input"
              value={formData.jobEventDesc || ""}
              onChange={(e) => setFormData({ ...formData, jobEventDesc: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>執行頻率</label>
            <input
              type="text"
              className="text-input"
              value={formData.interval || ""}
              onChange={(e) => setFormData({ ...formData, interval: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>狀態</label>
            <select
              className="select-input"
              value={formData.status || "啟用"}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="啟用">啟用</option>
              <option value="停用">停用</option>
            </select>
          </div>
          <div className="form-group">
            <label>最後執行</label>
            <input
              type="text"
              className="text-input"
              value={formData.lastDate || ""}
              onChange={(e) => setFormData({ ...formData, lastDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>下次執行</label>
            <input
              type="text"
              className="text-input"
              value={formData.nextDate || ""}
              onChange={(e) => setFormData({ ...formData, nextDate: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ gridColumn: "span 2" }}>
            <label>執行日誌</label>
            <textarea
              className="text-input"
              rows={2}
              value={formData.jobEventLog || ""}
              onChange={(e) => setFormData({ ...formData, jobEventLog: e.target.value })}
            />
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
