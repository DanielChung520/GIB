import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { EditIcon } from "../components/Icons";

import { TrashIcon } from "../components/Icons";

interface FunPermission {
  id: number;
  funId: string;
  description: string;
  funName: string;
  version: string;
  addAllow: string;
  modAllow: string;
  delAllow: string;
  qryAllow: string;
  prtAllow: string;
  status: string;
}

function genMockData(count: number): FunPermission[] {
  const funcs = [
    { funId: "GIB_BEG", description: "期初開帳", funName: "Beginning" },
    { funId: "GIB_TXN", description: "交易維護", funName: "Transaction" },
    { funId: "GIB_APU", description: "核准作業", funName: "Approval" },
    { funId: "DIS_PRD", description: "期間設定", funName: "Period" },
    { funId: "IEP_ETXN", description: "出口交易", funName: "Export" },
    { funId: "MAC_MCI", description: "機器設備", funName: "Machine" },
    { funId: "RLS_REL", description: "放行作業", funName: "Release" },
    { funId: "OUT_PROC", description: "委外加工", funName: "Outsource" },
    { funId: "RPT_SUM", description: "報表統計", funName: "Report" },
    { funId: "TAX_CAL", description: "稅額計算", funName: "TaxCalc" },
  ];
  const data: FunPermission[] = [];
  for (let i = 1; i <= count; i++) {
    const idx = (i - 1) % funcs.length;
    const f = funcs[idx];
    const verMajor = Math.floor(i / 10) + 1;
    data.push({
      id: i,
      funId: f.funId + (i > 10 ? `_${i}` : ""),
      description: f.description,
      funName: f.funName,
      version: `V${verMajor}.${(i % 3)}`,
      addAllow: i % 3 === 0 ? "N" : "Y",
      modAllow: i % 4 === 0 ? "N" : "Y",
      delAllow: i % 5 === 0 ? "Y" : "N",
      qryAllow: "Y",
      prtAllow: i % 6 === 0 ? "N" : "Y",
      status: i % 8 === 0 ? "停用" : "啟用",
    });
  }
  return data;
}
const mockData = genMockData(30);

