import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface MaterialProduct {
  id: number;
  prtNo: string;
  prtDesc: string;
  prtType: string;
  custCode: string;
  custDesc: string;
  appNo: string;
  invNo: string;
  qty: number;
  uom: string;
  tranDate: string;
  etaDate: string;
  arrivalWh: string;
  arrivalWhChi: string;
  leaveWh: string;
  leaveWhChi: string;
  etdDate: string;
  status: string;
}

function genMockData(): MaterialProduct[] {
  const parts = [
    { prtNo: "RM001", prtDesc: "玻璃基板", prtType: "RM" },
    { prtNo: "RM002", prtDesc: "彩色濾光片", prtType: "RM" },
    { prtNo: "RM003", prtDesc: "偏光板", prtType: "RM" },
    { prtNo: "RM004", prtDesc: "LED 晶片", prtType: "RM" },
    { prtNo: "RM005", prtDesc: "FPC 軟板", prtType: "RM" },
    { prtNo: "RM006", prtDesc: "光學膠", prtType: "RM" },
    { prtNo: "PRD001", prtDesc: "液晶面板 15.6吋", prtType: "FG" },
    { prtNo: "PRD002", prtDesc: "背光模組 15.6吋", prtType: "FG" },
    { prtNo: "PRD003", prtDesc: "觸控面板 12.3吋", prtType: "FG" },
    { prtNo: "SF001", prtDesc: "面板半成品 14吋", prtType: "SF" },
    { prtNo: "SF002", prtDesc: "背光半成品", prtType: "SF" },
    { prtNo: "MA001", prtDesc: "包裝材料", prtType: "MA" },
  ];
  const customers = [
    { custCode: "SUP01", custDesc: "康寧玻璃" },
    { custCode: "SUP02", custDesc: "默克光電" },
    { custCode: "SUP03", custDesc: "晶電股份" },
    { custCode: "SUP04", custDesc: "臻鼎科技" },
    { custCode: "SUP05", custDesc: "日東電工" },
    { custCode: "SUP06", custDesc: "明基材料" },
    { custCode: "CUST01", custDesc: "瑞儀光電" },
    { custCode: "CUST02", custDesc: "友達光電" },
    { custCode: "CUST03", custDesc: "台揚科技" },
    { custCode: "CUST04", custDesc: "冠捷科技" },
  ];
  const warehouses = [
    { code: "WH01", chi: "保稅倉一" },
    { code: "WH02", chi: "保稅倉二" },
    { code: "WH03", chi: "一般倉" },
  ];
  const statuses = ["已入庫", "已出貨", "待入庫", "待出貨"];

  return Array.from({ length: 30 }, (_, i) => {
    const part = parts[i % parts.length];
    const cust = customers[i % customers.length];
    const year = 2025;
    const month = String(((i % 6) + 1)).padStart(2, "0");
    const day = String(((i % 28) + 1)).padStart(2, "0");
    const tranDate = `${year}-${month}-${day}`;
    const isInbound = part.prtType === "RM" || part.prtType === "MA";
    const wh = warehouses[i % warehouses.length];
    const statusIdx = i % statuses.length;
    const status = statuses[statusIdx];
    const hasArrival = isInbound && (status === "已入庫" || status === "待入庫");
    const hasLeave = !isInbound && (status === "已出貨" || status === "待出貨");
    return {
      id: i + 1,
      prtNo: part.prtNo,
      prtDesc: part.prtDesc,
      prtType: part.prtType,
      custCode: cust.custCode,
      custDesc: cust.custDesc,
      appNo: `${isInbound ? "IMP" : "EXP"}${year}${String(i + 1).padStart(6, "0")}`,
      invNo: `${isInbound ? "INV-B" : "INV-A"}${String(i + 1).padStart(3, "0")}`,
      qty: ((i % 20) + 1) * 100 + (i % 5) * 50,
      uom: "PCS",
      tranDate,
      etaDate: hasArrival ? `${year}-${month}-${String(Math.min(Number(day) + 10, 28)).padStart(2, "0")}` : "",
      arrivalWh: hasArrival ? wh.code : "",
      arrivalWhChi: hasArrival ? wh.chi : "",
      leaveWh: hasLeave ? wh.code : "",
      leaveWhChi: hasLeave ? wh.chi : "",
      etdDate: hasLeave ? `${year}-${month}-${String(Math.min(Number(day) + 5, 28)).padStart(2, "0")}` : "",
      status,
    };
  });
}
const mockData = genMockData();


