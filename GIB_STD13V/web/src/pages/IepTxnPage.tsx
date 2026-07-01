import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

interface IepTxn {
  id: number;
  appNo: string;
  appNoImp: string;
  invNo: string;
  invNoImp: string;
  prtNo: string;
  prtDesc: string;
  qty: number;
  qtyImp: number;
  tranCode: string;
  tranDesc: string;
  tranDate: string;
  rlsDateImp: string;
  bndFlag: string;
  fgCloseFlag: string;
  check: string;
}

const prtList = [
  { no: "RM001", desc: "玻璃基板" },
  { no: "RM002", desc: "彩色濾光片" },
  { no: "RM003", desc: "偏光板" },
  { no: "RM004", desc: "LED 晶片" },
  { no: "RM005", desc: "IC 驅動晶片" },
  { no: "PRD001", desc: "液晶面板 15.6吋" },
  { no: "PRD002", desc: "背光模組 15.6吋" },
  { no: "PRD003", desc: "觸控面板 10.1吋" },
];

function genMockData(count: number): IepTxn[] {
  const data: IepTxn[] = [];
  for (let i = 1; i <= count; i++) {
    const isImport = i % 3 !== 0;
    const prt = prtList[i % prtList.length];
    const month = String(((i - 1) % 12) + 1).padStart(2, "0");
    const day = String(((i * 7) % 28) + 1).padStart(2, "0");
    data.push({
      id: i,
      appNo: isImport ? `IMP2025${month}${String(i).padStart(3, "0")}` : `EXP2025${month}${String(i).padStart(3, "0")}`,
      appNoImp: `${isImport ? "IMP" : "EXP"}2025${month}${String(i).padStart(3, "0")}-A`,
      invNo: isImport ? `INV-B${String(i).padStart(3, "0")}` : `INV-A${String(i).padStart(3, "0")}`,
      invNoImp: `${isImport ? "INV-B" : "INV-A"}${String(i).padStart(3, "0")}-A`,
      prtNo: prt.no,
      prtDesc: prt.desc,
      qty: (i * 1000) + 500,
      qtyImp: i % 5 === 0 ? 0 : (i * 1000) + 500,
      tranCode: isImport ? "IM" : "EX",
      tranDesc: isImport ? "進口" : "出口",
      tranDate: `2025-${month}-${day}`,
      rlsDateImp: i % 5 === 0 ? "" : `2025-${month}-${String(Number(day) + 5).padStart(2, "0")}`,
      bndFlag: i % 7 === 0 ? "N" : "Y",
      fgCloseFlag: i % 4 === 0 ? "Y" : "N",
      check: i % 3 === 0 ? "X" : "V",
    });
  }
  return data;
}

const mockData = genMockData(35);

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);
const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
);

