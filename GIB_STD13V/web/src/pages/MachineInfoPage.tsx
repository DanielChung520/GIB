import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface MachineInfo {
  id: number;
  machNo: string;
  machDesc: string;
  machType: string;
  machLine: string;
  faNo: string;
  location: string;
  deptCode: string;
  machAmt: number;
  currPrice: number;
  ntPrice: number;
  machRate: number;
  currType: string;
  currUom: string;
  machUom: string;
  appNo: string;
  appDate: string;
  rlsDate: string;
  endbookDate: string;
  cancelDate: string;
  createDate: string;
  createUser: string;
  maintainDate: string;
  maintainUser: string;
  keepUser: string;
  status: string;
}

function genMockData(count: number): MachineInfo[] {
  const machTypes = ["加工設備", "切割設備", "焊接設備", "印刷設備", "檢測設備", "自動化設備", "包裝設備", "搬運設備"];
  const locations = ["A廠一樓", "A廠二樓", "B廠一樓", "B廠二樓", "C廠一樓", "C廠二樓"];
  const deptCodes = ["MFG01", "MFG02", "MFG03", "QA01", "ENG01"];
  const statuses = ["使用中", "使用中", "使用中", "維修中", "待驗收", "已報廢"];
  const users = ["王小明", "李小華", "張大山", "陳美麗", "林志偉"];
  const data: MachineInfo[] = [];
  for (let i = 1; i <= count; i++) {
    const machAmt = Math.floor(Math.random() * 4500000) + 500000;
    const year = 2024 + Math.floor((i - 1) / 15);
    data.push({
      id: i,
      machNo: `MAC${String(i).padStart(3, "0")}`,
      machDesc: `${machTypes[(i - 1) % machTypes.length]} ${String.fromCharCode(65 + ((i - 1) % 8))}${String(i).padStart(2, "0")}`,
      machType: machTypes[(i - 1) % machTypes.length],
      machLine: `L${((i - 1) % 5) + 1}`,
      faNo: `FA-${year}-${String(i).padStart(3, "0")}`,
      location: locations[(i - 1) % locations.length],
      deptCode: deptCodes[(i - 1) % deptCodes.length],
      machAmt,
      currPrice: machAmt,
      ntPrice: machAmt * 30,
      machRate: 3,
      currType: "TWD",
      currUom: "台幣",
      machUom: "台",
      appNo: `APP${year}${String(i).padStart(3, "0")}`,
      appDate: `${year}-${String((i % 28) + 1).padStart(2, "0")}-${String((i * 3 % 28) + 1).padStart(2, "0")}`,
      rlsDate: `${year}-${String((i % 28) + 1).padStart(2, "0")}-${String((i * 3 % 28) + 3).padStart(2, "0")}`,
      endbookDate: statuses[(i - 1) % statuses.length] === "已報廢" ? "2025-06-30" : "",
      cancelDate: statuses[(i - 1) % statuses.length] === "已報廢" ? "2025-06-30" : "",
      createDate: `${year}-${String((i % 28) + 1).padStart(2, "0")}-01`,
      createUser: users[(i - 1) % users.length],
      maintainDate: `2025-${String((i % 12) + 1).padStart(2, "0")}-01`,
      maintainUser: users[(i + 1) % users.length],
      keepUser: users[(i + 2) % users.length],
      status: statuses[(i - 1) % statuses.length],
    });
  }
  return data;
}
const mockData = genMockData(30);


