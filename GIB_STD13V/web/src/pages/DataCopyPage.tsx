import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface DataCopy {
  id: number;
  sourceTable: string;
  targetTable: string;
  copyType: string;
  recordCount: number;
  execDate: string;
  execTime: string;
  status: string;
  message: string;
}

function genMockData(count: number): DataCopy[] {
  const tables = [
    "BND_TRANS", "BND_MACH_SLIP", "SC_USERS", "BND_PERIOD", "BND_CUSTS", "BND_PRTMST",
    "BND_INV", "BND_LOCATION", "BND_DEVICE", "BND_VENDOR", "BND_BOM", "BND_WO",
    "BND_DOCU", "BND_SLIP", "BND_APPROVAL", "BND_AUDIT_LOG", "BND_EXCH_RATE",
    "BND_TAX_CODE", "BND_CURRENCY", "BND_UNIT", "BND_WAREHOUSE", "BND_LOT",
    "BND_BOND_PERIOD", "BND_TRANS_DTL", "BND_INV_ADJ", "BND_MOV",
  ];
  const copyTypes = ["備份", "歷史歸檔", "年度複製"];
  const statuses = ["已完成", "執行中", "待執行"];
  const data: DataCopy[] = [];
  for (let i = 1; i <= count; i++) {
    const tableIdx = (i - 1) % tables.length;
    const copyTypeIdx = i % 3;
    const statusIdx = i % 4 === 0 ? 2 : i % 3 === 0 ? 1 : 0;
    const recordCount = [125000, 560, 45, 12, 3200, 8500, 12000, 780, 230, 4500, 8900, 3400, 6700, 9200, 150, 28000, 89, 156, 34, 78, 123, 456, 789, 2345, 678, 4321][(i - 1) % 27];
    const year = 2024 + Math.floor((i - 1) / 15);
    const month = ((i - 1) % 12) + 1;
    const day = 1 + (i % 28);
    const execDate = statusIdx === 2 ? "" : `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const execHour = String(1 + (i % 3)).padStart(2, "0");
    const execMin = String(10 + (i * 7) % 50).padStart(2, "0");
    const execTime = statusIdx === 2 ? "" : `${execHour}:${execMin}:00`;
    const message = statusIdx === 2 ? "" : statusIdx === 1 ? "執行中..." : `成功複製 ${recordCount.toLocaleString()} 筆`;
    data.push({
      id: i,
      sourceTable: tables[tableIdx],
      targetTable: `${tables[tableIdx]}_BAK${year}`,
      copyType: copyTypes[copyTypeIdx],
      recordCount: recordCount * (1 + Math.floor(i / 10)),
      execDate,
      execTime,
      status: statuses[statusIdx],
      message,
    });
  }
  return data;
}
const mockData = genMockData(30);


export function DataCopyPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<DataCopy>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.sourceTable.toLowerCase().includes(q) ||
        d.targetTable.toLowerCase().includes(q) ||
        d.copyType.includes(q) ||
        d.status.includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "sourceTable");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "待執行", copyType: "備份" });
    setModalOpen(true);
  };

  const handleEdit = (item: DataCopy) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleExecute = (item: DataCopy) => {
    console.log("Execute data copy:", item.id);
  };

  const handleSave = () => {
    console.log("Save data copy:", formData);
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
          複製工作列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋來源表、目標表、類型..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "260px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增複製
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "sourceTable"} dir={sortDir} onClick={() => toggleSort("sourceTable")}>來源資料表</SortableTh>
              <SortableTh active={sortField === "targetTable"} dir={sortDir} onClick={() => toggleSort("targetTable")}>目標資料表</SortableTh>
              <SortableTh active={sortField === "copyType"} dir={sortDir} onClick={() => toggleSort("copyType")}>複製類型</SortableTh>
              <SortableTh active={sortField === "recordCount"} dir={sortDir} onClick={() => toggleSort("recordCount")}>筆數</SortableTh>
              <SortableTh active={sortField === "execDate"} dir={sortDir} onClick={() => toggleSort("execDate")}>執行日期</SortableTh>
              <SortableTh active={sortField === "execTime"} dir={sortDir} onClick={() => toggleSort("execTime")}>執行時間</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <SortableTh active={sortField === "message"} dir={sortDir} onClick={() => toggleSort("message")}>訊息</SortableTh>
              <th style={{ width: "140px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.sourceTable}</td>
                <td>{item.targetTable}</td>
                <td>{item.copyType}</td>
                <td>{item.recordCount.toLocaleString()}</td>
                <td>{item.execDate || "—"}</td>
                <td>{item.execTime || "—"}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.status === "已完成"
                          ? "rgba(34, 197, 94, 0.15)"
                          : item.status === "執行中"
                          ? "rgba(99, 102, 241, 0.15)"
                          : "rgba(245, 158, 11, 0.15)",
                      color:
                        item.status === "已完成"
                          ? "var(--success)"
                          : item.status === "執行中"
                          ? "var(--accent)"
                          : "var(--warning)",
                    }}
                  >
                    {item.status}
                  </span>
                </td>
                <td>{item.message || "—"}</td>
                <td>
                  <div style={{ display: "flex", gap: "var(--space-1)" }}>
                    {item.status === "待執行" && (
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
                  colSpan={9}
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
        title={formData.id ? "編輯複製工作" : "新增複製工作"}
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
            <label>來源資料表</label>
            <input
              type="text"
              className="text-input"
              value={formData.sourceTable || ""}
              onChange={(e) => setFormData({ ...formData, sourceTable: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>目標資料表</label>
            <input
              type="text"
              className="text-input"
              value={formData.targetTable || ""}
              onChange={(e) => setFormData({ ...formData, targetTable: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>複製類型</label>
            <select
              className="select-input"
              value={formData.copyType || "備份"}
              onChange={(e) => setFormData({ ...formData, copyType: e.target.value })}
            >
              <option value="備份">備份</option>
              <option value="歷史歸檔">歷史歸檔</option>
              <option value="年度複製">年度複製</option>
            </select>
          </div>
          <div className="form-group">
            <label>狀態</label>
            <select
              className="select-input"
              value={formData.status || "待執行"}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="待執行">待執行</option>
              <option value="執行中">執行中</option>
              <option value="已完成">已完成</option>
            </select>
          </div>
          <div className="form-group">
            <label>預計筆數</label>
            <input
              type="number"
              className="text-input"
              value={formData.recordCount || ""}
              onChange={(e) => setFormData({ ...formData, recordCount: Number(e.target.value) })}
            />
          </div>
          <div className="form-group" style={{ gridColumn: "span 2" }}>
            <label>訊息</label>
            <textarea
              className="text-input"
              rows={2}
              value={formData.message || ""}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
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