export function MaterialProductPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<MaterialProduct>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.prtNo.toLowerCase().includes(q) ||
        d.prtDesc.toLowerCase().includes(q) ||
        d.custDesc.toLowerCase().includes(q) ||
        d.appNo.toLowerCase().includes(q) ||
        d.prtType.toLowerCase().includes(q)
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
    setFormData({ status: "待入庫", tranDate: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  const handleEdit = (item: MaterialProduct) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save material product:", formData);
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
          材料產品列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋料號、品名、類型、客戶..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "280px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增資料
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "prtNo"} dir={sortDir} onClick={() => toggleSort("prtNo")}>料號</SortableTh>
              <SortableTh active={sortField === "prtDesc"} dir={sortDir} onClick={() => toggleSort("prtDesc")}>品名</SortableTh>
              <SortableTh active={sortField === "prtType"} dir={sortDir} onClick={() => toggleSort("prtType")}>類型</SortableTh>
              <SortableTh active={sortField === "custDesc"} dir={sortDir} onClick={() => toggleSort("custDesc")}>客戶</SortableTh>
              <SortableTh active={sortField === "appNo"} dir={sortDir} onClick={() => toggleSort("appNo")}>申請號</SortableTh>
              <SortableTh active={sortField === "invNo"} dir={sortDir} onClick={() => toggleSort("invNo")}>發票號</SortableTh>
              <SortableTh active={sortField === "qty"} dir={sortDir} onClick={() => toggleSort("qty")}>數量</SortableTh>
              <SortableTh active={sortField === "uom"} dir={sortDir} onClick={() => toggleSort("uom")}>單位</SortableTh>
              <SortableTh active={sortField === "tranDate"} dir={sortDir} onClick={() => toggleSort("tranDate")}>交易日期</SortableTh>
              <SortableTh active={sortField === "arrivalWhChi"} dir={sortDir} onClick={() => toggleSort("arrivalWhChi")}>入庫倉</SortableTh>
              <SortableTh active={sortField === "leaveWhChi"} dir={sortDir} onClick={() => toggleSort("leaveWhChi")}>出庫倉</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.prtNo}</td>
                <td>{item.prtDesc}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.prtType === "FG"
                          ? "rgba(99, 102, 241, 0.15)"
                          : item.prtType === "SF"
                          ? "rgba(6, 182, 212, 0.15)"
                          : "rgba(34, 197, 94, 0.15)",
                      color:
                        item.prtType === "FG"
                          ? "var(--accent)"
                          : item.prtType === "SF"
                          ? "var(--info)"
                          : "var(--success)",
                    }}
                  >
                    {item.prtType}
                  </span>
                </td>
                <td>{item.custDesc}</td>
                <td>{item.appNo}</td>
                <td>{item.invNo}</td>
                <td>{item.qty.toLocaleString()}</td>
                <td>{item.uom}</td>
                <td>{item.tranDate}</td>
                <td>{item.arrivalWhChi || "—"}</td>
                <td>{item.leaveWhChi || "—"}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.status === "已入庫" || item.status === "已出貨"
                          ? "rgba(34, 197, 94, 0.15)"
                          : "rgba(245, 158, 11, 0.15)",
                      color:
                        item.status === "已入庫" || item.status === "已出貨"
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
                  colSpan={13}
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
        title={formData.id ? "編輯材料產品" : "新增材料產品"}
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
            <label>類型</label>
            <select
              className="select-input"
              value={formData.prtType || "RM"}
              onChange={(e) => setFormData({ ...formData, prtType: e.target.value })}
            >
              <option value="FG">成品 (FG)</option>
              <option value="SF">半成品 (SF)</option>
              <option value="RM">原料 (RM)</option>
              <option value="MA">物料 (MA)</option>
            </select>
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
            <label>交易日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.tranDate || ""}
              onChange={(e) => setFormData({ ...formData, tranDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>入庫倉庫</label>
            <select
              className="select-input"
              value={formData.arrivalWh || ""}
              onChange={(e) => {
                const wh = e.target.value;
                const whChi = wh === "WH01" ? "保稅倉一" : wh === "WH02" ? "保稅倉二" : wh === "WH03" ? "一般倉" : "";
                setFormData({ ...formData, arrivalWh: wh, arrivalWhChi: whChi });
              }}
            >
              <option value="">—</option>
              <option value="WH01">保稅倉一 (WH01)</option>
              <option value="WH02">保稅倉二 (WH02)</option>
              <option value="WH03">一般倉 (WH03)</option>
            </select>
          </div>
          <div className="form-group">
            <label>出庫倉庫</label>
            <select
              className="select-input"
              value={formData.leaveWh || ""}
              onChange={(e) => {
                const wh = e.target.value;
                const whChi = wh === "WH01" ? "保稅倉一" : wh === "WH02" ? "保稅倉二" : wh === "WH03" ? "一般倉" : "";
                setFormData({ ...formData, leaveWh: wh, leaveWhChi: whChi });
              }}
            >
              <option value="">—</option>
              <option value="WH01">保稅倉一 (WH01)</option>
              <option value="WH02">保稅倉二 (WH02)</option>
              <option value="WH03">一般倉 (WH03)</option>
            </select>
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
              <option value="待出貨">待出貨</option>
              <option value="已出貨">已出貨</option>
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
