import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

interface TransferDetail {
  id: number;
  txnId: string;
  periodId: number;
  deviceNo: string;
  recvQty: number;
  issueQty: number;
  unitPrice: number;
  packingNo: string;
  packingLine: string;
  custName: string;
  relDate: string;
}

function genMockData(count: number): TransferDetail[] {
  const devices = ["DEV001", "DEV002", "DEV003", "DEV004", "DEV005"];
  const customers = [
    "瑞儀光電", "華茂光學", "台揚科技", "默克光電", "亞化股份",
    "友達光電", "群創光電", "GIS業成", "TPK宸鴻", "伯恩光學",
    "藍思科技", "可成科技", "美律實業", "康控精密", "奇鋐科技",
    "雙鴻科技", "超眾科技", "建準精密", "鴻準精密", "陽程科技",
    "大立光電", "玉晶光電", "新鉅科", "先進光電", "聯鈞光電",
    "茂迪光電", "益通光能", "碩禾電子", "友達光電", "晶電",
  ];
  const data: TransferDetail[] = [];
  for (let i = 1; i <= count; i++) {
    const deviceIdx = (i - 1) % devices.length;
    const custIdx = (i - 1) % customers.length;
    const recvQty = i % 3 === 0 ? (i * 37) % 500 : 0;
    const issueQty = 500 + (i * 137) % 2000;
    const unitPrice = 10.5 + (i * 2.3) % 50;
    const year = 2024 + Math.floor((i - 1) / 20);
    const month = ((i - 1) % 12) + 1;
    const day = 1 + (i * 3) % 28;
    data.push({
      id: i,
      txnId: `TXN${year}${String(i).padStart(4, "0")}`,
      periodId: (i % 12) + 1,
      deviceNo: devices[deviceIdx],
      recvQty,
      issueQty,
      unitPrice: Math.round(unitPrice * 100) / 100,
      packingNo: `PK${year}${String(i).padStart(4, "0")}`,
      packingLine: String((i % 5) + 1),
      custName: customers[custIdx],
      relDate: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    });
  }
  return data;
}
const mockData = genMockData(30);


export function DepositTransferDetailPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<TransferDetail | null>(null);

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.txnId.toLowerCase().includes(q) ||
        d.deviceNo.toLowerCase().includes(q) ||
        d.custName.toLowerCase().includes(q) ||
        d.packingNo.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "txnId");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleView = (item: TransferDetail) => {
    setSelectedItem(item);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedItem(null);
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
          轉出明細列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋交易編號、設備號、客戶..."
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
              <SortableTh active={sortField === "txnId"} dir={sortDir} onClick={() => toggleSort("txnId")}>交易編號</SortableTh>
              <SortableTh active={sortField === "periodId"} dir={sortDir} onClick={() => toggleSort("periodId")}>期間</SortableTh>
              <SortableTh active={sortField === "deviceNo"} dir={sortDir} onClick={() => toggleSort("deviceNo")}>設備號</SortableTh>
              <SortableTh active={sortField === "recvQty"} dir={sortDir} onClick={() => toggleSort("recvQty")}>入庫數</SortableTh>
              <SortableTh active={sortField === "issueQty"} dir={sortDir} onClick={() => toggleSort("issueQty")}>出庫數</SortableTh>
              <SortableTh active={sortField === "unitPrice"} dir={sortDir} onClick={() => toggleSort("unitPrice")}>單價</SortableTh>
              <SortableTh active={sortField === "packingNo"} dir={sortDir} onClick={() => toggleSort("packingNo")}>包裝號</SortableTh>
              <SortableTh active={sortField === "custName"} dir={sortDir} onClick={() => toggleSort("custName")}>客戶名稱</SortableTh>
              <SortableTh active={sortField === "relDate"} dir={sortDir} onClick={() => toggleSort("relDate")}>放行日期</SortableTh>
              <th style={{ width: "80px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.txnId}</td>
                <td>{item.periodId}</td>
                <td>{item.deviceNo}</td>
                <td>{item.recvQty.toLocaleString()}</td>
                <td>{item.issueQty.toLocaleString()}</td>
                <td>{item.unitPrice.toFixed(2)}</td>
                <td>{item.packingNo}</td>
                <td>{item.custName}</td>
                <td>{item.relDate}</td>
                <td>
                  <button className="btn-small" onClick={() => handleView(item)}>
                    檢視
                  </button>
                </td>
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

      <Modal
        open={modalOpen}
        title="轉出明細檢視"
        onClose={handleCloseModal}
      >
        {selectedItem && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
            <div className="form-group">
              <label>交易編號</label>
              <div style={{ fontSize: "14px", color: "var(--text-primary)", padding: "8px 0" }}>{selectedItem.txnId}</div>
            </div>
            <div className="form-group">
              <label>期間代號</label>
              <div style={{ fontSize: "14px", color: "var(--text-primary)", padding: "8px 0" }}>{selectedItem.periodId}</div>
            </div>
            <div className="form-group">
              <label>設備號</label>
              <div style={{ fontSize: "14px", color: "var(--text-primary)", padding: "8px 0" }}>{selectedItem.deviceNo}</div>
            </div>
            <div className="form-group">
              <label>入庫數量</label>
              <div style={{ fontSize: "14px", color: "var(--text-primary)", padding: "8px 0" }}>{selectedItem.recvQty.toLocaleString()}</div>
            </div>
            <div className="form-group">
              <label>出庫數量</label>
              <div style={{ fontSize: "14px", color: "var(--text-primary)", padding: "8px 0" }}>{selectedItem.issueQty.toLocaleString()}</div>
            </div>
            <div className="form-group">
              <label>單價</label>
              <div style={{ fontSize: "14px", color: "var(--text-primary)", padding: "8px 0" }}>{selectedItem.unitPrice.toFixed(2)}</div>
            </div>
            <div className="form-group">
              <label>包裝號</label>
              <div style={{ fontSize: "14px", color: "var(--text-primary)", padding: "8px 0" }}>{selectedItem.packingNo}</div>
            </div>
            <div className="form-group">
              <label>包裝行號</label>
              <div style={{ fontSize: "14px", color: "var(--text-primary)", padding: "8px 0" }}>{selectedItem.packingLine}</div>
            </div>
            <div className="form-group">
              <label>客戶名稱</label>
              <div style={{ fontSize: "14px", color: "var(--text-primary)", padding: "8px 0" }}>{selectedItem.custName}</div>
            </div>
            <div className="form-group">
              <label>放行日期</label>
              <div style={{ fontSize: "14px", color: "var(--text-primary)", padding: "8px 0" }}>{selectedItem.relDate}</div>
            </div>
          </div>
        )}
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
