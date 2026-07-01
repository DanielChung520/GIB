import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface OutDocu {
  id: number;
  docuNo: string;
  fgPrtNo: string;
  fgPrtDesc: string;
  vendorCode: string;
  vendorName: string;
  begDate: string;
  endDate: string;
  extEndDate: string;
  apprQty: number;
  inQty: number;
  outQty: number;
  qohQty: number;
  status: string;
}

function genMockData(): OutDocu[] {
  const vendors = [
    { code: "VEN01", name: "鴻海精密" },
    { code: "VEN02", name: "台積電" },
    { code: "VEN03", name: "日月光" },
    { code: "VEN04", name: "聯發科" },
    { code: "VEN05", name: "廣達電腦" },
    { code: "VEN06", name: "仁寶電子" },
    { code: "VEN07", name: "英業達" },
    { code: "VEN08", name: "緯創資通" },
    { code: "VEN09", name: "華碩電腦" },
    { code: "VEN10", name: "宏碁集團" },
  ];
  const products = [
    { no: "PRD001", desc: "液晶面板 15.6吋" },
    { no: "PRD002", desc: "背光模組 15.6吋" },
    { no: "PRD003", desc: "LED 燈條" },
    { no: "PRD004", desc: "偏光片" },
    { no: "PRD005", desc: "反射片" },
    { no: "PRD006", desc: "保護貼" },
    { no: "PRD007", desc: "觸控面板" },
    { no: "PRD008", desc: "連接器" },
    { no: "PRD009", desc: "PCB 電路板" },
    { no: "PRD010", desc: "揚聲器模組" },
  ];
  const statuses = ["待開始", "進行中", "已完成"] as const;
  const rng = (seed: number) => { let s = seed; return () => { s = (s * 16807 + 0) % 2147483647; return (s - 1) / 2147483646; }; };
  const rand = rng(42);

  return Array.from({ length: 30 }, (_, i) => {
    const vendor = vendors[Math.floor(rand() * vendors.length)];
    const product = products[Math.floor(rand() * products.length)];
    const status = statuses[Math.floor(rand() * statuses.length)];
    const baseMonth = 1 + Math.floor(rand() * 11);
    const begDay = 1 + Math.floor(rand() * 27);
    const begDate = `2025-${String(baseMonth).padStart(2, "0")}-${String(begDay).padStart(2, "0")}`;
    const endMonth = baseMonth + 1 + Math.floor(rand() * 2);
    const endDate = `2025-${String(Math.min(endMonth, 12)).padStart(2, "0")}-${String(begDay).padStart(2, "0")}`;
    const hasExt = rand() > 0.7;
    const extMonth = Math.min(endMonth + 1, 12);
    const extEndDate = hasExt ? `2025-${String(extMonth).padStart(2, "0")}-${String(begDay).padStart(2, "0")}` : "";
    const apprQty = Math.floor(rand() * 9000) + 1000;
    let inQty = 0, outQty = 0;
    if (status === "已完成") { inQty = apprQty; outQty = apprQty; }
    else if (status === "進行中") { inQty = Math.floor(rand() * apprQty); outQty = Math.floor(rand() * inQty); }
    const qohQty = apprQty - outQty;
    const seq = String(i + 1).padStart(3, "0");
    const docYear = 2023 + Math.floor(i / 10);
    return {
      id: i + 1,
      docuNo: `DOC${docYear}${String(baseMonth).padStart(2, "0")}${seq}`,
      fgPrtNo: product.no,
      fgPrtDesc: product.desc,
      vendorCode: vendor.code,
      vendorName: vendor.name,
      begDate,
      endDate,
      extEndDate,
      apprQty,
      inQty,
      outQty,
      qohQty,
      status,
    };
  });
}

const mockData = genMockData();

export function OutDocuPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<OutDocu>>({});

  const pageSize = useAutoPageSize({ layout: "single" });

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.docuNo.toLowerCase().includes(q) ||
        d.fgPrtNo.toLowerCase().includes(q) ||
        d.fgPrtDesc.toLowerCase().includes(q) ||
        d.vendorName.toLowerCase().includes(q) ||
        d.status.includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "docuNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "待開始", begDate: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  const handleEdit = (item: OutDocu) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save out docu:", formData);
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
          委外文件列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋文件號、料號、供應商..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "280px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增文件
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "docuNo"} dir={sortDir} onClick={() => toggleSort("docuNo")}>文件號</SortableTh>
              <SortableTh active={sortField === "fgPrtNo"} dir={sortDir} onClick={() => toggleSort("fgPrtNo")}>成品料號</SortableTh>
              <SortableTh active={sortField === "fgPrtDesc"} dir={sortDir} onClick={() => toggleSort("fgPrtDesc")}>成品品名</SortableTh>
              <SortableTh active={sortField === "vendorName"} dir={sortDir} onClick={() => toggleSort("vendorName")}>供應商</SortableTh>
              <SortableTh active={sortField === "begDate"} dir={sortDir} onClick={() => toggleSort("begDate")}>起始日</SortableTh>
              <SortableTh active={sortField === "endDate"} dir={sortDir} onClick={() => toggleSort("endDate")}>結束日</SortableTh>
              <SortableTh active={sortField === "apprQty"} dir={sortDir} onClick={() => toggleSort("apprQty")}>核准數</SortableTh>
              <SortableTh active={sortField === "inQty"} dir={sortDir} onClick={() => toggleSort("inQty")}>入庫數</SortableTh>
              <SortableTh active={sortField === "outQty"} dir={sortDir} onClick={() => toggleSort("outQty")}>出庫數</SortableTh>
              <SortableTh active={sortField === "qohQty"} dir={sortDir} onClick={() => toggleSort("qohQty")}>在途數</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.docuNo}</td>
                <td>{item.fgPrtNo}</td>
                <td>{item.fgPrtDesc}</td>
                <td>{item.vendorName}</td>
                <td>{item.begDate}</td>
                <td>{item.endDate}</td>
                <td>{item.apprQty.toLocaleString()}</td>
                <td>{item.inQty.toLocaleString()}</td>
                <td>{item.outQty.toLocaleString()}</td>
                <td>{item.qohQty.toLocaleString()}</td>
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
        title={formData.id ? "編輯委外文件" : "新增委外文件"}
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
            <label>文件號</label>
            <input
              type="text"
              className="text-input"
              value={formData.docuNo || ""}
              onChange={(e) => setFormData({ ...formData, docuNo: e.target.value })}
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
            <label>核准數量</label>
            <input
              type="number"
              className="text-input"
              value={formData.apprQty || ""}
              onChange={(e) => setFormData({ ...formData, apprQty: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>入庫數量</label>
            <input
              type="number"
              className="text-input"
              value={formData.inQty || ""}
              onChange={(e) => setFormData({ ...formData, inQty: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>出庫數量</label>
            <input
              type="number"
              className="text-input"
              value={formData.outQty || ""}
              onChange={(e) => setFormData({ ...formData, outQty: Number(e.target.value) })}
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
