import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

/* ── Master: BOM 主檔 ── */
interface BomMaster {
  id: number;
  bomNo: string;
  bomDesc: string;
  fgPrtNo: string;
  fgPrtDesc: string;
  version: string;
  effDate: string;
  status: string;
}

/* ── Detail: BOM 明細 ── */
interface BomDetail {
  id: number;
  bomNo: string;
  seq: number;
  rmPrtNo: string;
  rmPrtDesc: string;
  rmUom: string;
  rmQty: number;
  lossRate: number;
}

/* ── Mock data generators ── */
const fgParts = [
  { no: "PRD001", desc: "液晶面板 15.6吋" },
  { no: "PRD002", desc: "背光模組 15.6吋" },
  { no: "PRD003", desc: "LED 燈條" },
  { no: "PRD004", desc: "導光板" },
  { no: "PRD005", desc: "反射片" },
  { no: "PRD006", desc: "擴散片" },
  { no: "PRD007", desc: "增亮膜" },
  { no: "PRD008", desc: "鐵框組件" },
  { no: "PRD009", desc: "塑膠框" },
  { no: "PRD010", desc: "驅動板" },
  { no: "PRD011", desc: "電源板" },
  { no: "PRD012", desc: "按鍵板" },
  { no: "PRD013", desc: "喇叭模組" },
  { no: "PRD014", desc: "轉軸組件" },
  { no: "PRD015", desc: "散熱模組" },
];

const rmParts = [
  { no: "RM001", desc: "玻璃基板", uom: "PCS" },
  { no: "RM002", desc: "彩色濾光片", uom: "PCS" },
  { no: "RM003", desc: "偏光板", uom: "PCS" },
  { no: "RM004", desc: "LED 晶片", uom: "PCS" },
  { no: "RM005", desc: "FPC 軟板", uom: "PCS" },
  { no: "RM006", desc: "導光板原料", uom: "PCS" },
  { no: "RM007", desc: "反射片卷材", uom: "M" },
  { no: "RM008", desc: "擴散片卷材", uom: "M" },
  { no: "RM009", desc: "增亮膜卷材", uom: "M" },
  { no: "RM010", desc: "鐵板 SPCC", uom: "KG" },
  { no: "RM011", desc: "塑膠粒 ABS", uom: "KG" },
  { no: "RM012", desc: "電容 100uF", uom: "PCS" },
  { no: "RM013", desc: "電阻 10K", uom: "PCS" },
  { no: "RM014", desc: "IC 驅動晶片", uom: "PCS" },
  { no: "RM015", desc: "連接器 30P", uom: "PCS" },
  { no: "RM016", desc: "螺絲 M3x8", uom: "PCS" },
  { no: "RM017", desc: "螺絲 M2.5x6", uom: "PCS" },
  { no: "RM018", desc: "墊片", uom: "PCS" },
  { no: "RM019", desc: "導熱膏", uom: "G" },
  { no: "RM020", desc: "散熱鰭片", uom: "PCS" },
];

function genMockMasters(count: number): BomMaster[] {
  const bomDescs = [
    "液晶面板組裝 BOM",
    "背光模組組裝 BOM",
    "LED 燈條加工 BOM",
    "反射片裁切 BOM",
    "擴散片貼合 BOM",
    "增亮膜貼合 BOM",
    "鐵框沖壓 BOM",
    "塑膠框射出 BOM",
    "驅動板 SMT BOM",
    "電源板插件 BOM",
    "按鍵板組裝 BOM",
    "喇叭模組組裝 BOM",
    "轉軸組件組裝 BOM",
    "散熱模組組裝 BOM",
    "整機組裝 BOM",
    "包裝作業 BOM",
    "檢測流程 BOM",
    "老化測試 BOM",
  ];
  const versions = ["V1.0", "V1.1", "V2.0", "V2.1", "V3.0"];
  const statuses = ["生效", "生效", "生效", "生效", "失效"];

  return Array.from({ length: count }, (_, i) => {
    const idx = i % fgParts.length;
    const vIdx = i % versions.length;
    const sIdx = i % statuses.length;
    const month = String((i % 12) + 1).padStart(2, "0");
    const day = String((i % 28) + 1).padStart(2, "0");
    return {
      id: i + 1,
      bomNo: `BOM${String(i + 1).padStart(3, "0")}`,
      bomDesc: bomDescs[i % bomDescs.length],
      fgPrtNo: fgParts[idx].no,
      fgPrtDesc: fgParts[idx].desc,
      version: versions[vIdx],
      effDate: `2025-${month}-${day}`,
      status: statuses[sIdx],
    };
  });
}

