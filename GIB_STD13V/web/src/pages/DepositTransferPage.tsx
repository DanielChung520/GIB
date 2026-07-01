import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface DepositTransfer {
  id: number;
  txnId: string;
  prodCode: string;
  custNo: string;
  shipQty: number;
  unitPrice: number;
  disAmt: number;
  currCode: string;
  conversionRate: number;
  orgDisAmt: number;
  relDate: string;
  tranType: string;
  closeFlag: "Y" | "N";
}

function genMockData(count: number): DepositTransfer[] {
  const prodCodes = ["PRD001", "PRD002", "PRD003", "PRD004", "PRD005", "RM001", "RM002", "SF001"];
  const custNos = ["CUST01", "CUST02", "CUST03", "CUST04", "CUST05", "VEN01", "VEN02", "VEN03"];
  const currCodes = ["USD", "USD", "USD", "TWD", "EUR"];
  const tranTypes = ["出口", "出口", "內銷", "委外"];
  const data: DepositTransfer[] = [];
  for (let i = 1; i <= count; i++) {
    const month = ((i - 1) % 12) + 1;
    const shipQty = Math.floor(Math.random() * 2000) + 100;
    const unitPrice = Math.round((Math.random() * 50 + 5) * 100) / 100;
    const disAmt = Math.round(shipQty * unitPrice);
    const conversionRate = Math.round((30 + Math.random() * 4) * 100) / 100;
    data.push({
      id: i,
      txnId: `TXN2025${String(month).padStart(2, "0")}${String(i).padStart(3, "0")}`,
      prodCode: prodCodes[(i - 1) % prodCodes.length],
      custNo: custNos[(i - 1) % custNos.length],
      shipQty,
      unitPrice,
      disAmt,
      currCode: currCodes[(i - 1) % currCodes.length],
      conversionRate,
      orgDisAmt: Math.round(disAmt * conversionRate),
      relDate: `2025-${String(month).padStart(2, "0")}-${String((i * 3 % 28) + 1).padStart(2, "0")}`,
      tranType: tranTypes[(i - 1) % tranTypes.length],
      closeFlag: i <= 12 ? "Y" : "N",
    });
  }
  return data;
}
const mockData = genMockData(30);


export function DepositTransferPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DepositTransfer | null>(null);
  const [formData, setFormData] = useState<Partial<DepositTransfer>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.txnId.toLowerCase().includes(q) ||
        d.prodCode.toLowerCase().includes(q) ||
        d.custNo.toLowerCase().includes(q) ||
        d.tranType.includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "txnId");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setEditingItem(null);
    setFormData({ closeFlag: "N", currCode: "USD", conversionRate: 32.0 });
    setModalOpen(true);
  };

  const handleEdit = (item: DepositTransfer) => {
    setEditingItem(item);
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save transfer:", formData);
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
          轉出交易列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋交易編號、料號、客戶..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "260px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增轉出
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "txnId"} dir={sortDir} onClick={() => toggleSort("txnId")}>交易編號</SortableTh>
              <SortableTh active={sortField === "prodCode"} dir={sortDir} onClick={() => toggleSort("prodCode")}>料號</SortableTh>
              <SortableTh active={sortField === "custNo"} dir={sortDir} onClick={() => toggleSort("custNo")}>客戶</SortableTh>
              <SortableTh active={sortField === "shipQty"} dir={sortDir} onClick={() => toggleSort("shipQty")}>數量</SortableTh>
              <SortableTh active={sortField === "unitPrice"} dir={sortDir} onClick={() => toggleSort("unitPrice")}>單價</SortableTh>
              <SortableTh active={sortField === "disAmt"} dir={sortDir} onClick={() => toggleSort("disAmt")}>折讓金額</SortableTh>
              <SortableTh active={sortField === "currCode"} dir={sortDir} onClick={() => toggleSort("currCode")}>幣別</SortableTh>
              <SortableTh active={sortField === "tranType"} dir={sortDir} onClick={() => toggleSort("tranType")}>類型</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.txnId}</td>
                <td>{item.prodCode}</td>
                <td>{item.custNo}</td>
                <td>{item.shipQty.toLocaleString()}</td>
                <td>{item.unitPrice.toFixed(2)}</td>
                <td>{item.disAmt.toLocaleString()}</td>
                <td>{item.currCode}</td>
                <td>{item.tranType}</td>
                <td>
                  <button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作"); }}><TrashIcon /></button>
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
        title={editingItem ? "編輯轉出交易" : "新增轉出交易"}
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
            <label>交易編號</label>
            <input
              type="text"
              className="text-input"
              value={formData.txnId || ""}
              onChange={(e) => setFormData({ ...formData, txnId: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>料號</label>
            <input
              type="text"
              className="text-input"
              value={formData.prodCode || ""}
              onChange={(e) => setFormData({ ...formData, prodCode: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>客戶代號</label>
            <input
              type="text"
              className="text-input"
              value={formData.custNo || ""}
              onChange={(e) => setFormData({ ...formData, custNo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>數量</label>
            <input
              type="number"
              className="text-input"
              value={formData.shipQty || ""}
              onChange={(e) => setFormData({ ...formData, shipQty: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>單價</label>
            <input
              type="number"
              className="text-input"
              step="0.01"
              value={formData.unitPrice || ""}
              onChange={(e) => setFormData({ ...formData, unitPrice: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>折讓金額</label>
            <input
              type="number"
              className="text-input"
              value={formData.disAmt || ""}
              onChange={(e) => setFormData({ ...formData, disAmt: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>幣別</label>
            <select
              className="select-input"
              value={formData.currCode || "USD"}
              onChange={(e) => setFormData({ ...formData, currCode: e.target.value })}
            >
              <option value="USD">USD</option>
              <option value="TWD">TWD</option>
              <option value="EUR">EUR</option>
              <option value="JPY">JPY</option>
            </select>
          </div>
          <div className="form-group">
            <label>匯率</label>
            <input
              type="number"
              className="text-input"
              step="0.01"
              value={formData.conversionRate || ""}
              onChange={(e) => setFormData({ ...formData, conversionRate: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>交易類型</label>
            <select
              className="select-input"
              value={formData.tranType || "出口"}
              onChange={(e) => setFormData({ ...formData, tranType: e.target.value })}
            >
              <option value="出口">出口</option>
              <option value="內銷">內銷</option>
              <option value="委外">委外</option>
            </select>
          </div>
          <div className="form-group">
            <label>放行日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.relDate || ""}
              onChange={(e) => setFormData({ ...formData, relDate: e.target.value })}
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
