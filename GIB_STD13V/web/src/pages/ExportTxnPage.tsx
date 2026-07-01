import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface ExportTxn {
  id: number;
  appNo: string;
  appCode: string;
  attn: string;
  invNo: string;
  prtNo: string;
  prtDesc: string;
  qty: number;
  uom: string;
  tranDate: string;
  rlsDate: string;
  status: string;
  custCode: string;
  custDesc: string;
  tradeTerm: string;
}

function genMockData(): ExportTxn[] {
  const appCodes = ["EXP", "EXP", "EXP"];
  const attns = ["王小明", "李小華", "張大山", "陳小美", "林大明"];
  const products = [
    { prtNo: "PRD001", prtDesc: "液晶面板 15.6吋" },
    { prtNo: "PRD002", prtDesc: "背光模組 15.6吋" },
    { prtNo: "PRD003", prtDesc: "LED 燈條" },
    { prtNo: "PRD004", prtDesc: "觸控感應器" },
    { prtNo: "PRD005", prtDesc: "散熱風扇" },
    { prtNo: "PRD006", prtDesc: "排線總成" },
    { prtNo: "PRD007", prtDesc: "機構螺絲組" },
    { prtNo: "PRD008", prtDesc: "光學膠貼合模組" },
  ];
  const customers = [
    { custCode: "CUST01", custDesc: "瑞儀光電" },
    { custCode: "CUST02", custDesc: "華茂光學" },
    { custCode: "CUST03", custDesc: "台揚科技" },
    { custCode: "CUST04", custDesc: "默克光電" },
    { custCode: "CUST05", custDesc: "亞化股份" },
    { custCode: "CUST06", custDesc: "友達光電" },
    { custCode: "CUST07", custDesc: "群創光電" },
  ];
  const tradeTerms = ["FOB", "CIF", "EXW", "DDP"];
  const statuses = ["已放行", "待放行"];
  const uoms = ["PCS", "SET", "KG", "M"];
  return Array.from({ length: 30 }, (_, i) => {
    const year = 2024 + Math.floor(i / 15);
    const month = (i % 12) + 1;
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, "0");
    const tranDate = `${year}-${String(month).padStart(2, "0")}-${day}`;
    const rlsDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, "0");
    const rlsDate = i % 3 !== 2 ? `${year}-${String(month).padStart(2, "0")}-${rlsDay}` : "";
    const product = products[i % products.length];
    const customer = customers[i % customers.length];
    const status = statuses[i % statuses.length];
    return {
      id: i + 1,
      appNo: `EXP${year}${String(month).padStart(2, "0")}${String(i + 1).padStart(3, "0")}`,
      appCode: appCodes[i % appCodes.length],
      attn: attns[i % attns.length],
      invNo: `INV-${String.fromCharCode(65 + (i % 3))}${String(i + 1).padStart(3, "0")}`,
      prtNo: product.prtNo,
      prtDesc: product.prtDesc,
      qty: Math.floor(Math.random() * 5000) + 100,
      uom: uoms[i % uoms.length],
      tranDate,
      rlsDate,
      status,
      custCode: customer.custCode,
      custDesc: customer.custDesc,
      tradeTerm: tradeTerms[i % tradeTerms.length],
    };
  });
}

const mockData = genMockData();


export function ExportTxnPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<ExportTxn>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.appNo.toLowerCase().includes(q) ||
        d.invNo.toLowerCase().includes(q) ||
        d.prtNo.toLowerCase().includes(q) ||
        d.prtDesc.toLowerCase().includes(q) ||
        d.custDesc.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "appNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "待放行", tranDate: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  const handleEdit = (item: ExportTxn) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save export txn:", formData);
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
          出口交易列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋申請號、發票、料號、客戶..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "280px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增出口
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "appNo"} dir={sortDir} onClick={() => toggleSort("appNo")}>申請號</SortableTh>
              <SortableTh active={sortField === "invNo"} dir={sortDir} onClick={() => toggleSort("invNo")}>發票號</SortableTh>
              <SortableTh active={sortField === "tranDate"} dir={sortDir} onClick={() => toggleSort("tranDate")}>交易日期</SortableTh>
              <SortableTh active={sortField === "prtNo"} dir={sortDir} onClick={() => toggleSort("prtNo")}>料號</SortableTh>
              <SortableTh active={sortField === "prtDesc"} dir={sortDir} onClick={() => toggleSort("prtDesc")}>品名</SortableTh>
              <SortableTh active={sortField === "qty"} dir={sortDir} onClick={() => toggleSort("qty")}>數量</SortableTh>
              <SortableTh active={sortField === "uom"} dir={sortDir} onClick={() => toggleSort("uom")}>單位</SortableTh>
              <SortableTh active={sortField === "custDesc"} dir={sortDir} onClick={() => toggleSort("custDesc")}>客戶</SortableTh>
              <SortableTh active={sortField === "tradeTerm"} dir={sortDir} onClick={() => toggleSort("tradeTerm")}>貿易條件</SortableTh>
              <SortableTh active={sortField === "rlsDate"} dir={sortDir} onClick={() => toggleSort("rlsDate")}>放行日</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.appNo}</td>
                <td>{item.invNo}</td>
                <td>{item.tranDate}</td>
                <td>{item.prtNo}</td>
                <td>{item.prtDesc}</td>
                <td>{item.qty.toLocaleString()}</td>
                <td>{item.uom}</td>
                <td>{item.custDesc}</td>
                <td>{item.tradeTerm}</td>
                <td>{item.rlsDate || "—"}</td>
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
                          : "rgba(245, 158, 11, 0.15)",
                      color:
                        item.status === "已放行"
                          ? "var(--success)"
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
        title={formData.id ? "編輯出口交易" : "新增出口交易"}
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
            <label>申請號</label>
            <input
              type="text"
              className="text-input"
              value={formData.appNo || ""}
              onChange={(e) => setFormData({ ...formData, appNo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>發票號</label>
            <input
              type="text"
              className="text-input"
              value={formData.invNo || ""}
              onChange={(e) => setFormData({ ...formData, invNo: e.target.value })}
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
            <label>放行日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.rlsDate || ""}
              onChange={(e) => setFormData({ ...formData, rlsDate: e.target.value })}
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
              value={formData.prtDesc || ""}
              onChange={(e) => setFormData({ ...formData, prtDesc: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>數量</label>
            <input
              type="number"
              className="text-input"
              value={formData.qty || ""}
              onChange={(e) => setFormData({ ...formData, qty: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>單位</label>
            <input
              type="text"
              className="text-input"
              value={formData.uom || ""}
              onChange={(e) => setFormData({ ...formData, uom: e.target.value })}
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
            <label>貿易條件</label>
            <select
              className="select-input"
              value={formData.tradeTerm || "FOB"}
              onChange={(e) => setFormData({ ...formData, tradeTerm: e.target.value })}
            >
              <option value="FOB">FOB</option>
              <option value="CIF">CIF</option>
              <option value="EXW">EXW</option>
              <option value="DDP">DDP</option>
            </select>
          </div>
          <div className="form-group">
            <label>狀態</label>
            <select
              className="select-input"
              value={formData.status || "待放行"}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="待放行">待放行</option>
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
