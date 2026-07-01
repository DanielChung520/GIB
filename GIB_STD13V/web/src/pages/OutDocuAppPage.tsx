import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface OutDocuApp {
  id: number;
  docuNo: string;
  vendorCode: string;
  vendorName: string;
  vendorAddr: string;
  vendorBookCode: string;
  vendorFactoryCode: string;
  begDate: string;
  endDate: string;
  docuFlag: string;
  status: string;
}

interface OutDocuBom {
  id: number;
  docuNo: string;
  prtNo: string;
  prtDesc: string;
  prtType: string;
  uom: string;
  expQty: number;
  expQtyTotal: number;
}

function genMockApps(count: number): OutDocuApp[] {
  const vendors = [
    { code: "VEN01", name: "鴻海精密", addr: "台北市中正區", book: "BOOK01", factory: "FAC01" },
    { code: "VEN02", name: "台積電", addr: "新竹市東區", book: "BOOK02", factory: "FAC02" },
    { code: "VEN03", name: "日月光", addr: "高雄市楠梓區", book: "BOOK03", factory: "FAC03" },
    { code: "VEN04", name: "聯發科", addr: "台中市西屯區", book: "BOOK04", factory: "FAC04" },
    { code: "VEN05", name: "廣達電腦", addr: "桃園市龜山區", book: "BOOK05", factory: "FAC05" },
    { code: "VEN06", name: "仁寶電腦", addr: "新北市板橋區", book: "BOOK06", factory: "FAC06" },
    { code: "VEN07", name: "友達光電", addr: "新竹縣竹東鎮", book: "BOOK07", factory: "FAC07" },
    { code: "VEN08", name: "群創光電", addr: "苗栗縣竹南鎮", book: "BOOK08", factory: "FAC08" },
    { code: "VEN09", name: "英業達", addr: "桃園市大溪區", book: "BOOK09", factory: "FAC09" },
    { code: "VEN10", name: "緯創資通", addr: "新竹市科學園區", book: "BOOK10", factory: "FAC10" },
  ];
  const statuses = ["已核准", "待核准", "已駁回"];
  const data: OutDocuApp[] = [];
  for (let i = 1; i <= count; i++) {
    const vendorIdx = (i - 1) % vendors.length;
    const v = vendors[vendorIdx];
    const statusIdx = i % 4 === 0 ? 2 : i % 3;
    const year = 2024 + Math.floor((i - 1) / 20);
    const month = ((i - 1) % 12) + 1;
    const day = 1 + (i * 3) % 28;
    const begDate = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const endMonth = (month + 1) % 12 || 12;
    const endYear = month === 12 ? year + 1 : year;
    const endDate = `${endYear}-${String(endMonth).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    data.push({
      id: i,
      docuNo: `DOC${year}${String(i).padStart(4, "0")}`,
      vendorCode: v.code,
      vendorName: v.name,
      vendorAddr: v.addr,
      vendorBookCode: v.book,
      vendorFactoryCode: v.factory,
      begDate,
      endDate,
      docuFlag: i % 5 === 0 ? "Y" : "N",
      status: statuses[statusIdx],
    });
  }
  return data;
}

function genMockBoms(count: number): OutDocuBom[] {
  const parts = [
    { no: "RM001", desc: "玻璃基板", type: "RM" },
    { no: "RM002", desc: "彩色濾光片", type: "RM" },
    { no: "RM003", desc: "偏光片", type: "RM" },
    { no: "PRD001", desc: "LED 燈條", type: "SF" },
    { no: "PRD002", desc: "背光模組", type: "SF" },
    { no: "PRD003", desc: "反射片", type: "SF" },
    { no: "PRD004", desc: "擴散片", type: "SF" },
    { no: "RM004", desc: "光學膠", type: "RM" },
    { no: "RM005", desc: "導光板", type: "RM" },
    { no: "RM006", desc: "IC 驅動晶片", type: "RM" },
    { no: "RM007", desc: "PCB 印刷電路板", type: "RM" },
    { no: "RM008", desc: "連接器", type: "RM" },
  ];
  const uoms = ["PCS", "KG", "M", "SET"];
  const data: OutDocuBom[] = [];
  for (let i = 1; i <= count; i++) {
    const partIdx = (i - 1) % parts.length;
    const p = parts[partIdx];
    const qty = 1000 + (i * 567) % 9000;
    data.push({
      id: i,
      docuNo: `DOC2025${String(i).padStart(4, "0")}`,
      prtNo: p.no,
      prtDesc: p.desc,
      prtType: p.type,
      uom: uoms[i % uoms.length],
      expQty: qty,
      expQtyTotal: qty,
    });
  }
  return data;
}

const mockApps = genMockApps(30);
const mockBoms = genMockBoms(30);


export function OutDocuAppPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<OutDocuApp | null>(null);
  const [formData, setFormData] = useState<Partial<OutDocuApp>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockApps;
    const q = searchQuery.trim().toLowerCase();
    return mockApps.filter(
      (d) =>
        d.docuNo.toLowerCase().includes(q) ||
        d.vendorName.toLowerCase().includes(q) ||
        d.vendorCode.toLowerCase().includes(q) ||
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
    setEditingItem(null);
    setFormData({ status: "待核准", docuFlag: "N", begDate: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  const handleEdit = (item: OutDocuApp) => {
    setEditingItem(item);
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save out docu app:", formData);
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

  const getBomsForDocu = (docuNo: string) => mockBoms.filter((b) => b.docuNo === docuNo);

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
          委外申請列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋文件號、供應商..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "280px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增申請
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "docuNo"} dir={sortDir} onClick={() => toggleSort("docuNo")}>文件號</SortableTh>
              <SortableTh active={sortField === "vendorCode"} dir={sortDir} onClick={() => toggleSort("vendorCode")}>供應商代號</SortableTh>
              <SortableTh active={sortField === "vendorName"} dir={sortDir} onClick={() => toggleSort("vendorName")}>供應商名稱</SortableTh>
              <SortableTh active={sortField === "vendorAddr"} dir={sortDir} onClick={() => toggleSort("vendorAddr")}>供應商地址</SortableTh>
              <SortableTh active={sortField === "begDate"} dir={sortDir} onClick={() => toggleSort("begDate")}>起始日</SortableTh>
              <SortableTh active={sortField === "endDate"} dir={sortDir} onClick={() => toggleSort("endDate")}>結束日</SortableTh>
              <SortableTh active={sortField === "docuFlag"} dir={sortDir} onClick={() => toggleSort("docuFlag")}>文件標記</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.docuNo}</td>
                <td>{item.vendorCode}</td>
                <td>{item.vendorName}</td>
                <td>{item.vendorAddr}</td>
                <td>{item.begDate}</td>
                <td>{item.endDate}</td>
                <td>{item.docuFlag}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.status === "已核准"
                          ? "rgba(34, 197, 94, 0.15)"
                          : "rgba(245, 158, 11, 0.15)",
                      color:
                        item.status === "已核准"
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
        title={editingItem ? "編輯委外申請" : "新增委外申請"}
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
            <label>供應商地址</label>
            <input
              type="text"
              className="text-input"
              value={formData.vendorAddr || ""}
              onChange={(e) => setFormData({ ...formData, vendorAddr: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>帳冊代號</label>
            <input
              type="text"
              className="text-input"
              value={formData.vendorBookCode || ""}
              onChange={(e) => setFormData({ ...formData, vendorBookCode: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>工廠代號</label>
            <input
              type="text"
              className="text-input"
              value={formData.vendorFactoryCode || ""}
              onChange={(e) => setFormData({ ...formData, vendorFactoryCode: e.target.value })}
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
            <label>文件標記</label>
            <select
              className="select-input"
              value={formData.docuFlag || "N"}
              onChange={(e) => setFormData({ ...formData, docuFlag: e.target.value })}
            >
              <option value="N">新單 (N)</option>
              <option value="Y">展延 (Y)</option>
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
            </select>
          </div>
        </div>

        {editingItem && (
          <>
            <h3
              style={{
                fontSize: "16px",
                fontWeight: 600,
                marginTop: "var(--space-5)",
                marginBottom: "var(--space-3)",
                color: "var(--text-primary)",
              }}
            >
              BOM 明細 — {editingItem.docuNo}
            </h3>
            <div
              style={{
                background: "var(--bg-primary)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-md)",
                overflow: "hidden",
              }}
            >
              <table className="data-table" style={{ fontSize: "13px" }}>
                <thead>
                  <tr>
                    <th>料號</th>
                    <th>品名</th>
                    <th>類型</th>
                    <th>單位</th>
                    <th>預計數量</th>
                    <th>總計數量</th>
                  </tr>
                </thead>
                <tbody>
                  {getBomsForDocu(editingItem.docuNo).map((b) => (
                    <tr key={b.id}>
                      <td>{b.prtNo}</td>
                      <td>{b.prtDesc}</td>
                      <td>{b.prtType}</td>
                      <td>{b.uom}</td>
                      <td>{b.expQty.toLocaleString()}</td>
                      <td>{b.expQtyTotal.toLocaleString()}</td>
                    </tr>
                  ))}
                  {getBomsForDocu(editingItem.docuNo).length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        style={{
                          textAlign: "center",
                          color: "var(--text-muted)",
                          padding: "var(--space-4)",
                        }}
                      >
                        無 BOM 明細
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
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
