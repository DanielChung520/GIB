import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface MachineChange {
  id: number;
  machNo: string;
  machDesc: string;
  mtranType: string;
  mtranTypeT: string;
  appDate: string;
  poDate: string;
  slipDate: string;
  rlsDate: string;
  endbookDate: string;
  oldLocation: string;
  newLocation: string;
  oldDept: string;
  newDept: string;
  remark: string;
}

function genMockData(): MachineChange[] {
  const machines = [
    { machNo: "MAC001", machDesc: "CNC 加工機 A01" },
    { machNo: "MAC002", machDesc: "雷射切割機 B02" },
    { machNo: "MAC003", machDesc: "自動焊接機 C03" },
    { machNo: "MAC004", machDesc: "印刷機 D04" },
    { machNo: "MAC005", machDesc: "表面黏著機 E05" },
    { machNo: "MAC006", machDesc: "組裝機械手 F06" },
    { machNo: "MAC007", machDesc: "AOI 光學檢測機 G07" },
    { machNo: "MAC008", machDesc: "恆溫恆濕試驗機 H08" },
  ];
  const types = [
    { code: "MV", desc: "移動" },
    { code: "TR", desc: "移轉" },
    { code: "RP", desc: "報修" },
    { code: "MT", desc: "保養" },
    { code: "IN", desc: "驗收" },
  ];
  const locations = ["A廠一樓", "A廠二樓", "A廠三樓", "B廠一樓", "B廠二樓", "C廠一樓", "品管實驗室"];
  const depts = ["MFG01", "MFG02", "MFG03", "QC01", "RD01", "PE01"];
  const remarks = ["產線調整", "部門調整", "控制板故障", "空間調整", "定期保養", "新機驗收", "設備升級", "借調支援"];
  return Array.from({ length: 30 }, (_, i) => {
    const machine = machines[i % machines.length];
    const type = types[i % types.length];
    const year = 2024 + Math.floor(i / 12);
    const month = (i % 12) + 1;
    const appDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, "0");
    const appDate = `${year}-${String(month).padStart(2, "0")}-${appDay}`;
    const poDay = type.code === "RP" || type.code === "IN" ? String(Math.floor(Math.random() * 5) + 10).padStart(2, "0") : "";
    const poDate = poDay ? `${year}-${String(month).padStart(2, "0")}-${poDay}` : "";
    const slipDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, "0");
    const slipDate = `${year}-${String(month).padStart(2, "0")}-${slipDay}`;
    const rlsIdx = i % 5;
    const rlsDate = rlsIdx < 4 ? `${year}-${String(month).padStart(2, "0")}-${String(rlsIdx + 20).padStart(2, "0")}` : "";
    const oldLoc = locations[i % locations.length];
    const newLoc = type.code === "IN" ? "A廠一樓" : locations[(i + 2) % locations.length];
    const oldDept = depts[i % depts.length];
    const newDept = type.code === "IN" ? depts[5] : depts[(i + 1) % depts.length];
    return {
      id: i + 1,
      machNo: machine.machNo,
      machDesc: machine.machDesc,
      mtranType: type.code,
      mtranTypeT: type.desc,
      appDate,
      poDate,
      slipDate,
      rlsDate,
      endbookDate: "",
      oldLocation: type.code === "IN" ? "" : oldLoc,
      newLocation: newLoc,
      oldDept: type.code === "IN" ? "" : oldDept,
      newDept,
      remark: remarks[i % remarks.length],
    };
  });
}

const mockData = genMockData();


