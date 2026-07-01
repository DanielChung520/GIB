import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";


interface ReleaseApproval {
  id: number;
  rlsNo: string;
  applicant: string;
  appType: string;
  deptCode: string;
  deptDesc: string;
  custCode: string;
  custDesc: string;
  rlsType: string;
  rlsReason: string;
  rlsAddr: string;
  referenceNo: string;
  numSum: number;
  bndFlag: string;
  delayFlag: string;
  status: string;
  approver: string;
  approvalDate: string;
}

function genMockData(count: number): ReleaseApproval[] {
  const applicants = ["王小明", "李小華", "張大山", "陳美玲", "林志偉"];
  const depts = [
    { code: "MFG01", desc: "製造一部" },
    { code: "MFG02", desc: "製造二部" },
    { code: "MFG03", desc: "製造三部" },
    { code: "QA01", desc: "品質部" },
    { code: "ENG01", desc: "工程部" },
  ];
  const customers = [
    { code: "CUST01", desc: "瑞儀光電" },
    { code: "CUST02", desc: "華茂光學" },
    { code: "CUST03", desc: "台揚科技" },
    { code: "CUST04", desc: "默克光電" },
    { code: "CUST05", desc: "亞化股份" },
    { code: "CUST06", desc: "友達光電" },
    { code: "CUST07", desc: "群創光電" },
    { code: "CUST08", desc: "晶電半導體" },
  ];
  const rlsTypes = ["SI", "RI", "SC"];
  const reasons = ["客戶急單", "庫存調整", "品質異常", "樣品需求", "正式訂單", ""];
  const cities = ["台北市", "新北市", "桃園市", "台中市", "台南市", "高雄市", "新竹市"];
  const districts = ["中正區", "西屯區", "龜山區", "三重區", "東區", "南港區", "楠梓區"];
  const approvers = ["林經理", "王副總", "陳經理", "黃協理", ""];
  const statuses = ["待核准", "已核准", "已退回"];
  const data: ReleaseApproval[] = [];
  for (let i = 1; i <= count; i++) {
    const dept = depts[i % depts.length];
    const cust = customers[i % customers.length];
    const status = statuses[i % statuses.length];
    const month = String((i % 6) + 1).padStart(2, "0");
    const day = String((i % 28) + 1).padStart(2, "0");
    const hasApprover = status !== "待核准";
    data.push({
      id: i,
      rlsNo: `RLS2025${month}${String(i).padStart(3, "0")}`,
      applicant: applicants[i % applicants.length],
      appType: i % 3 === 0 ? "R" : "A",
      deptCode: dept.code,
      deptDesc: dept.desc,
      custCode: cust.code,
      custDesc: cust.desc,
      rlsType: rlsTypes[i % rlsTypes.length],
      rlsReason: reasons[i % reasons.length],
      rlsAddr: `${cities[i % cities.length]}${districts[i % districts.length]}`,
      referenceNo: `REF${String((i % 20) + 1).padStart(3, "0")}`,
      numSum: (i % 10) + 1,
      bndFlag: i % 4 === 0 ? "N" : "Y",
      delayFlag: i % 5 === 0 ? "Y" : "N",
      status,
      approver: approvers[i % approvers.length],
      approvalDate: hasApprover ? `2025-${month}-${day}` : "",
    });
  }
  return data;
}
const mockData = genMockData(30);


export function ReleaseApprovalPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<ReleaseApproval>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.rlsNo.toLowerCase().includes(q) ||
        d.referenceNo.toLowerCase().includes(q) ||
        d.custDesc.toLowerCase().includes(q) ||
        d.applicant.includes(q) ||
        d.status.includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "rlsNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleEdit = (item: ReleaseApproval) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleApprove = (item: ReleaseApproval) => {
    console.log("Approve release:", item.rlsNo);
  };

  const handleReject = (item: ReleaseApproval) => {
    console.log("Reject release:", item.rlsNo);
  };

  const handleSave = () => {
    console.log("Save release approval:", formData);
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
          待核准放行單
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋放行號、參考號、申請人、客戶..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "280px" }}
          />
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "rlsNo"} dir={sortDir} onClick={() => toggleSort("rlsNo")}>放行號</SortableTh>
              <SortableTh active={sortField === "applicant"} dir={sortDir} onClick={() => toggleSort("applicant")}>申請人</SortableTh>
              <SortableTh active={sortField === "deptDesc"} dir={sortDir} onClick={() => toggleSort("deptDesc")}>部門</SortableTh>
              <SortableTh active={sortField === "custDesc"} dir={sortDir} onClick={() => toggleSort("custDesc")}>客戶</SortableTh>
              <SortableTh active={sortField === "rlsType"} dir={sortDir} onClick={() => toggleSort("rlsType")}>放行類型</SortableTh>
              <SortableTh active={sortField === "numSum"} dir={sortDir} onClick={() => toggleSort("numSum")}>件數</SortableTh>
              <SortableTh active={sortField === "bndFlag"} dir={sortDir} onClick={() => toggleSort("bndFlag")}>保稅</SortableTh>
              <SortableTh active={sortField === "delayFlag"} dir={sortDir} onClick={() => toggleSort("delayFlag")}>延遲</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <SortableTh active={sortField === "approver"} dir={sortDir} onClick={() => toggleSort("approver")}>核准人</SortableTh>
              <th style={{ width: "180px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.rlsNo}</td>
                <td>{item.applicant}</td>
                <td>{item.deptDesc}</td>
                <td>{item.custDesc}</td>
                <td>{item.rlsType}</td>
                <td>{item.numSum}</td>
                <td>{item.bndFlag}</td>
                <td>{item.delayFlag === "Y" ? "是" : "否"}</td>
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
        title="查看/編輯放行核准單"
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
            <label>放行號</label>
            <input
              type="text"
              className="text-input"
              value={formData.rlsNo || ""}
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
              value={formData.deptDesc || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>客戶</label>
            <input
              type="text"
              className="text-input"
              value={formData.custDesc || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>放行類型</label>
            <input
              type="text"
              className="text-input"
              value={formData.rlsType || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>件數</label>
            <input
              type="number"
              className="text-input"
              value={formData.numSum || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>保稅標記</label>
            <input
              type="text"
              className="text-input"
              value={formData.bndFlag || ""}
              readOnly
            />
          </div>
          <div className="form-group">
            <label>延遲標記</label>
            <input
              type="text"
              className="text-input"
              value={formData.delayFlag || ""}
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
          <div className="form-group">
            <label>核准日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.approvalDate || ""}
              onChange={(e) => setFormData({ ...formData, approvalDate: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ gridColumn: "span 2" }}>
            <label>放行原因</label>
            <textarea
              className="text-input"
              rows={2}
              value={formData.rlsReason || ""}
              readOnly
            />
          </div>
          <div className="form-group" style={{ gridColumn: "span 2" }}>
            <label>放行地址</label>
            <input
              type="text"
              className="text-input"
              value={formData.rlsAddr || ""}
              readOnly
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