export function MachineInfoPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<MachineInfo>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.machNo.toLowerCase().includes(q) ||
        d.machDesc.toLowerCase().includes(q) ||
        d.machType.toLowerCase().includes(q) ||
        d.faNo.toLowerCase().includes(q) ||
        d.location.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "machNo");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "待驗收", currType: "TWD", currUom: "台幣", machUom: "台", machRate: 3, createDate: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  const handleEdit = (item: MachineInfo) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save machine info:", formData);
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
          設備列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋設備號、名稱、類型、位置..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "280px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增設備
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "machNo"} dir={sortDir} onClick={() => toggleSort("machNo")}>設備號</SortableTh>
              <SortableTh active={sortField === "machDesc"} dir={sortDir} onClick={() => toggleSort("machDesc")}>設備名稱</SortableTh>
              <SortableTh active={sortField === "machType"} dir={sortDir} onClick={() => toggleSort("machType")}>類型</SortableTh>
              <SortableTh active={sortField === "machLine"} dir={sortDir} onClick={() => toggleSort("machLine")}>產線</SortableTh>
              <SortableTh active={sortField === "faNo"} dir={sortDir} onClick={() => toggleSort("faNo")}>FA 編號</SortableTh>
              <SortableTh active={sortField === "location"} dir={sortDir} onClick={() => toggleSort("location")}>位置</SortableTh>
              <SortableTh active={sortField === "deptCode"} dir={sortDir} onClick={() => toggleSort("deptCode")}>部門</SortableTh>
              <SortableTh active={sortField === "machAmt"} dir={sortDir} onClick={() => toggleSort("machAmt")}>金額</SortableTh>
              <SortableTh active={sortField === "currType"} dir={sortDir} onClick={() => toggleSort("currType")}>幣別</SortableTh>
              <SortableTh active={sortField === "appNo"} dir={sortDir} onClick={() => toggleSort("appNo")}>申請號</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.machNo}</td>
                <td>{item.machDesc}</td>
                <td>{item.machType}</td>
                <td>{item.machLine}</td>
                <td>{item.faNo}</td>
                <td>{item.location}</td>
                <td>{item.deptCode}</td>
                <td>{item.machAmt.toLocaleString()}</td>
                <td>{item.currType}</td>
                <td>{item.appNo}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.status === "使用中"
                          ? "rgba(34, 197, 94, 0.15)"
                          : item.status === "維修中"
                          ? "rgba(245, 158, 11, 0.15)"
                          : item.status === "已報廢"
                          ? "rgba(239, 68, 68, 0.15)"
                          : "rgba(99, 102, 241, 0.15)",
                      color:
                        item.status === "使用中"
                          ? "var(--success)"
                          : item.status === "維修中"
                          ? "var(--warning)"
                          : item.status === "已報廢"
                          ? "var(--error)"
                          : "var(--accent)",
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
        title={formData.id ? "編輯設備資料" : "新增設備資料"}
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
            <label>設備號</label>
            <input
              type="text"
              className="text-input"
              value={formData.machNo || ""}
              onChange={(e) => setFormData({ ...formData, machNo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>設備名稱</label>
            <input
              type="text"
              className="text-input"
              value={formData.machDesc || ""}
              onChange={(e) => setFormData({ ...formData, machDesc: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>設備類型</label>
            <input
              type="text"
              className="text-input"
              value={formData.machType || ""}
              onChange={(e) => setFormData({ ...formData, machType: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>產線</label>
            <input
              type="text"
              className="text-input"
              value={formData.machLine || ""}
              onChange={(e) => setFormData({ ...formData, machLine: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>FA 編號</label>
            <input
              type="text"
              className="text-input"
              value={formData.faNo || ""}
              onChange={(e) => setFormData({ ...formData, faNo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>位置</label>
            <input
              type="text"
              className="text-input"
              value={formData.location || ""}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>部門代號</label>
            <input
              type="text"
              className="text-input"
              value={formData.deptCode || ""}
              onChange={(e) => setFormData({ ...formData, deptCode: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>金額</label>
            <input
              type="number"
              className="text-input"
              value={formData.machAmt || ""}
              onChange={(e) => setFormData({ ...formData, machAmt: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>幣別</label>
            <select
              className="select-input"
              value={formData.currType || "TWD"}
              onChange={(e) => setFormData({ ...formData, currType: e.target.value })}
            >
              <option value="TWD">TWD</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="JPY">JPY</option>
            </select>
          </div>
          <div className="form-group">
            <label>匯率</label>
            <input
              type="number"
              className="text-input"
              value={formData.machRate || ""}
              onChange={(e) => setFormData({ ...formData, machRate: Number(e.target.value) })}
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
            <label>申請日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.appDate || ""}
              onChange={(e) => setFormData({ ...formData, appDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>保管人</label>
            <input
              type="text"
              className="text-input"
              value={formData.keepUser || ""}
              onChange={(e) => setFormData({ ...formData, keepUser: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>狀態</label>
            <select
              className="select-input"
              value={formData.status || "待驗收"}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="待驗收">待驗收</option>
              <option value="使用中">使用中</option>
              <option value="維修中">維修中</option>
              <option value="已報廢">已報廢</option>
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
