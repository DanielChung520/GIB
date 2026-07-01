import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";



interface Approval {
  id: number;
  slipNo: string;
  tranDate: string;
  applicant: string;
  dept: string;
  prtNo: string;
  prtCdesc: string;
  tranQty: number;
  tranDesc: string;
  status: string;
  approver: string;
  approvalDate: string;
  remark: string;
}

function genMockData(count: number): Approval[] {
  const statuses = ["待核准", "已核准", "已退回"];
  const depts = ["業務部", "採購部", "研發部", "生產部", "倉管部"];
  const applicants = ["王小明", "李小華", "張大山", "陳小姐", "林主任", "黃課長"];
  const approvers = ["林經理", "王總監", "張處長", ""];
  const products = [
    { no: "PRD001", desc: "液晶面板 15.6吋" },
    { no: "PRD002", desc: "背光模組 15.6吋" },
    { no: "PRD003", desc: "LED 燈條" },
    { no: "PRD004", desc: "導光板" },
    { no: "PRD005", desc: "反射片" },
    { no: "PRD006", desc: "光學膜片" },
    { no: "PRD007", desc: "遮光膠帶" },
    { no: "PRD008", desc: "泡棉墊片" },
  ];
  const tranDescs = ["銷貨", "採購", "退貨", "領料", "補貨", "借出", "歸還"];
  const remarks = ["緊急採購", "品質異常退貨", "庫存不足", "正常作業", "客戶要求", "", "急單", "樣品"];
  const data: Approval[] = [];
  for (let i = 1; i <= count; i++) {
    const month = String(((i * 7) % 12) + 1).padStart(2, "0");
    const day = String(((i * 13) % 28) + 1).padStart(2, "0");
    const prodIdx = (i - 1) % products.length;
    const statusIdx = i % 3;
    const isApproved = statusIdx === 1;
    const isRejected = statusIdx === 2;
    data.push({
      id: i,
      slipNo: `SL2025${month}${String(i).padStart(3, "0")}`,
      tranDate: `2025-${month}-${day}`,
      applicant: applicants[(i * 2) % applicants.length],
      dept: depts[(i * 3) % depts.length],
      prtNo: products[prodIdx].no,
      prtCdesc: products[prodIdx].desc,
      tranQty: ((i * 137) % 5000) + 100,
      tranDesc: tranDescs[(i * 2) % tranDescs.length],
      status: statuses[statusIdx],
      approver: isApproved ? approvers[(i * 2) % (approvers.length - 1)] : isRejected ? approvers[(i * 3) % (approvers.length - 1)] : "",
      approvalDate: isApproved || isRejected ? `2025-${month}-${String(parseInt(day) + 1).padStart(2, "0")}` : "",
      remark: remarks[(i * 2) % remarks.length],
    });
  }
  return data;
}
const mockData = genMockData(30);


export function ApuPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Approval>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.slipNo.toLowerCase().includes(q) ||
        d.prtNo.toLowerCase().includes(q) ||
        d.prtCdesc.toLowerCase().includes(q) ||
        d.applicant.includes(q) ||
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

  const handleEdit = (item: Approval) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleApprove = (item: Approval) => {
    console.log("Approve:", item.slipNo);
    // In real app: update status via API
  };

  const handleReject = (item: Approval) => {
    console.log("Reject:", item.slipNo);
    // In real app: update status via API
  };

  const handleSave = () => {
    console.log("Save approval:", formData);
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
          待核准交易列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋傳票號、料號、申請人..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "260px" }}
          />
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "slipNo"} dir={sortDir} onClick={() => toggleSort("slipNo")}>傳票號</SortableTh>
              <SortableTh active={sortField === "tranDate"} dir={sortDir} onClick={() => toggleSort("tranDate")}>日期</SortableTh>
              <SortableTh active={sortField === "applicant"} dir={sortDir} onClick={() => toggleSort("applicant")}>申請人</SortableTh>
              <SortableTh active={sortField === "dept"} dir={sortDir} onClick={() => toggleSort("dept")}>部門</SortableTh>
              <SortableTh active={sortField === "prtNo"} dir={sortDir} onClick={() => toggleSort("prtNo")}>料號</SortableTh>
              <SortableTh active={sortField === "prtCdesc"} dir={sortDir} onClick={() => toggleSort("prtCdesc")}>品名</SortableTh>
              <SortableTh active={sortField === "tranQty"} dir={sortDir} onClick={() => toggleSort("tranQty")}>數量</SortableTh>
              <SortableTh active={sortField === "tranDesc"} dir={sortDir} onClick={() => toggleSort("tranDesc")}>交易類型</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <SortableTh active={sortField === "approver"} dir={sortDir} onClick={() => toggleSort("approver")}>核准人</SortableTh>
              <th style={{ width: "180px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.slipNo}</td>
                <td>{item.tranDate}</td>
                <td>{item.applicant}</td>
                <td>{item.dept}</td>
                <td>{item.prtNo}</td>
                <td>{item.prtCdesc}</td>
                <td>{item.tranQty.toLocaleString()}</td>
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
                        item.status === "已核准"
                          ? "rgba(34, 197, 94, 0.15)"
                          : item.status === "已退回"
                          ? "rgba(239, 68, 68, 0.15)"
                          : "rgba(245, 158, 11, 0.15)",
                      color:
                        item.status === "已核准"
                          ? "var(--success)"
                          : item.status === "已退回"
                          ? "var(--error)"
                          : "var(--warning)",
                    }}
                  >
                    {item.status}
                  </span>
                </td>
                <td>{item.approver || "—"}</td>
                <td>
                  <div style={{ display: "flex", gap: "var(--space-1)" }}>
                    {item.status === "待核准" && (
                      <>
                        <button className="btn-small" onClick={() => handleApprove(item)}>
                          核准
                        </button>
                        <button className="btn-small btn-danger" onClick={() => handleReject(item)}>
                          退回
                        </button>
                      </>
                    )}
                    <button className="btn-small" onClick={() => handleEdit(item)}>
                      查看
                    </button>
                  </div>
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
        title="查看/編輯核准單"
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
              readOnly
            />
          </div>
          <div className="form-group">
            <label>交易日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.tranDate || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>申請人</label>
            <input
              type="text"
              className="text-input"
              value={formData.applicant || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>部門</label>
            <input
              type="text"
              className="text-input"
              value={formData.dept || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>料號</label>
            <input
              type="text"
              className="text-input"
              value={formData.prtNo || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>品名</label>
            <input
              type="text"
              className="text-input"
              value={formData.prtCdesc || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>數量</label>
            <input
              type="number"
              className="text-input"
              value={formData.tranQty || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>交易類型</label>
            <input
              type="text"
              className="text-input"
              value={formData.tranDesc || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>狀態</label>
            <select
              className="select-input"
              value={formData.status || ""}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="待核准">待核准</option>
              <option value="已核准">已核准</option>
              <option value="已退回">已退回</option>
            </select>
          </div>
          <div className="form-group">
            <label>核准人</label>
            <input
              type="text"
              className="text-input"
              value={formData.approver || ""}
              onChange={(e) => setFormData({ ...formData, approver: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ gridColumn: "span 2" }}>
            <label>備註</label>
            <textarea
              className="text-input"
              rows={3}
              value={formData.remark || ""}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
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
