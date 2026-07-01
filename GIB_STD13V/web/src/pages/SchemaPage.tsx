import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

interface SchemaTable {
  id: number;
  tableName: string;
  tableDesc: string;
  recordCount: number;
  lastUpdated: string;
  owner: string;
  status: string;
}

function genMockData(count: number): SchemaTable[] {
  const tables = [
    ["BND_TRANS", "交易主檔"], ["BND_PRTMST", "料號主檔"], ["BND_PERIOD", "期間設定"],
    ["BND_CUSTS", "客戶主檔"], ["BND_MACH_SLIP", "機器設備單"], ["SC_USERS", "使用者檔"],
    ["BND_INVOICE", "發票主檔"], ["BND_RLAQ", "放行申請"], ["BND_MSM", "維護記錄"],
    ["BND_MTS", "MAC 交易"], ["BND_MEX", "材料出口"], ["BND_MTRX", "材料交易"],
    ["BND_CURRENCY", "幣別設定"], ["BND_EXCHANGE", "匯率設定"], ["BND_HARBOR", "港口設定"],
    ["BND_WAREHOUSE", "倉庫設定"], ["BND_DEPT", "部門設定"], ["BND_EMP", "員工檔"],
    ["BND_ROLE", "角色設定"], ["BND_FUNCTION", "功能設定"], ["BND_LOG", "作業日誌"],
    ["BND_APPROVAL", "審核流程"], ["BND_BOND_PERIOD", "保稅期間"], ["BND_DEPOSIT", "存款設定"],
    ["BND_OUTSOURCING", "委外加工"], ["BND_SHIPMENT", "出貨記錄"], ["BND_RECEIPT", "進貨記錄"],
    ["BND_INVENTORY", "庫存記錄"], ["BND_CYCLE_CNT", "盤點記錄"], ["BND_ADJUST", "調整記錄"],
  ];
  const owners = ["MANAGER", "GIBUSER", "SYSADMIN", "BONDUSER"];
  const data: SchemaTable[] = [];
  for (let i = 1; i <= count; i++) {
    const tblIdx = (i - 1) % tables.length;
    const ownerIdx = (i - 1) % owners.length;
    data.push({
      id: i,
      tableName: tables[tblIdx][0],
      tableDesc: tables[tblIdx][1],
      recordCount: Math.floor(Math.random() * 500000) + 50,
      lastUpdated: `2025-${String(Math.floor((i - 1) / 10) + 1).padStart(2, "0")}-${String((i % 28) + 1).padStart(2, "0")}`,
      owner: owners[ownerIdx],
      status: "正常",
    });
  }
  return data;
}
const mockData = genMockData(30);


export function SchemaPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<SchemaTable>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.tableName.toLowerCase().includes(q) ||
        d.tableDesc.toLowerCase().includes(q) ||
        d.owner.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "tableName");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleView = (item: SchemaTable) => {
    setFormData({ ...item });
    setModalOpen(true);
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
          資料表列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋資料表名稱、說明..."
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
              <SortableTh active={sortField === "tableName"} dir={sortDir} onClick={() => toggleSort("tableName")}>資料表名稱</SortableTh>
              <SortableTh active={sortField === "tableDesc"} dir={sortDir} onClick={() => toggleSort("tableDesc")}>說明</SortableTh>
              <SortableTh active={sortField === "recordCount"} dir={sortDir} onClick={() => toggleSort("recordCount")}>筆數</SortableTh>
              <SortableTh active={sortField === "lastUpdated"} dir={sortDir} onClick={() => toggleSort("lastUpdated")}>最後更新</SortableTh>
              <SortableTh active={sortField === "owner"} dir={sortDir} onClick={() => toggleSort("owner")}>擁有者</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.tableName}</td>
                <td>{item.tableDesc}</td>
                <td>{item.recordCount.toLocaleString()}</td>
                <td>{item.lastUpdated}</td>
                <td>{item.owner}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background: "rgba(34, 197, 94, 0.15)",
                      color: "var(--success)",
                    }}
                  >
                    {item.status}
                  </span>
                </td>
                <td>
                  <button className="btn-small" onClick={() => handleView(item)}>
                    查看
                  </button>
                </td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr>
                <td
                  colSpan={7}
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
        title="資料表詳情"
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
            <label>資料表名稱</label>
            <input type="text" className="text-input" value={formData.tableName || ""} readOnly />
          </div>
          <div className="form-group">
            <label>說明</label>
            <input type="text" className="text-input" value={formData.tableDesc || ""} readOnly />
          </div>
          <div className="form-group">
            <label>筆數</label>
            <input type="number" className="text-input" value={formData.recordCount || ""} readOnly />
          </div>
          <div className="form-group">
            <label>最後更新</label>
            <input type="date" className="text-input" value={formData.lastUpdated || ""} readOnly />
          </div>
          <div className="form-group">
            <label>擁有者</label>
            <input type="text" className="text-input" value={formData.owner || ""} readOnly />
          </div>
          <div className="form-group">
            <label>狀態</label>
            <input type="text" className="text-input" value={formData.status || ""} readOnly />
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
        </div>
      </Modal>
    </div>
  );
}