export function IepTxnPage() {
  const pageSize = useAutoPageSize({ layout: "single" });
  const [data, setData] = useState<IepTxn[]>(mockData);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<IepTxn>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return data;
    const q = searchQuery.trim().toLowerCase();
    return data.filter(
      (d) =>
        d.appNo.toLowerCase().includes(q) ||
        d.invNo.toLowerCase().includes(q) ||
        d.prtNo.toLowerCase().includes(q) ||
        d.prtDesc.toLowerCase().includes(q) ||
        d.tranDesc.includes(q)
    );
  }, [searchQuery, data]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "appNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage, pageSize]);

  const handleAdd = () => {
    setFormData({ tranDate: new Date().toISOString().split("T")[0], bndFlag: "Y", fgCloseFlag: "N", check: "X" });
    setModalOpen(true);
  };

  const handleEdit = (item: IepTxn) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleDelete = (item: IepTxn) => {
    if (!confirm(`確定刪除交易 ${item.appNo}？`)) return;
    setData((prev) => prev.filter((d) => d.id !== item.id));
  };

  const handleSave = () => {
    console.log("Save iep txn:", formData);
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
          進出口交易列表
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
              <SortableTh active={sortField === "appNo"} dir={sortDir} onClick={() => toggleSort("appNo")}>申請號</SortableTh>
              <SortableTh active={sortField === "appNoImp"} dir={sortDir} onClick={() => toggleSort("appNoImp")}>進口申請號</SortableTh>
              <SortableTh active={sortField === "invNo"} dir={sortDir} onClick={() => toggleSort("invNo")}>發票號</SortableTh>
              <SortableTh active={sortField === "tranDate"} dir={sortDir} onClick={() => toggleSort("tranDate")}>交易日期</SortableTh>
              <SortableTh active={sortField === "prtNo"} dir={sortDir} onClick={() => toggleSort("prtNo")}>料號</SortableTh>
              <SortableTh active={sortField === "prtDesc"} dir={sortDir} onClick={() => toggleSort("prtDesc")}>品名</SortableTh>
              <SortableTh active={sortField === "qty"} dir={sortDir} onClick={() => toggleSort("qty")}>數量</SortableTh>
              <SortableTh active={sortField === "qtyImp"} dir={sortDir} onClick={() => toggleSort("qtyImp")}>進口數量</SortableTh>
              <SortableTh active={sortField === "tranDesc"} dir={sortDir} onClick={() => toggleSort("tranDesc")}>交易類型</SortableTh>
              <SortableTh active={sortField === "rlsDateImp"} dir={sortDir} onClick={() => toggleSort("rlsDateImp")}>放行日</SortableTh>
              <SortableTh active={sortField === "bndFlag"} dir={sortDir} onClick={() => toggleSort("bndFlag")}>保稅</SortableTh>
              <SortableTh active={sortField === "check"} dir={sortDir} onClick={() => toggleSort("check")}>核對</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.appNo}</td>
                <td>{item.appNoImp}</td>
                <td>{item.invNo}</td>
                <td>{item.tranDate}</td>
                <td>{item.prtNo}</td>
                <td>{item.prtDesc}</td>
                <td>{item.qty.toLocaleString()}</td>
                <td>{item.qtyImp.toLocaleString()}</td>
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
                          : "rgba(99, 102, 241, 0.15)",
                      color:
                        item.tranCode === "IM"
                          ? "var(--warning)"
                          : "var(--accent)",
                    }}
                  >
                    {item.tranDesc}
                  </span>
                </td>
                <td>{item.rlsDateImp || "—"}</td>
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
                        item.check === "V"
                          ? "rgba(34, 197, 94, 0.15)"
                          : "rgba(239, 68, 68, 0.15)",
                      color:
                        item.check === "V"
                          ? "var(--success)"
                          : "var(--danger)",
                    }}
                  >
                    {item.check === "V" ? "已核對" : "未核對"}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "var(--space-1)" }}>
                    <button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button>
                    <button className="btn-small danger" title="刪除" onClick={() => handleDelete(item)}><TrashIcon /></button>
                  </div>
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
        title={formData.id ? "編輯交易" : "新增交易"}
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
            <label>進口申請號</label>
            <input
              type="text"
              className="text-input"
              value={formData.appNoImp || ""}
              onChange={(e) => setFormData({ ...formData, appNoImp: e.target.value })}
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
            <label>進口發票號</label>
            <input
              type="text"
              className="text-input"
              value={formData.invNoImp || ""}
              onChange={(e) => setFormData({ ...formData, invNoImp: e.target.value })}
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
              value={formData.rlsDateImp || ""}
              onChange={(e) => setFormData({ ...formData, rlsDateImp: e.target.value })}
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
            <label>進口數量</label>
            <input
              type="number"
              className="text-input"
              value={formData.qtyImp || ""}
              onChange={(e) => setFormData({ ...formData, qtyImp: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>交易類型</label>
            <select
              className="select-input"
              value={formData.tranCode || "IM"}
              onChange={(e) => {
                const code = e.target.value;
                const desc = code === "IM" ? "進口" : "出口";
                setFormData({ ...formData, tranCode: code, tranDesc: desc });
              }}
            >
              <option value="IM">進口 (IM)</option>
              <option value="EX">出口 (EX)</option>
            </select>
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
            <label>成品結案</label>
            <select
              className="select-input"
              value={formData.fgCloseFlag || "N"}
              onChange={(e) => setFormData({ ...formData, fgCloseFlag: e.target.value })}
            >
              <option value="N">未結案 (N)</option>
              <option value="Y">已結案 (Y)</option>
            </select>
          </div>
          <div className="form-group">
            <label>核對狀態</label>
            <select
              className="select-input"
              value={formData.check || "X"}
              onChange={(e) => setFormData({ ...formData, check: e.target.value })}
            >
              <option value="X">未核對 (X)</option>
              <option value="V">已核對 (V)</option>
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
