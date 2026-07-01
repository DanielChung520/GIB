import { useState, useMemo } from "react";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

interface DepositReport {
  id: number;
  year: number;
  period: number;
  deviceNo: string;
  beginQty: number;
  ttlIn: number;
  ttlOut: number;
  endQty: number;
  begAmt: number;
  depositAmt: number;
  balAmt: number;
}

function genMockData(count: number): DepositReport[] {
  const devices = ["DEV001", "DEV002", "DEV003", "DEV004", "DEV005", "DEV006", "DEV007", "DEV008"];
  const data: DepositReport[] = [];
  for (let i = 1; i <= count; i++) {
    const deviceIdx = (i - 1) % devices.length;
    const year = 2024 + Math.floor((i - 1) / 24);
    const period = ((i - 1) % 12) + 1;
    const beginQty = 1000 + (i * 523) % 8000;
    const ttlIn = (i * 137) % 3000;
    const ttlOut = (i * 89) % 2500;
    const endQty = beginQty + ttlIn - ttlOut;
    const baseAmt = 15000 + (i * 731) % 60000;
    const depositAmt = i % 4 === 0 ? 0 : (i * 211) % 25000;
    const balAmt = baseAmt + depositAmt;
    data.push({
      id: i,
      year,
      period,
      deviceNo: devices[deviceIdx],
      beginQty,
      ttlIn,
      ttlOut,
      endQty,
      begAmt: baseAmt,
      depositAmt,
      balAmt,
    });
  }
  return data;
}
const mockData = genMockData(30);


export function DepositReportPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.deviceNo.toLowerCase().includes(q) ||
        String(d.year).includes(q) ||
        String(d.period).includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "year");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const totalBeginQty = filteredData.reduce((sum, d) => sum + d.beginQty, 0);
  const totalTtlIn = filteredData.reduce((sum, d) => sum + d.ttlIn, 0);
  const totalTtlOut = filteredData.reduce((sum, d) => sum + d.ttlOut, 0);
  const totalEndQty = filteredData.reduce((sum, d) => sum + d.endQty, 0);
  const totalBalAmt = filteredData.reduce((sum, d) => sum + d.balAmt, 0);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="panel-fade">

      <div className="stats-grid" style={{ marginBottom: "var(--space-5)" }}>
        <div className="stat-card">
          <div className="stat-value">{totalBeginQty.toLocaleString()}</div>
          <div className="stat-label">期初總數</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{totalTtlIn.toLocaleString()}</div>
          <div className="stat-label">入庫總數</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{totalTtlOut.toLocaleString()}</div>
          <div className="stat-label">出庫總數</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{totalEndQty.toLocaleString()}</div>
          <div className="stat-label">期末總數</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{totalBalAmt.toLocaleString()}</div>
          <div className="stat-label">餘額總計</div>
        </div>
      </div>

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
          存款流動彙總
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋年度、期間、設備號..."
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
              <SortableTh active={sortField === "year"} dir={sortDir} onClick={() => toggleSort("year")}>年度</SortableTh>
              <SortableTh active={sortField === "period"} dir={sortDir} onClick={() => toggleSort("period")}>期間</SortableTh>
              <SortableTh active={sortField === "deviceNo"} dir={sortDir} onClick={() => toggleSort("deviceNo")}>設備號</SortableTh>
              <SortableTh active={sortField === "beginQty"} dir={sortDir} onClick={() => toggleSort("beginQty")}>期初數</SortableTh>
              <SortableTh active={sortField === "ttlIn"} dir={sortDir} onClick={() => toggleSort("ttlIn")}>入庫數</SortableTh>
              <SortableTh active={sortField === "ttlOut"} dir={sortDir} onClick={() => toggleSort("ttlOut")}>出庫數</SortableTh>
              <SortableTh active={sortField === "endQty"} dir={sortDir} onClick={() => toggleSort("endQty")}>期末數</SortableTh>
              <SortableTh active={sortField === "begAmt"} dir={sortDir} onClick={() => toggleSort("begAmt")}>期初金額</SortableTh>
              <SortableTh active={sortField === "depositAmt"} dir={sortDir} onClick={() => toggleSort("depositAmt")}>存款金額</SortableTh>
              <SortableTh active={sortField === "balAmt"} dir={sortDir} onClick={() => toggleSort("balAmt")}>餘額</SortableTh>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.year}</td>
                <td>{item.period}</td>
                <td>{item.deviceNo}</td>
                <td>{item.beginQty.toLocaleString()}</td>
                <td style={{ color: "var(--success)" }}>+{item.ttlIn.toLocaleString()}</td>
                <td style={{ color: "var(--danger)" }}>-{item.ttlOut.toLocaleString()}</td>
                <td style={{ fontWeight: 600 }}>{item.endQty.toLocaleString()}</td>
                <td>{item.begAmt.toLocaleString()}</td>
                <td>{item.depositAmt.toLocaleString()}</td>
                <td style={{ fontWeight: 600, color: "var(--accent-hover)" }}>{item.balAmt.toLocaleString()}</td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr>
                <td
                  colSpan={10}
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
    </div>
  );
}
