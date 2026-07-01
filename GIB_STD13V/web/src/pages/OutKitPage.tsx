import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface OutKit {
  id: number;
  woNo: string;
  docuNo: string;
  extDocuNo: string;
  fgPrtNo: string;
  fgPrtDesc: string;
  vendorCode: string;
  vendorName: string;
  qty: number;
  planQty: number;
  apprQty: number;
  qohQty: number;
  begDate: string;
  endDate: string;
  extEndDate: string;
  woDate: string;
  status: string;
}

function genMockData(count: number): OutKit[] {
  const vendors = [
    { code: "VEN01", name: "鴻海精密" },
    { code: "VEN02", name: "台積電" },
    { code: "VEN03", name: "日月光" },
    { code: "VEN04", name: "聯發科" },
    { code: "VEN05", name: "廣達電腦" },
    { code: "VEN06", name: "仁寶電腦" },
    { code: "VEN07", name: "友達光電" },
    { code: "VEN08", name: "群創光電" },
    { code: "VEN09", name: "華新麗華" },
    { code: "VEN10", name: "欣興電子" },
  ];
  const products = [
    { no: "PRD001", desc: "液晶面板 15.6吋" },
    { no: "PRD002", desc: "背光模組 15.6吋" },
    { no: "PRD003", desc: "LED 燈條" },
    { no: "PRD004", desc: "偏光片" },
    { no: "PRD005", desc: "反射片" },
    { no: "PRD006", desc: "擴散片" },
    { no: "PRD007", desc: "導光板" },
    { no: "PRD008", desc: "光學膠" },
    { no: "PRD009", desc: "玻璃基板" },
    { no: "PRD010", desc: "彩色濾光片" },
    { no: "PRD011", desc: "IC 驅動晶片" },
    { no: "PRD012", desc: "PCB 印刷電路板" },
  ];
  const statuses = ["待開始", "進行中", "已完成"];
  const data: OutKit[] = [];
  for (let i = 1; i <= count; i++) {
    const vendorIdx = (i - 1) % vendors.length;
    const productIdx = (i - 1) % products.length;
    const statusIdx = i % 3;
    const qty = 1000 + i * 317;
    const planQty = qty + (i % 3) * 100;
    const apprQty = planQty - (i % 2) * 50;
    const qohQty = statusIdx === 1 ? Math.floor(qty * 0.3) : statusIdx === 2 ? 0 : 0;
    const baseMonth = ((i - 1) % 12) + 1;
    const baseYear = 2025;
    const woDate = `${baseYear}-${String(baseMonth).padStart(2, "0")}-${String(5 + (i % 15)).padStart(2, "0")}`;
    const begDate = `${baseYear}-${String(baseMonth).padStart(2, "0")}-${String(10 + (i % 10)).padStart(2, "0")}`;
    const endDate = `${baseYear}-${String((baseMonth + 1) % 12 || 12).padStart(2, "0")}-${String(10 + (i % 10)).padStart(2, "0")}`;
    const extEndDate = i % 5 === 0 ? `${baseYear}-${String((baseMonth + 2) % 12 || 12).padStart(2, "0")}-${String(10 + (i % 10)).padStart(2, "0")}` : "";
    data.push({
      id: i,
      woNo: `WO${baseYear}${String(i).padStart(4, "0")}`,
      docuNo: `DOC${baseYear}${String(i).padStart(4, "0")}`,
      extDocuNo: i % 5 === 0 ? `EXT${baseYear}${String(i).padStart(4, "0")}` : "",
      fgPrtNo: products[productIdx].no,
      fgPrtDesc: products[productIdx].desc,
      vendorCode: vendors[vendorIdx].code,
      vendorName: vendors[vendorIdx].name,
      qty,
      planQty,
      apprQty,
      qohQty,
      begDate,
      endDate,
      extEndDate,
      woDate,
      status: statuses[statusIdx],
    });
  }
  return data;
}
const mockData = genMockData(30);


