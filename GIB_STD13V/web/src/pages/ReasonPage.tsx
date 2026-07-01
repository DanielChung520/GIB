import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

import { TrashIcon } from "../components/Icons";

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);

interface BndReason {
  id: number;
  code: string;
  reasonDesc: string;
  userDesc: string;
  tranGroup: string;
  mappingValue: string;
  rlsTerm: number;
  rlsTermType: string;
  voidFlag: string;
  displayAmtFlag: string;
  outFlag: string;
}

function genMockData(count: number): BndReason[] {
  const data: BndReason[] = [];
  for (let i = 1; i <= count; i++) {
    data.push({
      id: i,
      code: `code${i}`,
      reasonDesc: `reas${i}`,
      userDesc: `user${i}`,
      tranGroup: `tran${i}`,
      mappingValue: `mapp${i}`,
      rlsTerm: 100 + i,
      rlsTermType: `rlsT${i}`,
      voidFlag: `void${i}`,
      displayAmtFlag: `disp${i}`,
      outFlag: `outF${i}`,
    });
  }
  return data;
}

const mockData = genMockData(30);

const pageSize = 12;

export function ReasonPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<BndReason>>({});

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return mockData;
    const q = searchQuery.trim().toLowerCase();
    return mockData.filter(
      (d) =>
                d.code.toLowerCase().includes(q) ||
        d.reasonDesc.toLowerCase().includes(q) ||
        d.userDesc.toLowerCase().includes(q) ||
        d.tranGroup.toLowerCase().includes(q) ||
        d.mappingValue.toLowerCase().includes(q) ||
        String(d.rlsTerm).includes(q) ||
        d.rlsTermType.toLowerCase().includes(q) ||
        d.voidFlag.toLowerCase().includes(q) ||
        d.displayAmtFlag.toLowerCase().includes(q) ||
        d.outFlag.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredData, "code");
  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage]);

  const handleAdd = () => { setFormData({}); setModalOpen(true); };
  const handleEdit = (item: BndReason) => { setFormData({ ...item }); setModalOpen(true); };
  const handleSave = () => { console.log("Save", formData); setModalOpen(false); setFormData({}); };
  const handleCloseModal = () => { setModalOpen(false); setFormData({}); };
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => { setSearchQuery(e.target.value); setCurrentPage(1); };

  return (
    <div className="panel-fade">

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-4)", flexWrap: "wrap", gap: "var(--space-3)" }}>
        <h2 className="section-heading" style={{ marginBottom: 0 }}>原因代碼列表</h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input type="text" className="text-input" placeholder="搜尋..." value={searchQuery} onChange={handleSearch} style={{ width: "260px" }} />
          <button className="btn-primary" onClick={handleAdd}>+ 新增</button>
        </div>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "code"} dir={sortDir} onClick={() => toggleSort("code")}>原因代碼</SortableTh>
              <SortableTh active={sortField === "reasonDesc"} dir={sortDir} onClick={() => toggleSort("reasonDesc")}>欄位對應</SortableTh>
              <SortableTh active={sortField === "userDesc"} dir={sortDir} onClick={() => toggleSort("userDesc")}>說明</SortableTh>
              <SortableTh active={sortField === "tranGroup"} dir={sortDir} onClick={() => toggleSort("tranGroup")}>交易群組</SortableTh>
              <SortableTh active={sortField === "mappingValue"} dir={sortDir} onClick={() => toggleSort("mappingValue")}>使用者原因說明</SortableTh>
              <SortableTh active={sortField === "rlsTerm"} dir={sortDir} onClick={() => toggleSort("rlsTerm")}>停止使用旗標，Y/N</SortableTh>
              <SortableTh active={sortField === "rlsTermType"} dir={sortDir} onClick={() => toggleSort("rlsTermType")}>放行期限單位，日：D、月：M</SortableTh>
              <SortableTh active={sortField === "voidFlag"} dir={sortDir} onClick={() => toggleSort("voidFlag")}>作廢旗標</SortableTh>
              <SortableTh active={sortField === "displayAmtFlag"} dir={sortDir} onClick={() => toggleSort("displayAmtFlag")}>displayAmtFlag</SortableTh>
              <SortableTh active={sortField === "outFlag"} dir={sortDir} onClick={() => toggleSort("outFlag")}>outFlag</SortableTh>
              <th style={{ width: "100px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr key={item.id}>
                <td>{item.code}</td>
                <td>{item.reasonDesc}</td>
                <td>{item.userDesc}</td>
                <td>{item.tranGroup}</td>
                <td>{item.mappingValue}</td>
                <td>{item.rlsTerm}</td>
                <td>{item.rlsTermType}</td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: "rgba(34, 197, 94, 0.15)", color: "var(--success)" }}>
                    {item.voidFlag}
                  </span>
                </td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: "rgba(34, 197, 94, 0.15)", color: "var(--success)" }}>
                    {item.displayAmtFlag}
                  </span>
                </td>
                <td>
                  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: "99px", fontSize: "11px", fontWeight: 600, background: "rgba(34, 197, 94, 0.15)", color: "var(--success)" }}>
                    {item.outFlag}
                  </span>
                </td>
                <td><div style={{ display: "flex", gap: "var(--space-1)" }}><button className="btn-small edit" title="編輯" onClick={() => handleEdit(item)}><EditIcon /></button><button className="btn-small danger" title="刪除" onClick={() => { if (confirm(`確定刪除？`)) console.warn("刪除功能待實作", arguments); }}><TrashIcon /></button></div></td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr><td colSpan={11} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}>無資料</td></tr>
            )}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "var(--space-2)", padding: "var(--space-3) var(--space-4)", borderTop: "1px solid var(--border)", fontSize: "13px" }}>
            <span style={{ color: "var(--text-secondary)", marginRight: "var(--space-2)" }}>共 {filteredData.length} 筆</span>
            <button className="btn-small" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={safePage <= 1} style={{ opacity: safePage <= 1 ? 0.4 : 1 }}>{"\u2039"}</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button key={page} className="btn-small" onClick={() => setCurrentPage(page)} style={{ background: page === safePage ? "var(--accent)" : undefined, color: page === safePage ? "white" : undefined, borderColor: page === safePage ? "var(--accent)" : undefined, minWidth: "32px", justifyContent: "center" }}>{page}</button>
            ))}
            <button className="btn-small" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={safePage >= totalPages} style={{ opacity: safePage >= totalPages ? 0.4 : 1 }}>{"\u203A"}</button>
          </div>
        )}
      </div>

      <Modal open={modalOpen} title={formData.id ? "編輯" : "新增"} onClose={handleCloseModal}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group"><label>原因代碼</label><input type="text" className="text-input" value={formData.code || ""} onChange={(e) => setFormData({ ...formData, code: e.target.value })} /></div>
          <div className="form-group"><label>欄位對應</label><input type="text" className="text-input" value={formData.reasonDesc || ""} onChange={(e) => setFormData({ ...formData, reasonDesc: e.target.value })} /></div>
          <div className="form-group"><label>說明</label><input type="text" className="text-input" value={formData.userDesc || ""} onChange={(e) => setFormData({ ...formData, userDesc: e.target.value })} /></div>
          <div className="form-group"><label>交易群組</label><input type="text" className="text-input" value={formData.tranGroup || ""} onChange={(e) => setFormData({ ...formData, tranGroup: e.target.value })} /></div>
          <div className="form-group"><label>使用者原因說明</label><input type="text" className="text-input" value={formData.mappingValue || ""} onChange={(e) => setFormData({ ...formData, mappingValue: e.target.value })} /></div>
          <div className="form-group"><label>停止使用旗標，Y/N</label><input type="number" className="text-input" value={formData.rlsTerm || ""} onChange={(e) => setFormData({ ...formData, rlsTerm: Number(e.target.value) })} /></div>
          <div className="form-group"><label>放行期限單位，日：D、月：M</label><input type="text" className="text-input" value={formData.rlsTermType || ""} onChange={(e) => setFormData({ ...formData, rlsTermType: e.target.value })} /></div>
          <div className="form-group" style={{ gridColumn: "span 2" }}><label>作廢旗標</label><input type="text" className="text-input" value={formData.voidFlag || ""} onChange={(e) => setFormData({ ...formData, voidFlag: e.target.value })} /></div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseModal}>取消</button>
          <button className="btn-primary" onClick={handleSave}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
