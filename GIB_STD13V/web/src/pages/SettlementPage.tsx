import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

interface Settlement {
  id: number;
  period: string;
  periodFrom: string;
  periodTo: string;
  prtNo: string;
  prtCdesc: string;
  begQty: number;
  receiptQty: number;
  issueQty: number;
  endQty: number;
  settlementStatus: string;
  settlementDate: string;
  operator: string;
}

function genMockData(count: number): Settlement[] {
  const products = [
    { no: "PRD001", desc: "液晶面板 15.6吋" },
    { no: "PRD002", desc: "背光模組 15.6吋" },
    { no: "PRD003", desc: "LED 燈條" },
    { no: "PRD004", desc: "導光板" },
    { no: "PRD005", desc: "反射片" },
    { no: "PRD006", desc: "擴散片" },
    { no: "RM001", desc: "玻璃基板" },
    { no: "RM002", desc: "彩色濾光片" },
  ];
  const operators = ["王小明", "李小華", "張大山", "陳美麗", "林志偉"];
  const statuses = ["已結算", "待結算"];
  const data: Settlement[] = [];
  for (let i = 1; i <= count; i++) {
    const periodMonth = ((i - 1) % 12) + 1;
    const product = products[(i - 1) % products.length];
    const begQty = Math.floor(Math.random() * 8000) + 1000;
    const receiptQty = Math.floor(Math.random() * 4000);
    const issueQty = Math.floor(Math.random() * 5000);
    const endQty = begQty + receiptQty - issueQty;
    const settled = statuses[(i - 1) % statuses.length];
    data.push({
      id: i,
      period: `2025/${String(periodMonth).padStart(2, "0")}`,
      periodFrom: `2025-${String(periodMonth).padStart(2, "0")}-01`,
      periodTo: `2025-${String(periodMonth).padStart(2, "0")}-${periodMonth === 2 ? "28" : periodMonth % 2 === 0 ? "30" : "31"}`,
      prtNo: product.no,
      prtCdesc: product.desc,
      begQty,
      receiptQty,
      issueQty,
      endQty,
      settlementStatus: settled,
      settlementDate: settled === "已結算" ? `2025-${String(periodMonth + 1).padStart(2, "0")}-05` : "",
      operator: settled === "已結算" ? operators[(i - 1) % operators.length] : "",
    });
  }
  return data;
}
const mockData = genMockData(30);


export function SettlementPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Settlement | null>(null);
  const [formData, setFormData] = useState<Partial<Settlement>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.period.includes(q) ||
        d.prtNo.toLowerCase().includes(q) ||
        d.prtCdesc.toLowerCase().includes(q) ||
        d.settlementStatus.includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "period");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleView = (item: Settlement) => {
    setEditingItem(item);
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSettle = (item: Settlement) => {
    console.log("Settle:", item.period, item.prtNo);
    // In real app: call settlement API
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
          庫存結算列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋期間、料號、品名..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "260px" }}
          />
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "period"} dir={sortDir} onClick={() => toggleSort("period")}>期間</SortableTh>
              <SortableTh active={sortField === "periodFrom"} dir={sortDir} onClick={() => toggleSort("periodFrom")}>起日</SortableTh>
              <SortableTh active={sortField === "periodTo"} dir={sortDir} onClick={() => toggleSort("periodTo")}>訖日</SortableTh>
              <SortableTh active={sortField === "prtNo"} dir={sortDir} onClick={() => toggleSort("prtNo")}>料號</SortableTh>
              <SortableTh active={sortField === "prtCdesc"} dir={sortDir} onClick={() => toggleSort("prtCdesc")}>品名</SortableTh>
              <SortableTh active={sortField === "begQty"} dir={sortDir} onClick={() => toggleSort("begQty")}>期初</SortableTh>
              <SortableTh active={sortField === "receiptQty"} dir={sortDir} onClick={() => toggleSort("receiptQty")}>入庫</SortableTh>
              <SortableTh active={sortField === "issueQty"} dir={sortDir} onClick={() => toggleSort("issueQty")}>出庫</SortableTh>
              <SortableTh active={sortField === "endQty"} dir={sortDir} onClick={() => toggleSort("endQty")}>期末</SortableTh>
              <SortableTh active={sortField === "settlementStatus"} dir={sortDir} onClick={() => toggleSort("settlementStatus")}>狀態</SortableTh>
              <SortableTh active={sortField === "settlementDate"} dir={sortDir} onClick={() => toggleSort("settlementDate")}>結算日</SortableTh>
              <th style={{ width: "140px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.period}</td>
                <td>{item.periodFrom}</td>
                <td>{item.periodTo}</td>
                <td>{item.prtNo}</td>
                <td>{item.prtCdesc}</td>
                <td>{item.begQty.toLocaleString()}</td>
                <td>{item.receiptQty.toLocaleString()}</td>
                <td>{item.issueQty.toLocaleString()}</td>
                <td>{item.endQty.toLocaleString()}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.settlementStatus === "已結算"
                          ? "rgba(34, 197, 94, 0.15)"
                          : "rgba(245, 158, 11, 0.15)",
                      color:
                        item.settlementStatus === "已結算"
                          ? "var(--success)"
                          : "var(--warning)",
                    }}
                  >
                    {item.settlementStatus}
                  </span>
                </td>
                <td>{item.settlementDate || "—"}</td>
                <td>
                  <div style={{ display: "flex", gap: "var(--space-1)" }}>
                    {item.settlementStatus === "待結算" && (
                      <button className="btn-small" onClick={() => handleSettle(item)}>
                        結算
                      </button>
                    )}
                    <button className="btn-small" onClick={() => handleView(item)}>
                      查看
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr>
                <td
                  colSpan={12}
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
        title="結算明細"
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
            <label>期間</label>
            <input
              type="text"
              className="text-input"
              value={formData.period || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>結算狀態</label>
            <input
              type="text"
              className="text-input"
              value={formData.settlementStatus || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>起日</label>
            <input
              type="date"
              className="text-input"
              value={formData.periodFrom || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>訖日</label>
            <input
              type="date"
              className="text-input"
              value={formData.periodTo || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>料號</label>
            <input
              type="text"
              className="text-input"
              value={formData.prtNo || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>品名</label>
            <input
              type="text"
              className="text-input"
              value={formData.prtCdesc || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>期初數量</label>
            <input
              type="number"
              className="text-input"
              value={formData.begQty || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>入庫數量</label>
            <input
              type="number"
              className="text-input"
              value={formData.receiptQty || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>出庫數量</label>
            <input
              type="number"
              className="text-input"
              value={formData.issueQty || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>期末數量</label>
            <input
              type="number"
              className="text-input"
              value={formData.endQty || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>結算日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.settlementDate || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>操作員</label>
            <input
              type="text"
              className="text-input"
              value={formData.operator || ""}
              readOnly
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
            關閉
          </button>
          {formData.settlementStatus === "待結算" && (
            <button className="btn-primary" onClick={() => editingItem && handleSettle(editingItem)}>
              執行結算
            </button>
          )}
        </div>
      </Modal>
    </div>
  );
}