export function FunPermissionPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<FunPermission>>({});

  const pageSize = useAutoPageSize({ layout: "single" });

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
        d.funId.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.funName.toLowerCase().includes(q) ||
        d.status.includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "funId");

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => {
    setFormData({ status: "啟用", addAllow: "Y", modAllow: "Y", delAllow: "N", qryAllow: "Y", prtAllow: "Y", version: "V1.0" });
    setModalOpen(true);
  };

  const handleEdit = (item: FunPermission) => {
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    console.log("Save fun permission:", formData);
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

  const renderAllow = (val: string) => (
    <span
      style={{
        display: "inline-block",
        padding: "2px 8px",
        borderRadius: "99px",
        fontSize: "11px",
        fontWeight: 600,
        background: val === "Y" ? "rgba(34, 197, 94, 0.15)" : "rgba(239, 68, 68, 0.15)",
        color: val === "Y" ? "var(--success)" : "var(--error)",
      }}
    >
      {val === "Y" ? "允許" : "禁止"}
    </span>
  );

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
          功能權限列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋功能代號、說明、名稱..."
            value={searchQuery}
            onChange={handleSearch}
            style={{ width: "260px" }}
          />
          <button className="btn-primary" onClick={handleAdd}>
            + 新增權限
          </button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "funId"} dir={sortDir} onClick={() => toggleSort("funId")}>功能代號</SortableTh>
              <SortableTh active={sortField === "description"} dir={sortDir} onClick={() => toggleSort("description")}>說明</SortableTh>
              <SortableTh active={sortField === "funName"} dir={sortDir} onClick={() => toggleSort("funName")}>名稱</SortableTh>
              <SortableTh active={sortField === "version"} dir={sortDir} onClick={() => toggleSort("version")}>版本</SortableTh>
              <SortableTh active={sortField === "addAllow"} dir={sortDir} onClick={() => toggleSort("addAllow")}>新增</SortableTh>
              <SortableTh active={sortField === "modAllow"} dir={sortDir} onClick={() => toggleSort("modAllow")}>修改</SortableTh>
              <SortableTh active={sortField === "delAllow"} dir={sortDir} onClick={() => toggleSort("delAllow")}>刪除</SortableTh>
              <SortableTh active={sortField === "qryAllow"} dir={sortDir} onClick={() => toggleSort("qryAllow")}>查詢</SortableTh>
              <SortableTh active={sortField === "prtAllow"} dir={sortDir} onClick={() => toggleSort("prtAllow")}>列印</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.funId}</td>
                <td>{item.description}</td>
                <td>{item.funName}</td>
                <td>{item.version}</td>
                <td>{renderAllow(item.addAllow)}</td>
                <td>{renderAllow(item.modAllow)}</td>
                <td>{renderAllow(item.delAllow)}</td>
                <td>{renderAllow(item.qryAllow)}</td>
                <td>{renderAllow(item.prtAllow)}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.status === "啟用"
                          ? "rgba(34, 197, 94, 0.15)"
                          : "rgba(239, 68, 68, 0.15)",
                      color:
                        item.status === "啟用"
                          ? "var(--success)"
                          : "var(--error)",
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
        title={formData.id ? "編輯功能權限" : "新增功能權限"}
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
            <label>功能代號</label>
            <input
              type="text"
              className="text-input"
              value={formData.funId || ""}
              onChange={(e) => setFormData({ ...formData, funId: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>說明</label>
            <input
              type="text"
              className="text-input"
              value={formData.description || ""}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>名稱</label>
            <input
              type="text"
              className="text-input"
              value={formData.funName || ""}
              onChange={(e) => setFormData({ ...formData, funName: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>版本</label>
            <input
              type="text"
              className="text-input"
              value={formData.version || ""}
              onChange={(e) => setFormData({ ...formData, version: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>新增權限</label>
            <select
              className="select-input"
              value={formData.addAllow || "Y"}
              onChange={(e) => setFormData({ ...formData, addAllow: e.target.value })}
            >
              <option value="Y">允許 (Y)</option>
              <option value="N">禁止 (N)</option>
            </select>
          </div>
          <div className="form-group">
            <label>修改權限</label>
            <select
              className="select-input"
              value={formData.modAllow || "Y"}
              onChange={(e) => setFormData({ ...formData, modAllow: e.target.value })}
            >
              <option value="Y">允許 (Y)</option>
              <option value="N">禁止 (N)</option>
            </select>
          </div>
          <div className="form-group">
            <label>刪除權限</label>
            <select
              className="select-input"
              value={formData.delAllow || "N"}
              onChange={(e) => setFormData({ ...formData, delAllow: e.target.value })}
            >
              <option value="Y">允許 (Y)</option>
              <option value="N">禁止 (N)</option>
            </select>
          </div>
          <div className="form-group">
            <label>查詢權限</label>
            <select
              className="select-input"
              value={formData.qryAllow || "Y"}
              onChange={(e) => setFormData({ ...formData, qryAllow: e.target.value })}
            >
              <option value="Y">允許 (Y)</option>
              <option value="N">禁止 (N)</option>
            </select>
          </div>
          <div className="form-group">
            <label>列印權限</label>
            <select
              className="select-input"
              value={formData.prtAllow || "Y"}
              onChange={(e) => setFormData({ ...formData, prtAllow: e.target.value })}
            >
              <option value="Y">允許 (Y)</option>
              <option value="N">禁止 (N)</option>
            </select>
          </div>
          <div className="form-group">
            <label>狀態</label>
            <select
              className="select-input"
              value={formData.status || "啟用"}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="啟用">啟用</option>
              <option value="停用">停用</option>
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
