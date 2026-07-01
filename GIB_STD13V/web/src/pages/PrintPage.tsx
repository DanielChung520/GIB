import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface PrintJob {
  id: number;
  prtNo: string;
  prtDesc: string;
  prtType: string;
  reportName: string;
  prtCount: number;
  prtDate: string;
  prtUser: string;
  status: string;
}

function genMockData(count: number): PrintJob[] {
  const prtTypes = ["報表", "單據"];
  const statuses = ["已完成", "待列印"];
  const users = ["王小明", "李小華", "張大山", "陳小姐", "林主任"];
  const reports = [
    { desc: "交易明細表", name: "RPT_TXN_DETAIL" },
    { desc: "庫存彙總表", name: "RPT_INV_SUMMARY" },
    { desc: "客戶對帳單", name: "RPT_CUST_STMT" },
    { desc: "機器設備清冊", name: "RPT_MACH_LIST" },
    { desc: "放行單彙總", name: "RPT_RLS_SUMMARY" },
    { desc: "期間結算表", name: "RPT_PERIOD_CLOSE" },
    { desc: "保稅庫存明細", name: "RPT_BND_INV" },
    { desc: "進出口統計表", name: "RPT_IMP_EXP" },
    { desc: "毛利分析報告", name: "RPT_GP_ANALYSIS" },
    { desc: "應收帳款帳齡", name: "RPT_AR_AGING" },
  ];
  const data: PrintJob[] = [];
  for (let i = 1; i <= count; i++) {
    const month = String(((i * 7) % 12) + 1).padStart(2, "0");
    const day = String(((i * 13) % 28) + 1).padStart(2, "0");
    const rptIdx = (i - 1) % reports.length;
    const isCompleted = i % 3 !== 0;
    data.push({
      id: i,
      prtNo: `PRT${String(i).padStart(3, "0")}`,
      prtDesc: reports[rptIdx].desc,
      prtType: prtTypes[(i * 2) % prtTypes.length],
      reportName: reports[rptIdx].name,
      prtCount: ((i * 7) % 20) + 1,
      prtDate: isCompleted ? `2025-${month}-${day}` : "",
      prtUser: isCompleted ? users[(i * 3) % users.length] : "",
      status: statuses[isCompleted ? 0 : 1],
    });
  }
  return data;
}
const mockData = genMockData(30);


export function PrintPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<PrintJob>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.prtNo.toLowerCase().includes(q) ||
        d.prtDesc.toLowerCase().includes(q) ||
        d.reportName.toLowerCase().includes(q) ||
        d.prtUser.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "prtNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "待列印", prtType: "報表", prtCount: 1 });
    setModalOpen(true);
  };

  const handleEdit = (item: PrintJob) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handlePrint = (item: PrintJob) => {
    console.log("Print:", item.prtNo);
  };

  const handleSave = () => {
    console.log("Save print job:", formData);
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
          列印工作列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋列印號、說明、報表名..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "260px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增列印
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "prtNo"} dir={sortDir} onClick={() => toggleSort("prtNo")}>列印號</SortableTh>
              <SortableTh active={sortField === "prtDesc"} dir={sortDir} onClick={() => toggleSort("prtDesc")}>說明</SortableTh>
              <SortableTh active={sortField === "prtType"} dir={sortDir} onClick={() => toggleSort("prtType")}>類型</SortableTh>
              <SortableTh active={sortField === "reportName"} dir={sortDir} onClick={() => toggleSort("reportName")}>報表名稱</SortableTh>
              <SortableTh active={sortField === "prtCount"} dir={sortDir} onClick={() => toggleSort("prtCount")}>份數</SortableTh>
              <SortableTh active={sortField === "prtDate"} dir={sortDir} onClick={() => toggleSort("prtDate")}>列印日期</SortableTh>
              <SortableTh active={sortField === "prtUser"} dir={sortDir} onClick={() => toggleSort("prtUser")}>列印人</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "140px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.prtNo}</td>
                <td>{item.prtDesc}</td>
                <td>{item.prtType}</td>
                <td>{item.reportName}</td>
                <td>{item.prtCount}</td>
                <td>{item.prtDate || "—"}</td>
                <td>{item.prtUser || "—"}</td>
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
                          : "rgba(245, 158, 11, 0.15)",
                      color:
                        item.status === "已完成"
                          ? "var(--success)"
                          : "var(--warning)",
                    }}
                  >
                    {item.status}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "var(--space-1)" }}>
                    {item.status === "待列印" && (
                      <button className="btn-small" onClick={() => handlePrint(item)}>
                        列印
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
        title={formData.id ? "編輯列印工作" : "新增列印工作"}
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
            <label>列印號</label>
            <input
              type="text"
              className="text-input"
              value={formData.prtNo || ""}
              onChange={(e) => setFormData({ ...formData, prtNo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>說明</label>
            <input
              type="text"
              className="text-input"
              value={formData.prtDesc || ""}
              onChange={(e) => setFormData({ ...formData, prtDesc: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>類型</label>
            <select
              className="select-input"
              value={formData.prtType || "報表"}
              onChange={(e) => setFormData({ ...formData, prtType: e.target.value })}
            >
              <option value="報表">報表</option>
              <option value="單據">單據</option>
            </select>
          </div>
          <div className="form-group">
            <label>報表名稱</label>
            <input
              type="text"
              className="text-input"
              value={formData.reportName || ""}
              onChange={(e) => setFormData({ ...formData, reportName: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>份數</label>
            <input
              type="number"
              className="text-input"
              value={formData.prtCount || ""}
              onChange={(e) => setFormData({ ...formData, prtCount: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>狀態</label>
            <select
              className="select-input"
              value={formData.status || "待列印"}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="待列印">待列印</option>
              <option value="已完成">已完成</option>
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