function genMockDetails(count: number): BomDetail[] {
  const details: BomDetail[] = [];
  const masterCount = 18;
  let id = 1;

  for (let m = 0; m < masterCount; m++) {
    const bomNo = `BOM${String(m + 1).padStart(3, "0")}`;
    const detailCount = 5 + (m % 4);
    for (let d = 0; d < detailCount; d++) {
      const rm = rmParts[(m * 3 + d) % rmParts.length];
      details.push({
        id: id++,
        bomNo,
        seq: (d + 1) * 10,
        rmPrtNo: rm.no,
        rmPrtDesc: rm.desc,
        rmUom: rm.uom,
        rmQty: 1 + (d % 10) * (m % 3 + 1),
        lossRate: Number((0.5 + (d % 5) * 0.5).toFixed(1)),
      });
    }
  }

  return details.slice(0, count);
}

const mockMasters = genMockMasters(30);
const mockDetails = genMockDetails(30);

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);
const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
);

export function BomPage() {
  const masterPageSize = useAutoPageSize({ layout: "master" });
  const detailPageSize = useAutoPageSize({ layout: "detail" });

  /* ── Data state ── */
  const [masters, setMasters] = useState<BomMaster[]>(mockMasters);
  const [details, setDetails] = useState<BomDetail[]>(mockDetails);

  /* ── Master state ── */
  const [masterQuery, setMasterQuery] = useState("");
  const [masterPage, setMasterPage] = useState(1);
  const [selectedMaster, setSelectedMaster] = useState<BomMaster | null>(null);

  /* ── Detail state ── */
  const [detailQuery, setDetailQuery] = useState("");
  const [detailPage, setDetailPage] = useState(1);

  /* ── Master Modal state ── */
  const [masterModalOpen, setMasterModalOpen] = useState(false);
  const [editingMaster, setEditingMaster] = useState<Partial<BomMaster>>({});
  const [editingDetails, setEditingDetails] = useState<Partial<BomDetail>[]>([]);

  /* ── Detail Modal state ── */
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [editingDetailRow, setEditingDetailRow] = useState<Partial<BomDetail>>({});

  /* ── Filtered masters ── */
  const filteredMasters = useMemo(() => {
    if (!masterQuery.trim()) return masters;
    const q = masterQuery.trim().toLowerCase();
    return masters.filter(
      (d) =>
        d.bomNo.toLowerCase().includes(q) ||
        d.bomDesc.toLowerCase().includes(q) ||
        d.fgPrtNo.toLowerCase().includes(q) ||
        d.fgPrtDesc.toLowerCase().includes(q) ||
        d.status.includes(q)
    );
  }, [masterQuery, masters]);

  const { sortedData, sortField, sortDir, toggleSort } = useSort(filteredMasters, "bomNo");

  const masterTotalPages = Math.max(1, Math.ceil(sortedData.length / masterPageSize));
  const safeMasterPage = Math.min(masterPage, masterTotalPages);
  const paginatedMasters = useMemo(() => {
    const start = (safeMasterPage - 1) * masterPageSize;
    return sortedData.slice(start, start + masterPageSize);
  }, [sortedData, safeMasterPage, masterPageSize]);

  /* ── Filtered details for selected master ── */
  const relatedDetails = useMemo(() => {
    if (!selectedMaster) return [];
    let rows = details.filter((d) => d.bomNo === selectedMaster.bomNo);
    if (detailQuery.trim()) {
      const q = detailQuery.trim().toLowerCase();
      rows = rows.filter(
        (d) =>
          d.rmPrtNo.toLowerCase().includes(q) ||
          d.rmPrtDesc.toLowerCase().includes(q)
      );
    }
    return rows;
  }, [selectedMaster, detailQuery, details]);

  const detailTotalPages = Math.max(1, Math.ceil(relatedDetails.length / detailPageSize));
  const safeDetailPage = Math.min(detailPage, detailTotalPages);
  const paginatedDetails = useMemo(() => {
    const start = (safeDetailPage - 1) * detailPageSize;
    return relatedDetails.slice(start, start + detailPageSize);
  }, [relatedDetails, safeDetailPage, detailPageSize]);

  /* ── Master handlers ── */
  const handleSelectMaster = (item: BomMaster) => {
    setSelectedMaster(item);
    setDetailPage(1);
    setDetailQuery("");
  };

  const handleAddMaster = () => {
    setEditingMaster({ status: "生效", version: "V1.0", effDate: new Date().toISOString().split("T")[0] });
    setEditingDetails([]);
    setMasterModalOpen(true);
  };

  const handleEditMaster = (item: BomMaster) => {
    setEditingMaster({ ...item });
    setEditingDetails(details.filter((d) => d.bomNo === item.bomNo));
    setMasterModalOpen(true);
  };

  const handleSaveMaster = () => {
    console.log("Save master:", editingMaster);
    console.log("Save details:", editingDetails);
    setMasterModalOpen(false);
    setEditingMaster({});
    setEditingDetails([]);
  };

  const handleCloseMasterModal = () => {
    setMasterModalOpen(false);
    setEditingMaster({});
    setEditingDetails([]);
  };

  /* ── Detail CRUD handlers ── */
  const handleAddDetail = () => {
    if (!selectedMaster) return;
    const nextSeq = details.filter((d) => d.bomNo === selectedMaster.bomNo).length * 10 + 10;
    setEditingDetailRow({
      bomNo: selectedMaster.bomNo,
      seq: nextSeq,
      rmQty: 1,
      rmUom: "PCS",
      lossRate: 0,
    });
    setDetailModalOpen(true);
  };

  const handleEditDetail = (item: BomDetail) => {
    setEditingDetailRow({ ...item });
    setDetailModalOpen(true);
  };

  const handleDeleteMaster = (item: BomMaster) => {
    if (!confirm(`確定刪除 BOM ${item.bomNo}？\n此操作將一併刪除 ${details.filter((d) => d.bomNo === item.bomNo).length} 筆明細。`)) return;
    setMasters((prev) => prev.filter((m) => m.id !== item.id));
    setDetails((prev) => prev.filter((d) => d.bomNo !== item.bomNo));
    if (selectedMaster?.id === item.id) setSelectedMaster(null);
  };

  const handleDeleteDetail = (item: BomDetail) => {
    if (!confirm(`確定刪除明細 ${item.seq} — ${item.rmPrtDesc}？`)) return;
    setDetails((prev) => prev.filter((d) => d.id !== item.id));
  };

  const handleSaveDetail = () => {
    const row = editingDetailRow as BomDetail;
    if (!row.bomNo) return;

    setDetails((prev) => {
      const exists = prev.find((d) => d.id === row.id);
      if (exists) {
        return prev.map((d) => (d.id === row.id ? { ...row } : d));
      } else {
        const newId = Math.max(0, ...prev.map((d) => d.id)) + 1;
        return [...prev, { ...row, id: newId }];
      }
    });

    setDetailModalOpen(false);
    setEditingDetailRow({});
  };

  const handleCloseDetailModal = () => {
    setDetailModalOpen(false);
    setEditingDetailRow({});
  };

  /* ── Master modal detail grid helpers ── */
  const handleAddDetailRowInModal = () => {
    setEditingDetails((prev) => [
      ...prev,
      { seq: (prev.length + 1) * 10, rmQty: 1, rmUom: "PCS", lossRate: 0 },
    ]);
  };

  const handleRemoveDetailRowInModal = (idx: number) => {
    setEditingDetails((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleUpdateDetailInModal = (idx: number, field: keyof BomDetail, value: unknown) => {
    setEditingDetails((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: value };
      return next;
    });
  };

  /* ── Render ── */
  return (
    <div className="panel-fade">
      {/* Header */}

      {/* ═══════ MASTER SECTION ═══════ */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "var(--space-3)",
          flexWrap: "wrap",
          gap: "var(--space-3)",
        }}
      >
        <h2 className="section-heading" style={{ marginBottom: 0 }}>
          BOM 主檔列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋 BOM 號、成品料號、品名..."
            value={masterQuery}
            onChange={(e) => { setMasterQuery(e.target.value); setMasterPage(1); }}
            style={{ width: "280px" }}
          />
          <button className="btn-primary" onClick={handleAddMaster}>
            + 新增 BOM
          </button>
        </div>
      </div>

      <div className="table-panel" style={{ marginBottom: "var(--space-5)" }}>
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "bomNo"} dir={sortDir} onClick={() => toggleSort("bomNo")}>BOM 號</SortableTh>
              <SortableTh active={sortField === "bomDesc"} dir={sortDir} onClick={() => toggleSort("bomDesc")}>BOM 說明</SortableTh>
              <SortableTh active={sortField === "fgPrtNo"} dir={sortDir} onClick={() => toggleSort("fgPrtNo")}>成品料號</SortableTh>
              <SortableTh active={sortField === "fgPrtDesc"} dir={sortDir} onClick={() => toggleSort("fgPrtDesc")}>成品品名</SortableTh>
              <SortableTh active={sortField === "version"} dir={sortDir} onClick={() => toggleSort("version")}>版本</SortableTh>
              <SortableTh active={sortField === "effDate"} dir={sortDir} onClick={() => toggleSort("effDate")}>生效日</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <th style={{ width: "120px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedMasters.map((item) => (
              <tr
                key={item.id}
                onClick={() => handleSelectMaster(item)}
                style={{
                  cursor: "pointer",
                  background:
                    selectedMaster?.id === item.id ? "var(--accent-dim)" : undefined,
                }}
              >
                <td style={{ fontWeight: 600 }}>{item.bomNo}</td>
                <td>{item.bomDesc}</td>
                <td>{item.fgPrtNo}</td>
                <td>{item.fgPrtDesc}</td>
                <td>{item.version}</td>
                <td>{item.effDate}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.status === "生效"
                          ? "rgba(34, 197, 94, 0.15)"
                          : "rgba(239, 68, 68, 0.15)",
                      color:
                        item.status === "生效"
                          ? "var(--success)"
                          : "var(--error)",
                    }}
                  >
                    {item.status}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "var(--space-1)" }}>
                    <button
                      className="btn-small edit"
                      title="編輯"
                      onClick={(e) => { e.stopPropagation(); handleEditMaster(item); }}
                    >
                      <EditIcon />
                    </button>
                    <button
                      className="btn-small danger"
                      title="刪除"
                      onClick={(e) => { e.stopPropagation(); handleDeleteMaster(item); }}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {paginatedMasters.length === 0 && (
              <tr>
                <td colSpan={8} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}>
                  無資料
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {masterTotalPages > 1 && (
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
              共 {filteredMasters.length} 筆
            </span>
            <button className="btn-small" onClick={() => setMasterPage((p) => Math.max(1, p - 1))} disabled={safeMasterPage <= 1} style={{ opacity: safeMasterPage <= 1 ? 0.4 : 1 }}>{"\u2039"}</button>
            {Array.from({ length: masterTotalPages }, (_, i) => i + 1).map((page) => (
              <button key={page} className="btn-small" onClick={() => setMasterPage(page)} style={{ background: page === safeMasterPage ? "var(--accent)" : undefined, color: page === safeMasterPage ? "white" : undefined, borderColor: page === safeMasterPage ? "var(--accent)" : undefined, minWidth: "32px", justifyContent: "center" }}>{page}</button>
            ))}
            <button className="btn-small" onClick={() => setMasterPage((p) => Math.min(masterTotalPages, p + 1))} disabled={safeMasterPage >= masterTotalPages} style={{ opacity: safeMasterPage >= masterTotalPages ? 0.4 : 1 }}>{"\u203A"}</button>
          </div>
        )}
      </div>

      {/* ═══════ DETAIL SECTION ═══════ */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "var(--space-3)",
          flexWrap: "wrap",
          gap: "var(--space-3)",
        }}
      >
        <h2 className="section-heading" style={{ marginBottom: 0 }}>
          BOM 明細
          {selectedMaster && (
            <span style={{ color: "var(--text-muted)", fontWeight: 400, fontSize: "12px", marginLeft: "var(--space-2)" }}>
              — {selectedMaster.bomNo}
            </span>
          )}
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋原料料號、品名..."
            value={detailQuery}
            onChange={(e) => { setDetailQuery(e.target.value); setDetailPage(1); }}
            style={{ width: "240px" }}
            disabled={!selectedMaster}
          />
          <button
            className="btn-primary"
            onClick={handleAddDetail}
            disabled={!selectedMaster}
            style={{ opacity: !selectedMaster ? 0.4 : 1 }}
          >
            + 新增明細
          </button>
        </div>
      </div>

      <div className="table-panel" style={{ minHeight: "200px" }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>項次</th>
              <th>原料料號</th>
              <th>原料品名</th>
              <th>單位</th>
              <th>數量</th>
              <th>損耗率%</th>
              <th style={{ width: "120px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedDetails.map((item) => (
              <tr key={item.id}>
                <td>{item.seq}</td>
                <td style={{ fontFamily: "var(--font-mono)", fontSize: "12px" }}>{item.rmPrtNo}</td>
                <td>{item.rmPrtDesc}</td>
                <td>{item.rmUom}</td>
                <td>{item.rmQty}</td>
                <td>{item.lossRate}%</td>
                <td>
                  <div style={{ display: "flex", gap: "var(--space-1)" }}>
                    <button className="btn-small edit" title="編輯" onClick={() => handleEditDetail(item)}><EditIcon /></button>
                    <button className="btn-small danger" title="刪除" onClick={() => handleDeleteDetail(item)}><TrashIcon /></button>
                  </div>
                </td>
              </tr>
            ))}
            {selectedMaster && paginatedDetails.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}>
                  無明細資料，請點擊「新增明細」
                </td>
              </tr>
            )}
            {!selectedMaster && (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}>
                  請先點擊上方 BOM 主檔以查看明細
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {detailTotalPages > 1 && (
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
              共 {relatedDetails.length} 筆
            </span>
            <button className="btn-small" onClick={() => setDetailPage((p) => Math.max(1, p - 1))} disabled={safeDetailPage <= 1} style={{ opacity: safeDetailPage <= 1 ? 0.4 : 1 }}>{"\u2039"}</button>
            {Array.from({ length: detailTotalPages }, (_, i) => i + 1).map((page) => (
              <button key={page} className="btn-small" onClick={() => setDetailPage(page)} style={{ background: page === safeDetailPage ? "var(--accent)" : undefined, color: page === safeDetailPage ? "white" : undefined, borderColor: page === safeDetailPage ? "var(--accent)" : undefined, minWidth: "32px", justifyContent: "center" }}>{page}</button>
            ))}
            <button className="btn-small" onClick={() => setDetailPage((p) => Math.min(detailTotalPages, p + 1))} disabled={safeDetailPage >= detailTotalPages} style={{ opacity: safeDetailPage >= detailTotalPages ? 0.4 : 1 }}>{"\u203A"}</button>
          </div>
        )}
      </div>

      {/* ═══════ MASTER MODAL ═══════ */}
      <Modal
        open={masterModalOpen}
        title={editingMaster.id ? `編輯 BOM — ${editingMaster.bomNo || ""}` : "新增 BOM"}
        onClose={handleCloseMasterModal}
      >
        {/* Master form */}
        <div style={{ marginBottom: "var(--space-5)" }}>
          <h3 style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: "var(--space-3)" }}>
            主檔資訊
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
            <div className="form-group">
              <label>BOM 號</label>
              <input type="text" className="text-input" value={editingMaster.bomNo || ""} onChange={(e) => setEditingMaster({ ...editingMaster, bomNo: e.target.value })} />
            </div>
            <div className="form-group">
              <label>BOM 說明</label>
              <input type="text" className="text-input" value={editingMaster.bomDesc || ""} onChange={(e) => setEditingMaster({ ...editingMaster, bomDesc: e.target.value })} />
            </div>
            <div className="form-group">
              <label>成品料號</label>
              <input type="text" className="text-input" value={editingMaster.fgPrtNo || ""} onChange={(e) => setEditingMaster({ ...editingMaster, fgPrtNo: e.target.value })} />
            </div>
            <div className="form-group">
              <label>成品品名</label>
              <input type="text" className="text-input" value={editingMaster.fgPrtDesc || ""} onChange={(e) => setEditingMaster({ ...editingMaster, fgPrtDesc: e.target.value })} />
            </div>
            <div className="form-group">
              <label>版本</label>
              <input type="text" className="text-input" value={editingMaster.version || ""} onChange={(e) => setEditingMaster({ ...editingMaster, version: e.target.value })} />
            </div>
            <div className="form-group">
              <label>生效日</label>
              <input type="date" className="text-input" value={editingMaster.effDate || ""} onChange={(e) => setEditingMaster({ ...editingMaster, effDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label>狀態</label>
              <select className="select-input" value={editingMaster.status || "生效"} onChange={(e) => setEditingMaster({ ...editingMaster, status: e.target.value })}>
                <option value="生效">生效</option>
                <option value="失效">失效</option>
              </select>
            </div>
          </div>
        </div>

        {/* Detail table inside modal */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-3)" }}>
            <h3 style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.8px" }}>
              明細項目
            </h3>
            <button className="btn-small" onClick={handleAddDetailRowInModal}>
              + 新增明細
            </button>
          </div>

          <div style={{ maxHeight: "240px", overflowY: "auto", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
            <table className="data-table" style={{ fontSize: "12px" }}>
              <thead>
                <tr>
                  <th>項次</th>
                  <th>原料料號</th>
                  <th>原料品名</th>
                  <th>單位</th>
                  <th>數量</th>
                  <th>損耗率%</th>
                  <th style={{ width: "60px" }}></th>
                </tr>
              </thead>
              <tbody>
                {editingDetails.map((row, idx) => (
                  <tr key={idx}>
                    <td>
                      <input type="number" className="text-input" style={{ padding: "4px 6px", fontSize: "12px" }} value={row.seq || (idx + 1) * 10} onChange={(e) => handleUpdateDetailInModal(idx, "seq", Number(e.target.value))} />
                    </td>
                    <td>
                      <input type="text" className="text-input" style={{ padding: "4px 6px", fontSize: "12px" }} value={row.rmPrtNo || ""} onChange={(e) => handleUpdateDetailInModal(idx, "rmPrtNo", e.target.value)} />
                    </td>
                    <td>
                      <input type="text" className="text-input" style={{ padding: "4px 6px", fontSize: "12px" }} value={row.rmPrtDesc || ""} onChange={(e) => handleUpdateDetailInModal(idx, "rmPrtDesc", e.target.value)} />
                    </td>
                    <td>
                      <input type="text" className="text-input" style={{ padding: "4px 6px", fontSize: "12px", width: "50px" }} value={row.rmUom || ""} onChange={(e) => handleUpdateDetailInModal(idx, "rmUom", e.target.value)} />
                    </td>
                    <td>
                      <input type="number" className="text-input" style={{ padding: "4px 6px", fontSize: "12px", width: "60px" }} value={row.rmQty || ""} onChange={(e) => handleUpdateDetailInModal(idx, "rmQty", Number(e.target.value))} />
                    </td>
                    <td>
                      <input type="number" className="text-input" style={{ padding: "4px 6px", fontSize: "12px", width: "60px" }} value={row.lossRate || ""} onChange={(e) => handleUpdateDetailInModal(idx, "lossRate", Number(e.target.value))} />
                    </td>
                    <td>
                      <button className="btn-small danger" title="刪除" onClick={() => handleRemoveDetailRowInModal(idx)} style={{ padding: "2px 6px" }}>
                        <TrashIcon />
                      </button>
                    </td>
                  </tr>
                ))}
                {editingDetails.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-4)" }}>
                      無明細，請點擊「新增明細」
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseMasterModal}>取消</button>
          <button className="btn-primary" onClick={handleSaveMaster}>儲存</button>
        </div>
      </Modal>

      {/* ═══════ DETAIL MODAL (single row) ═══════ */}
      <Modal
        open={detailModalOpen}
        title={editingDetailRow.id ? `編輯明細 — ${editingDetailRow.rmPrtDesc || ""}` : "新增明細"}
        onClose={handleCloseDetailModal}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group">
            <label>項次</label>
            <input
              type="number"
              className="text-input"
              value={editingDetailRow.seq || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, seq: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>原料料號</label>
            <input
              type="text"
              className="text-input"
              value={editingDetailRow.rmPrtNo || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, rmPrtNo: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ gridColumn: "span 2" }}>
            <label>原料品名</label>
            <input
              type="text"
              className="text-input"
              value={editingDetailRow.rmPrtDesc || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, rmPrtDesc: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>單位</label>
            <input
              type="text"
              className="text-input"
              value={editingDetailRow.rmUom || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, rmUom: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>數量</label>
            <input
              type="number"
              className="text-input"
              value={editingDetailRow.rmQty || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, rmQty: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>損耗率%</label>
            <input
              type="number"
              className="text-input"
              value={editingDetailRow.lossRate || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, lossRate: Number(e.target.value) })}
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={handleCloseDetailModal}>取消</button>
          <button className="btn-primary" onClick={handleSaveDetail}>儲存</button>
        </div>
      </Modal>
    </div>
  );
}
