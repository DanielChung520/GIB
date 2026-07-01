import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface MachineScrap {
  id: number;
  machNo: string;
  machDesc: string;
  machType: string;
  faNo: string;
  location: string;
  deptCode: string;
  machAmt: number;
  currType: string;
  appDate: string;
  scrapDate: string;
  scrapReason: string;
  scrapValue: number;
  preYear: number;
  year: number;
  status: string;
}

function genMockData(count: number): MachineScrap[] {
  const types = ["檢測設備", "加工設備", "壓合設備", "曝光設備", "蝕刻設備", "貼膜設備", "切割設備", "印刷設備", "清洗設備", "乾燥設備"];
  const locations = ["A廠一樓", "A廠二樓", "B廠一樓", "B廠二樓", "C廠一樓", "C廠二樓", "D廠一樓", "D廠二樓"];
  const depts = ["MFG01", "MFG02", "MFG03", "MFG04", "MFG05"];
  const currencies = ["TWD", "USD", "EUR", "JPY"];
  const reasons = [
    "設備老舊，精度不足", "主軸損壞，維修成本過高", "加熱板老化，無法修復",
    "光源衰減嚴重", "控制系統故障", "滾輪磨損", "馬達失效",
    "電路板燒毀", "機構變形", "軟體支援終止", "零配件停產",
    "精度下降無法校正", "安全保護機制失效", "節能效率過低",
  ];
  const data: MachineScrap[] = [];
  for (let i = 1; i <= count; i++) {
    const typeIdx = (i - 1) % types.length;
    const locIdx = (i - 1) % locations.length;
    const deptIdx = (i - 1) % depts.length;
    const currIdx = i % 4;
    const machAmt = 500000 + (i * 234567) % 5000000;
    const scrapValue = Math.round(machAmt * (0.02 + (i % 10) * 0.01));
    const statusIdx = i % 3;
    const year = 2022 + ((i - 1) % 4);
    const appYear = 2025 - ((i - 1) % 3);
    const appMonth = 1 + (i % 12);
    const appDay = 1 + (i * 3) % 28;
    const scrapMonth = statusIdx === 2 ? appMonth + 1 + (i % 3) : appMonth + 1;
    const scrapDay = 1 + (i * 5) % 28;
    data.push({
      id: i,
      machNo: `MAC${String(i + 10).padStart(3, "0")}`,
      machDesc: `${types[typeIdx].replace("設備", "")} ${String.fromCharCode(65 + (i % 26))}${String(i).padStart(2, "0")}`,
      machType: types[typeIdx],
      faNo: `FA-${year}-${String((i * 17) % 100).padStart(3, "0")}`,
      location: locations[locIdx],
      deptCode: depts[deptIdx],
      machAmt,
      currType: currencies[currIdx],
      appDate: `${appYear}-${String(appMonth).padStart(2, "0")}-${String(appDay).padStart(2, "0")}`,
      scrapDate: statusIdx === 2 ? `${appYear}-${String(scrapMonth).padStart(2, "0")}-${String(scrapDay).padStart(2, "0")}` : "",
      scrapReason: reasons[(i - 1) % reasons.length],
      scrapValue,
      preYear: year,
      year: appYear,
      status: statusIdx === 2 ? "已報廢" : "待報廢",
    });
  }
  return data;
}
const mockData = genMockData(30);


export function MachineScrapPage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<MachineScrap>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.machNo.toLowerCase().includes(q) ||
        d.machDesc.toLowerCase().includes(q) ||
        d.machType.toLowerCase().includes(q) ||
        d.scrapReason.toLowerCase().includes(q) ||
        d.status.includes(q)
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
    setFormData({ status: "待報廢", currType: "TWD", preYear: new Date().getFullYear() - 1, year: new Date().getFullYear() });
    setModalOpen(true);
  };

  const handleEdit = (item: MachineScrap) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save machine scrap:", formData);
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
          報廢列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋設備號、名稱、類型、原因..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "280px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增報廢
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
              <SortableTh active={sortField === "faNo"} dir={sortDir} onClick={() => toggleSort("faNo")}>FA 編號</SortableTh>
              <SortableTh active={sortField === "location"} dir={sortDir} onClick={() => toggleSort("location")}>位置</SortableTh>
              <SortableTh active={sortField === "deptCode"} dir={sortDir} onClick={() => toggleSort("deptCode")}>部門</SortableTh>
              <SortableTh active={sortField === "machAmt"} dir={sortDir} onClick={() => toggleSort("machAmt")}>金額</SortableTh>
              <SortableTh active={sortField === "currType"} dir={sortDir} onClick={() => toggleSort("currType")}>幣別</SortableTh>
              <SortableTh active={sortField === "appDate"} dir={sortDir} onClick={() => toggleSort("appDate")}>申請日期</SortableTh>
              <SortableTh active={sortField === "scrapDate"} dir={sortDir} onClick={() => toggleSort("scrapDate")}>報廢日期</SortableTh>
              <SortableTh active={sortField === "scrapValue"} dir={sortDir} onClick={() => toggleSort("scrapValue")}>殘值</SortableTh>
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
                <td>{item.faNo}</td>
                <td>{item.location}</td>
                <td>{item.deptCode}</td>
                <td>{item.machAmt.toLocaleString()}</td>
                <td>{item.currType}</td>
                <td>{item.appDate}</td>
                <td>{item.scrapDate || "—"}</td>
                <td>{item.scrapValue.toLocaleString()}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.status === "已報廢"
                          ? "rgba(239, 68, 68, 0.15)"
                          : "rgba(245, 158, 11, 0.15)",
                      color:
                        item.status === "已報廢"
                          ? "var(--error)"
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
        title={formData.id ? "編輯報廢資料" : "新增報廢資料"}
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
            <label>申請日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.appDate || ""}
              onChange={(e) => setFormData({ ...formData, appDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>報廢日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.scrapDate || ""}
              onChange={(e) => setFormData({ ...formData, scrapDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>殘值</label>
            <input
              type="number"
              className="text-input"
              value={formData.scrapValue || ""}
              onChange={(e) => setFormData({ ...formData, scrapValue: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>前一年度</label>
            <input
              type="number"
              className="text-input"
              value={formData.preYear || ""}
              onChange={(e) => setFormData({ ...formData, preYear: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>年度</label>
            <input
              type="number"
              className="text-input"
              value={formData.year || ""}
              onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>狀態</label>
            <select
              className="select-input"
              value={formData.status || "待報廢"}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="待報廢">待報廢</option>
              <option value="已報廢">已報廢</option>
            </select>
          </div>
          <div className="form-group" style={{ gridColumn: "span 2" }}>
            <label>報廢原因</label>
            <textarea
              className="text-input"
              rows={2}
              value={formData.scrapReason || ""}
              onChange={(e) => setFormData({ ...formData, scrapReason: e.target.value })}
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
