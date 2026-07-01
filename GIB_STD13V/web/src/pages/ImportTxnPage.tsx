import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface ImportTxn {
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
  arrivalWh: string;
  arrivalWhChi: string;
  status: string;
  custCode: string;
  custDesc: string;
  paymentTerm: string;
}

function genMockData(count: number): ImportTxn[] {
  const statuses = ["已入庫", "待入庫"];
  const attns = ["王小明", "李小華", "張大山", "陳小姐", "林主任"];
  const products = [
    { no: "RM001", desc: "玻璃基板" },
    { no: "RM002", desc: "彩色濾光片" },
    { no: "RM003", desc: "偏光板" },
    { no: "RM004", desc: "LED 晶片" },
    { no: "RM005", desc: "FPC 軟板" },
    { no: "RM006", desc: "光學膠" },
    { no: "RM007", desc: "散熱片" },
    { no: "RM008", desc: "連接器" },
  ];
  const suppliers = [
    { code: "SUP01", desc: "康寧玻璃" },
    { code: "SUP02", desc: "默克光電" },
    { code: "SUP03", desc: "晶電股份" },
    { code: "SUP04", desc: "臻鼎科技" },
    { code: "SUP05", desc: "日東電工" },
    { code: "SUP06", desc: "3M 材料" },
    { code: "SUP07", desc: "奇美電子" },
  ];
  const terms = ["T/T 60天", "L/C 90天", "T/T 30天", "T/T 45天", "L/C 60天", "O/A 30天"];
  const data: ImportTxn[] = [];
  for (let i = 1; i <= count; i++) {
    const month = String(((i * 7) % 12) + 1).padStart(2, "0");
    const day = String(((i * 13) % 28) + 1).padStart(2, "0");
    const wh = i % 3 === 0 ? "WH02" : "WH01";
    const prodIdx = (i - 1) % products.length;
    const supIdx = (i * 2) % suppliers.length;
    data.push({
      id: i,
      appNo: `IMP2025${month}${String(i).padStart(3, "0")}`,
      appCode: "IMP",
      attn: attns[(i * 2) % attns.length],
      invNo: `INV-B${String(i).padStart(3, "0")}`,
      prtNo: products[prodIdx].no,
      prtDesc: products[prodIdx].desc,
      qty: ((i * 137) % 10000) + 500,
      uom: "PCS",
      tranDate: `2025-${month}-${day}`,
      arrivalWh: wh,
      arrivalWhChi: wh === "WH01" ? "保稅倉一" : "保稅倉二",
      status: statuses[i % 3 === 0 ? 1 : 0],
      custCode: suppliers[supIdx].code,
      custDesc: suppliers[supIdx].desc,
      paymentTerm: terms[(i * 3) % terms.length],
    });
  }
  return data;
}
const mockData = genMockData(30);


export function ImportTxnPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<ImportTxn>>({});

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
    setFormData({ status: "待入庫", tranDate: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  const handleEdit = (item: ImportTxn) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save import txn:", formData);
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
          進口交易列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋申請號、發票、料號、供應商..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "280px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增進口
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
              <SortableTh active={sortField === "custDesc"} dir={sortDir} onClick={() => toggleSort("custDesc")}>供應商</SortableTh>
              <SortableTh active={sortField === "arrivalWhChi"} dir={sortDir} onClick={() => toggleSort("arrivalWhChi")}>入庫倉</SortableTh>
              <SortableTh active={sortField === "paymentTerm"} dir={sortDir} onClick={() => toggleSort("paymentTerm")}>付款條件</SortableTh>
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
                <td>{item.arrivalWhChi}</td>
                <td>{item.paymentTerm}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.status === "已入庫"
                          ? "rgba(34, 197, 94, 0.15)"
                          : "rgba(245, 158, 11, 0.15)",
                      color:
                        item.status === "已入庫"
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
        title={formData.id ? "編輯進口交易" : "新增進口交易"}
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
            <label>入庫倉庫</label>
            <select
              className="select-input"
              value={formData.arrivalWh || "WH01"}
              onChange={(e) => {
                const wh = e.target.value;
                const whChi = wh === "WH01" ? "保稅倉一" : wh === "WH02" ? "保稅倉二" : "一般倉";
                setFormData({ ...formData, arrivalWh: wh, arrivalWhChi: whChi });
              }}
            >
              <option value="WH01">保稅倉一 (WH01)</option>
              <option value="WH02">保稅倉二 (WH02)</option>
              <option value="WH03">一般倉 (WH03)</option>
            </select>
          </div>
          <div className="form-group">
            <label>供應商代號</label>
            <input
              type="text"
              className="text-input"
              value={formData.custCode || ""}
              onChange={(e) => setFormData({ ...formData, custCode: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>供應商名稱</label>
            <input
              type="text"
              className="text-input"
              value={formData.custDesc || ""}
              onChange={(e) => setFormData({ ...formData, custDesc: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>付款條件</label>
            <input
              type="text"
              className="text-input"
              value={formData.paymentTerm || ""}
              onChange={(e) => setFormData({ ...formData, paymentTerm: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>狀態</label>
            <select
              className="select-input"
              value={formData.status || "待入庫"}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="待入庫">待入庫</option>
              <option value="已入庫">已入庫</option>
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
