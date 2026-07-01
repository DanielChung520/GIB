import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface Transaction {
  id: number;
  slipNo: string;
  tranDate: string;
  prtNo: string;
  prtCdesc: string;
  prtUom: string;
  tranQty: number;
  unitPrice: number;
  ntAmt: number;
  custCode: string;
  custDesc: string;
  tranCode: string;
  tranDesc: string;
  status: string;
}

function genMockData(count: number): Transaction[] {
  const prtNos = ["PRD001", "PRD002", "PRD003", "PRD004", "PRD005", "PRD006", "PRD007", "PRD008"];
  const prtDescs = ["液晶面板 15.6吋", "背光模組 15.6吋", "LED 燈條", "觸控感測器", "柔性電路板", "散熱片", "連接器座", "光學膠"];
  const custCodes = ["CUST01", "CUST02", "CUST03", "CUST04", "CUST05", "CUST06", "CUST07", "CUST08"];
  const custDescs = ["瑞儀光電", "華茂光學", "台揚科技", "默克光電", "亞化股份", "友達光電", "晶電股份", "臻鼎科技"];
  const tranCodes = ["SI", "RI", "PO", "TO"];
  const tranDescs = ["銷貨", "退貨", "採購", "調撥"];
  const statuses = ["已放行", "已核准", "待核准"];
  const data: Transaction[] = [];
  for (let i = 1; i <= count; i++) {
    const prtIdx = (i - 1) % prtNos.length;
    const custIdx = (i - 1) % custCodes.length;
    const tranIdx = (i - 1) % tranCodes.length;
    const statusIdx = (i - 1) % statuses.length;
    const qty = Math.floor(Math.random() * 5000) + 100;
    const unitPrice = Math.floor(Math.random() * 2000) + 50;
    data.push({
      id: i,
      slipNo: `SL2025${String(Math.floor((i - 1) / 28) + 1).padStart(2, "0")}${String(i).padStart(3, "0")}`,
      tranDate: `2025-${String(Math.floor((i - 1) / 3) + 1).padStart(2, "0")}-${String((i % 28) + 1).padStart(2, "0")}`,
      prtNo: prtNos[prtIdx],
      prtCdesc: prtDescs[prtIdx],
      prtUom: "PCS",
      tranQty: qty,
      unitPrice: unitPrice,
      ntAmt: qty * unitPrice,
      custCode: custCodes[custIdx],
      custDesc: custDescs[custIdx],
      tranCode: tranCodes[tranIdx],
      tranDesc: tranDescs[tranIdx],
      status: statuses[statusIdx],
    });
  }
  return data;
}
const mockData = genMockData(30);


export function TxnPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Transaction | null>(null);
  const [formData, setFormData] = useState<Partial<Transaction>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.slipNo.toLowerCase().includes(q) ||
        d.prtNo.toLowerCase().includes(q) ||
        d.prtCdesc.toLowerCase().includes(q) ||
        d.custDesc.toLowerCase().includes(q) ||
        d.tranDesc.includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "slipNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setEditingItem(null);
    setFormData({ status: "待核准", tranDate: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  const handleEdit = (item: Transaction) => {
    setEditingItem(item);
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save txn:", formData);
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
          交易列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋傳票號、料號、客戶..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "260px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增交易
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "slipNo"} dir={sortDir} onClick={() => toggleSort("slipNo")}>傳票號</SortableTh>
              <SortableTh active={sortField === "tranDate"} dir={sortDir} onClick={() => toggleSort("tranDate")}>日期</SortableTh>
              <SortableTh active={sortField === "prtNo"} dir={sortDir} onClick={() => toggleSort("prtNo")}>料號</SortableTh>
              <SortableTh active={sortField === "prtCdesc"} dir={sortDir} onClick={() => toggleSort("prtCdesc")}>品名</SortableTh>
              <SortableTh active={sortField === "tranQty"} dir={sortDir} onClick={() => toggleSort("tranQty")}>數量</SortableTh>
              <SortableTh active={sortField === "unitPrice"} dir={sortDir} onClick={() => toggleSort("unitPrice")}>單價</SortableTh>
              <SortableTh active={sortField === "ntAmt"} dir={sortDir} onClick={() => toggleSort("ntAmt")}>金額</SortableTh>
              <SortableTh active={sortField === "custDesc"} dir={sortDir} onClick={() => toggleSort("custDesc")}>客戶</SortableTh>
              <SortableTh active={sortField === "tranDesc"} dir={sortDir} onClick={() => toggleSort("tranDesc")}>交易類型</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.slipNo}</td>
                <td>{item.tranDate}</td>
                <td>{item.prtNo}</td>
                <td>{item.prtCdesc}</td>
                <td>{item.tranQty.toLocaleString()}</td>
                <td>{item.unitPrice.toLocaleString()}</td>
                <td>{item.ntAmt.toLocaleString()}</td>
                <td>{item.custDesc}</td>
                <td>{item.tranDesc}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.status === "已放行"
                          ? "rgba(34, 197, 94, 0.15)"
                          : item.status === "已核准"
                          ? "rgba(99, 102, 241, 0.15)"
                          : "rgba(245, 158, 11, 0.15)",
                      color:
                        item.status === "已放行"
                          ? "var(--success)"
                          : item.status === "已核准"
                          ? "var(--accent)"
                          : "var(--warning)",
                    }}
                  >
                    {item.status}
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
                  colSpan={11}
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
        title={editingItem ? "編輯交易" : "新增交易"}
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
            <label>傳票號</label>
            <input
              type="text"
              className="text-input"
              value={formData.slipNo || ""}
              onChange={(e) => setFormData({ ...formData, slipNo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>交易日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.tranDate || ""}
              onChange={(e) => setFormData({ ...formData, tranDate: e.target.value })}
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
              value={formData.prtCdesc || ""}
              onChange={(e) => setFormData({ ...formData, prtCdesc: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>數量</label>
            <input
              type="number"
              className="text-input"
              value={formData.tranQty || ""}
              onChange={(e) => setFormData({ ...formData, tranQty: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>單價</label>
            <input
              type="number"
              className="text-input"
              value={formData.unitPrice || ""}
              onChange={(e) => setFormData({ ...formData, unitPrice: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>客戶代號</label>
            <input
              type="text"
              className="text-input"
              value={formData.custCode || ""}
              onChange={(e) => setFormData({ ...formData, custCode: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>客戶名稱</label>
            <input
              type="text"
              className="text-input"
              value={formData.custDesc || ""}
              onChange={(e) => setFormData({ ...formData, custDesc: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>交易類型</label>
            <select
              className="select-input"
              value={formData.tranCode || "SI"}
              onChange={(e) => {
                const code = e.target.value;
                const desc = code === "SI" ? "銷貨" : code === "RI" ? "退貨" : code === "PO" ? "採購" : "其他";
                setFormData({ ...formData, tranCode: code, tranDesc: desc });
              }}
            >
              <option value="SI">銷貨 (SI)</option>
              <option value="RI">退貨 (RI)</option>
              <option value="PO">採購 (PO)</option>
              <option value="TO">調撥 (TO)</option>
            </select>
          </div>
          <div className="form-group">
            <label>狀態</label>
            <select
              className="select-input"
              value={formData.status || "待核准"}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="待核准">待核准</option>
              <option value="已核准">已核准</option>
              <option value="已放行">已放行</option>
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