export function OutKitPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<OutKit>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.woNo.toLowerCase().includes(q) ||
        d.docuNo.toLowerCase().includes(q) ||
        d.fgPrtNo.toLowerCase().includes(q) ||
        d.fgPrtDesc.toLowerCase().includes(q) ||
        d.vendorName.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "woNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "待開始", woDate: new Date().toISOString().split("T")[0], begDate: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  const handleEdit = (item: OutKit) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save out kit:", formData);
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
          工單列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋工單號、文件號、料號、供應商..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "300px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增工單
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "woNo"} dir={sortDir} onClick={() => toggleSort("woNo")}>工單號</SortableTh>
              <SortableTh active={sortField === "docuNo"} dir={sortDir} onClick={() => toggleSort("docuNo")}>文件號</SortableTh>
              <SortableTh active={sortField === "fgPrtNo"} dir={sortDir} onClick={() => toggleSort("fgPrtNo")}>成品料號</SortableTh>
              <SortableTh active={sortField === "fgPrtDesc"} dir={sortDir} onClick={() => toggleSort("fgPrtDesc")}>成品品名</SortableTh>
              <SortableTh active={sortField === "vendorName"} dir={sortDir} onClick={() => toggleSort("vendorName")}>供應商</SortableTh>
              <SortableTh active={sortField === "qty"} dir={sortDir} onClick={() => toggleSort("qty")}>數量</SortableTh>
              <SortableTh active={sortField === "planQty"} dir={sortDir} onClick={() => toggleSort("planQty")}>計劃數</SortableTh>
              <SortableTh active={sortField === "apprQty"} dir={sortDir} onClick={() => toggleSort("apprQty")}>核准數</SortableTh>
              <SortableTh active={sortField === "qohQty"} dir={sortDir} onClick={() => toggleSort("qohQty")}>在途數</SortableTh>
              <SortableTh active={sortField === "begDate"} dir={sortDir} onClick={() => toggleSort("begDate")}>起始日</SortableTh>
              <SortableTh active={sortField === "endDate"} dir={sortDir} onClick={() => toggleSort("endDate")}>結束日</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.woNo}</td>
                <td>{item.docuNo}</td>
                <td>{item.fgPrtNo}</td>
                <td>{item.fgPrtDesc}</td>
                <td>{item.vendorName}</td>
                <td>{item.qty.toLocaleString()}</td>
                <td>{item.planQty.toLocaleString()}</td>
                <td>{item.apprQty.toLocaleString()}</td>
                <td>{item.qohQty.toLocaleString()}</td>
                <td>{item.begDate}</td>
                <td>{item.endDate}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.status === "已完成"
                          ? "rgba(34, 197, 94, 0.15)"
                          : item.status === "進行中"
                          ? "rgba(99, 102, 241, 0.15)"
                          : "rgba(245, 158, 11, 0.15)",
                      color:
                        item.status === "已完成"
                          ? "var(--success)"
                          : item.status === "進行中"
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
        title={formData.id ? "編輯工單" : "新增工單"}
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
            <label>工單號</label>
            <input
              type="text"
              className="text-input"
              value={formData.woNo || ""}
              onChange={(e) => setFormData({ ...formData, woNo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>文件號</label>
            <input
              type="text"
              className="text-input"
              value={formData.docuNo || ""}
              onChange={(e) => setFormData({ ...formData, docuNo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>展延文件號</label>
            <input
              type="text"
              className="text-input"
              value={formData.extDocuNo || ""}
              onChange={(e) => setFormData({ ...formData, extDocuNo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>成品料號</label>
            <input
              type="text"
              className="text-input"
              value={formData.fgPrtNo || ""}
              onChange={(e) => setFormData({ ...formData, fgPrtNo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>成品品名</label>
            <input
              type="text"
              className="text-input"
              value={formData.fgPrtDesc || ""}
              onChange={(e) => setFormData({ ...formData, fgPrtDesc: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>供應商代號</label>
            <input
              type="text"
              className="text-input"
              value={formData.vendorCode || ""}
              onChange={(e) => setFormData({ ...formData, vendorCode: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>供應商名稱</label>
            <input
              type="text"
              className="text-input"
              value={formData.vendorName || ""}
              onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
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
            <label>計劃數量</label>
            <input
              type="number"
              className="text-input"
              value={formData.planQty || ""}
              onChange={(e) => setFormData({ ...formData, planQty: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>核准數量</label>
            <input
              type="number"
              className="text-input"
              value={formData.apprQty || ""}
              onChange={(e) => setFormData({ ...formData, apprQty: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>在途數量</label>
            <input
              type="number"
              className="text-input"
              value={formData.qohQty || ""}
              onChange={(e) => setFormData({ ...formData, qohQty: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>工單日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.woDate || ""}
              onChange={(e) => setFormData({ ...formData, woDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>起始日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.begDate || ""}
              onChange={(e) => setFormData({ ...formData, begDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>結束日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.endDate || ""}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>展延日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.extEndDate || ""}
              onChange={(e) => setFormData({ ...formData, extEndDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>狀態</label>
            <select
              className="select-input"
              value={formData.status || "待開始"}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="待開始">待開始</option>
              <option value="進行中">進行中</option>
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