export function MachineChangePage() {

const pageSize = useAutoPageSize({ layout: "single" });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<MachineChange>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.machNo.toLowerCase().includes(q) ||
        d.machDesc.toLowerCase().includes(q) ||
        d.mtranTypeT.includes(q) ||
        d.oldLocation.toLowerCase().includes(q) ||
        d.newLocation.toLowerCase().includes(q)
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
    setFormData({ appDate: new Date().toISOString().split("T")[0], mtranType: "MV", mtranTypeT: "移動" });
    setModalOpen(true);
  };

  const handleEdit = (item: MachineChange) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save machine change:", formData);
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
          異動記錄列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋設備號、名稱、異動類型..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "280px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增異動
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "machNo"} dir={sortDir} onClick={() => toggleSort("machNo")}>設備號</SortableTh>
              <SortableTh active={sortField === "machDesc"} dir={sortDir} onClick={() => toggleSort("machDesc")}>設備名稱</SortableTh>
              <SortableTh active={sortField === "mtranTypeT"} dir={sortDir} onClick={() => toggleSort("mtranTypeT")}>異動類型</SortableTh>
              <SortableTh active={sortField === "appDate"} dir={sortDir} onClick={() => toggleSort("appDate")}>申請日期</SortableTh>
              <SortableTh active={sortField === "slipDate"} dir={sortDir} onClick={() => toggleSort("slipDate")}>單據日期</SortableTh>
              <SortableTh active={sortField === "oldLocation"} dir={sortDir} onClick={() => toggleSort("oldLocation")}>原位置</SortableTh>
              <SortableTh active={sortField === "newLocation"} dir={sortDir} onClick={() => toggleSort("newLocation")}>新位置</SortableTh>
              <SortableTh active={sortField === "oldDept"} dir={sortDir} onClick={() => toggleSort("oldDept")}>原部門</SortableTh>
              <SortableTh active={sortField === "newDept"} dir={sortDir} onClick={() => toggleSort("newDept")}>新部門</SortableTh>
              <SortableTh active={sortField === "rlsDate"} dir={sortDir} onClick={() => toggleSort("rlsDate")}>放行日</SortableTh>
              <SortableTh active={sortField === "remark"} dir={sortDir} onClick={() => toggleSort("remark")}>備註</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.machNo}</td>
                <td>{item.machDesc}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.mtranType === "MV"
                          ? "rgba(99, 102, 241, 0.15)"
                          : item.mtranType === "TR"
                          ? "rgba(245, 158, 11, 0.15)"
                          : item.mtranType === "RP"
                          ? "rgba(239, 68, 68, 0.15)"
                          : "rgba(34, 197, 94, 0.15)",
                      color:
                        item.mtranType === "MV"
                          ? "var(--accent)"
                          : item.mtranType === "TR"
                          ? "var(--warning)"
                          : item.mtranType === "RP"
                          ? "var(--error)"
                          : "var(--success)",
                    }}
                  >
                    {item.mtranTypeT}
                  </span>
                </td>
                <td>{item.appDate}</td>
                <td>{item.slipDate}</td>
                <td>{item.oldLocation || "—"}</td>
                <td>{item.newLocation || "—"}</td>
                <td>{item.oldDept || "—"}</td>
                <td>{item.newDept || "—"}</td>
                <td>{item.rlsDate || "—"}</td>
                <td>{item.remark}</td>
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
        title={formData.id ? "編輯異動記錄" : "新增異動記錄"}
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
            <label>異動類型</label>
            <select
              className="select-input"
              value={formData.mtranType || "MV"}
              onChange={(e) => {
                const code = e.target.value;
                const desc = code === "MV" ? "移動" : code === "TR" ? "移轉" : code === "RP" ? "報修" : code === "MT" ? "保養" : "驗收";
                setFormData({ ...formData, mtranType: code, mtranTypeT: desc });
              }}
            >
              <option value="MV">移動 (MV)</option>
              <option value="TR">移轉 (TR)</option>
              <option value="RP">報修 (RP)</option>
              <option value="MT">保養 (MT)</option>
              <option value="IN">驗收 (IN)</option>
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
            <label>PO 日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.poDate || ""}
              onChange={(e) => setFormData({ ...formData, poDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>單據日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.slipDate || ""}
              onChange={(e) => setFormData({ ...formData, slipDate: e.target.value })}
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
            <label>結帳日期</label>
            <input
              type="date"
              className="text-input"
              value={formData.endbookDate || ""}
              onChange={(e) => setFormData({ ...formData, endbookDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>原位置</label>
            <input
              type="text"
              className="text-input"
              value={formData.oldLocation || ""}
              onChange={(e) => setFormData({ ...formData, oldLocation: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>新位置</label>
            <input
              type="text"
              className="text-input"
              value={formData.newLocation || ""}
              onChange={(e) => setFormData({ ...formData, newLocation: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>原部門</label>
            <input
              type="text"
              className="text-input"
              value={formData.oldDept || ""}
              onChange={(e) => setFormData({ ...formData, oldDept: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>新部門</label>
            <input
              type="text"
              className="text-input"
              value={formData.newDept || ""}
              onChange={(e) => setFormData({ ...formData, newDept: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ gridColumn: "span 2" }}>
            <label>備註</label>
            <textarea
              className="text-input"
              rows={2}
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
