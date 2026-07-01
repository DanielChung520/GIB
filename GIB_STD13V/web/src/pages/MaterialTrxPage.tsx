import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface MaterialTrx {
  id: number;
  tranCode: string;
  tranDesc: string;
  appNo: string;
  invNo: string;
  prtNo: string;
  prtDesc: string;
  prtType: string;
  qty: number;
  uom: string;
  tranDate: string;
  rlsDate: string;
  bndFlag: string;
  status: string;
}

function genMockData(): MaterialTrx[] {
  const tranTypes = [
    { tranCode: "IM", tranDesc: "進口" },
    { tranCode: "EX", tranDesc: "出口" },
    { tranCode: "TO", tranDesc: "調撥" },
  ];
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
  ];
  return Array.from({ length: 30 }, (_, i) => {
    const tran = tranTypes[i % tranTypes.length];
    const part = parts[i % parts.length];
    const year = 2025;
    const month = String(((i % 6) + 1)).padStart(2, "0");
    const day = String(((i % 28) + 1)).padStart(2, "0");
    const tranDate = `${year}-${month}-${day}`;
    const isTransfer = tran.tranCode === "TO";
    const isImport = tran.tranCode === "IM";
    const isExport = tran.tranCode === "EX";
    const hasInvoice = !isTransfer;
    const completed = i % 4 === 0;
    const rlsDate = completed
      ? `${year}-${month}-${String(Math.min(Number(day) + 5, 28)).padStart(2, "0")}`
      : "";
    let status: string;
    if (completed) {
      status = isImport ? "已入庫" : isExport ? "已出貨" : "已完成";
    } else {
      status = isImport ? "待入庫" : isExport ? "待出貨" : "待處理";
    }
    return {
      id: i + 1,
      tranCode: tran.tranCode,
      tranDesc: tran.tranDesc,
      appNo: `${tran.tranCode}${year}${String(i + 1).padStart(6, "0")}`,
      invNo: hasInvoice ? `${isImport ? "INV-B" : "INV-A"}${String(i + 1).padStart(3, "0")}` : "",
      prtNo: part.prtNo,
      prtDesc: part.prtDesc,
      prtType: part.prtType,
      qty: ((i % 20) + 1) * 100 + (i % 5) * 50,
      uom: "PCS",
      tranDate,
      rlsDate,
      bndFlag: i % 3 !== 2 ? "Y" : "N",
      status,
    };
  });
}
const mockData = genMockData();


export function MaterialTrxPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<MaterialTrx>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.appNo.toLowerCase().includes(q) ||
        d.invNo.toLowerCase().includes(q) ||
        d.prtNo.toLowerCase().includes(q) ||
        d.prtDesc.toLowerCase().includes(q) ||
        d.tranDesc.includes(q)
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
    setFormData({ tranDate: new Date().toISOString().split("T")[0], bndFlag: "Y", status: "待處理" });
    setModalOpen(true);
  };

  const handleEdit = (item: MaterialTrx) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save material trx:", formData);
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
          材料交易列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋申請號、發票、料號、交易類型..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "280px" }}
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
              <SortableTh active={sortField === "tranDesc"} dir={sortDir} onClick={() => toggleSort("tranDesc")}>交易類型</SortableTh>
              <SortableTh active={sortField === "appNo"} dir={sortDir} onClick={() => toggleSort("appNo")}>申請號</SortableTh>
              <SortableTh active={sortField === "invNo"} dir={sortDir} onClick={() => toggleSort("invNo")}>發票號</SortableTh>
              <SortableTh active={sortField === "tranDate"} dir={sortDir} onClick={() => toggleSort("tranDate")}>交易日期</SortableTh>
              <SortableTh active={sortField === "prtNo"} dir={sortDir} onClick={() => toggleSort("prtNo")}>料號</SortableTh>
              <SortableTh active={sortField === "prtDesc"} dir={sortDir} onClick={() => toggleSort("prtDesc")}>品名</SortableTh>
              <SortableTh active={sortField === "prtType"} dir={sortDir} onClick={() => toggleSort("prtType")}>類型</SortableTh>
              <SortableTh active={sortField === "qty"} dir={sortDir} onClick={() => toggleSort("qty")}>數量</SortableTh>
              <SortableTh active={sortField === "uom"} dir={sortDir} onClick={() => toggleSort("uom")}>單位</SortableTh>
              <SortableTh active={sortField === "rlsDate"} dir={sortDir} onClick={() => toggleSort("rlsDate")}>放行日</SortableTh>
              <SortableTh active={sortField === "bndFlag"} dir={sortDir} onClick={() => toggleSort("bndFlag")}>保稅</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.tranCode === "IM"
                          ? "rgba(245, 158, 11, 0.15)"
                          : item.tranCode === "EX"
                          ? "rgba(99, 102, 241, 0.15)"
                          : "rgba(6, 182, 212, 0.15)",
                      color:
                        item.tranCode === "IM"
                          ? "var(--warning)"
                          : item.tranCode === "EX"
                          ? "var(--accent)"
                          : "var(--info)",
                    }}
                  >
                    {item.tranDesc}
                  </span>
                </td>
                <td>{item.appNo}</td>
                <td>{item.invNo || "—"}</td>
                <td>{item.tranDate}</td>
                <td>{item.prtNo}</td>
                <td>{item.prtDesc}</td>
                <td>{item.prtType}</td>
                <td>{item.qty.toLocaleString()}</td>
                <td>{item.uom}</td>
                <td>{item.rlsDate || "—"}</td>
                <td>{item.bndFlag}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.status === "已入庫" || item.status === "已出貨" || item.status === "已完成"
                          ? "rgba(34, 197, 94, 0.15)"
                          : "rgba(245, 158, 11, 0.15)",
                      color:
                        item.status === "已入庫" || item.status === "已出貨" || item.status === "已完成"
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
        title={formData.id ? "編輯材料交易" : "新增材料交易"}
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
            <label>交易類型</label>
            <select
              className="select-input"
              value={formData.tranCode || "IM"}
              onChange={(e) => {
                const code = e.target.value;
                const desc = code === "IM" ? "進口" : code === "EX" ? "出口" : "調撥";
                setFormData({ ...formData, tranCode: code, tranDesc: desc });
              }}
            >
              <option value="IM">進口 (IM)</option>
              <option value="EX">出口 (EX)</option>
              <option value="TO">調撥 (TO)</option>
            </select>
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
            <label>放行日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.rlsDate || ""}
              onChange={(e) => setFormData({ ...formData, rlsDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>保稅標記</label>
            <select
              className="select-input"
              value={formData.bndFlag || "Y"}
              onChange={(e) => setFormData({ ...formData, bndFlag: e.target.value })}
            >
              <option value="Y">保稅 (Y)</option>
              <option value="N">非保稅 (N)</option>
            </select>
          </div>
          <div className="form-group">
            <label>狀態</label>
            <select
              className="select-input"
              value={formData.status || "待處理"}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="待處理">待處理</option>
              <option value="待入庫">待入庫</option>
              <option value="已入庫">已入庫</option>
              <option value="待出貨">待出貨</option>
              <option value="已出貨">已出貨</option>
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
