import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

/* ── Master: 放行主檔 (BND_RLS) ── */
interface ReleaseMaster {
  id: number;
  rlsNo: string;
  status: string;
  deptCode: string;
  deptDesc: string;
  referenceNo: string;
  returnDate: string;
  delayFlag: string;
  outWhere: string;
  hhmi: string;
  custCode: string;
  custDesc: string;
  rlsType: string;
  rlsReason: string;
  rlsAddr: string;
  numSum: number;
  appType: string;
}

/* ── Detail: 放行明細 (BND_RLS_D) ── */
interface ReleaseDetail {
  id: number;
  rlsNo: string;
  seq: number;
  itemNo: string;
  itemName: string;
  qty: number;
  unit: string;
  unitPrice: number;
  amount: number;
  whCode: string;
}

const deptPool = [
  { code: "MFG01", desc: "製造一部" },
  { code: "MFG02", desc: "製造二部" },
  { code: "MFG03", desc: "製造三部" },
  { code: "QC01", desc: "品保部" },
  { code: "WH01", desc: "倉儲部" },
  { code: "ENG01", desc: "工程部" },
];
const custPool = [
  { code: "CUST01", desc: "瑞儀光電" },
  { code: "CUST02", desc: "華茂光學" },
  { code: "CUST03", desc: "台揚科技" },
  { code: "CUST04", desc: "默克光電" },
  { code: "CUST05", desc: "亞化股份" },
  { code: "CUST06", desc: "群創光電" },
  { code: "CUST07", desc: "友達光電" },
  { code: "CUST08", desc: "大立光電" },
  { code: "CUST09", desc: "晶元光電" },
  { code: "CUST10", desc: "億光電子" },
];
const addrPool = [
  "台北市中正區", "新竹市東區", "台中市西屯區", "桃園市龜山區", "新北市三重區",
  "高雄市前鎮區", "台南市南區", "彰化縣鹿港鎮", "苗栗縣竹南鎮", "雲林縣斗六市",
];
const outWherePool = ["A廠一樓", "A廠二樓", "B廠一樓", "B廠二樓", "C廠一樓", "C廠二樓"];
const statusPool = ["已放行", "待放行", "已退回", "已取消"];
const rlsTypePool = ["SI", "RI", "SO", "RO"];
const appTypePool = ["A", "R", "M"];
const hhmiPool = ["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00"];

function genMockMasters(): ReleaseMaster[] {
  return Array.from({ length: 30 }, (_, i) => {
    const dept = deptPool[i % deptPool.length];
    const cust = custPool[i % custPool.length];
    const month = String((i % 12) + 1).padStart(2, "0");
    const day = String((i % 28) + 1).padStart(2, "0");
    const seq = String(i + 1).padStart(3, "0");
    const status = statusPool[i % statusPool.length];
    const isDelayed = status === "待放行" && i % 3 === 0;
    return {
      id: i + 1,
      rlsNo: `RLS2025${month}${seq}`,
      status,
      deptCode: dept.code,
      deptDesc: dept.desc,
      referenceNo: `REF${String(i + 1).padStart(3, "0")}`,
      returnDate: isDelayed ? `2025-${String(((i % 12) + 2) % 12 + 1).padStart(2, "0")}-${day}` : "",
      delayFlag: isDelayed ? "Y" : "N",
      outWhere: outWherePool[i % outWherePool.length],
      hhmi: hhmiPool[i % hhmiPool.length],
      custCode: cust.code,
      custDesc: cust.desc,
      rlsType: rlsTypePool[i % rlsTypePool.length],
      rlsReason: status === "已退回" ? ["品質異常", "數量不符", "交期延誤", "規格變更", "客戶取消"][i % 5] : "",
      rlsAddr: addrPool[i % addrPool.length],
      numSum: (i % 8) + 1,
      appType: appTypePool[i % appTypePool.length],
    };
  });
}

const itemPool = [
  { no: "PRT-001", name: "光學鏡片 A 型", price: 250 },
  { no: "PRT-002", name: "光學鏡片 B 型", price: 180 },
  { no: "PRT-003", name: "保護膜", price: 15 },
  { no: "PRT-004", name: "鏡片支架", price: 45 },
  { no: "PRT-005", name: "濾光片 520nm", price: 320 },
  { no: "PRT-006", name: "濾光片 650nm", price: 350 },
  { no: "PRT-007", name: "螺絲 M3x8", price: 2 },
  { no: "PRT-008", name: "墊片", price: 1.5 },
  { no: "PRT-009", name: "LED 模組", price: 120 },
  { no: "PRT-010", name: "驅動 IC", price: 85 },
  { no: "PRT-011", name: "異常品批次", price: 0 },
  { no: "PRT-012", name: "包裝盒", price: 35 },
  { no: "PRT-013", name: "說明書", price: 8 },
  { no: "PRT-014", name: "散熱片", price: 65 },
  { no: "PRT-015", name: "連接器", price: 42 },
];
const whPool = ["WH01", "WH02", "WH03", "WH-RJ", "WH04", "WH05"];

function genMockDetails(): ReleaseDetail[] {
  let id = 1;
  const details: ReleaseDetail[] = [];
  for (let m = 0; m < 30; m++) {
    const rlsNo = `RLS2025${String((m % 12) + 1).padStart(2, "0")}${String(m + 1).padStart(3, "0")}`;
    const lineCount = (m % 5) + 1;
    for (let s = 0; s < lineCount; s++) {
      const item = itemPool[(m + s) % itemPool.length];
      const qty = ((m + s) % 20 + 1) * 50;
      details.push({
        id: id++,
        rlsNo,
        seq: s + 1,
        itemNo: item.no,
        itemName: item.name,
        qty,
        unit: "PCS",
        unitPrice: item.price,
        amount: qty * item.price,
        whCode: whPool[(m + s) % whPool.length],
      });
    }
  }
  return details;
}

const mockMasters = genMockMasters();
const mockDetails = genMockDetails();

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);
const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
);

export function ReleasePage() {
  const masterPageSize = useAutoPageSize({ layout: "master" });
  const detailPageSize = useAutoPageSize({ layout: "detail" });
  /* ── Data state (useState so detail edits persist in session) ── */
  const [masters, setMasters] = useState<ReleaseMaster[]>(mockMasters);
  const [details, setDetails] = useState<ReleaseDetail[]>(mockDetails);

  /* ── Master state ── */
  const [masterQuery, setMasterQuery] = useState("");
  const [masterPage, setMasterPage] = useState(1);
  const [selectedMaster, setSelectedMaster] = useState<ReleaseMaster | null>(null);

  /* ── Detail state ── */
  const [detailQuery, setDetailQuery] = useState("");
  const [detailPage, setDetailPage] = useState(1);

  /* ── Master Modal state ── */
  const [masterModalOpen, setMasterModalOpen] = useState(false);
  const [editingMaster, setEditingMaster] = useState<Partial<ReleaseMaster>>({});
  const [editingDetails, setEditingDetails] = useState<Partial<ReleaseDetail>[]>([]);

  /* ── Detail Modal state ── */
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [editingDetailRow, setEditingDetailRow] = useState<Partial<ReleaseDetail>>({});

  /* ── Filtered masters ── */
  const filteredMasters = useMemo(() => {
    if (!masterQuery.trim()) return masters;
    const q = masterQuery.trim().toLowerCase();
    return masters.filter(
      (d) =>
        d.rlsNo.toLowerCase().includes(q) ||
        d.referenceNo.toLowerCase().includes(q) ||
        d.custDesc.toLowerCase().includes(q) ||
        d.deptDesc.toLowerCase().includes(q) ||
        d.status.includes(q)
    );
  }, [masterQuery, masters]);

  const { sortedData: sortedMasters, sortField, sortDir, toggleSort } = useSort(filteredMasters, "rlsNo");

  const masterTotalPages = Math.max(1, Math.ceil(sortedMasters.length / masterPageSize));
  const safeMasterPage = Math.min(masterPage, masterTotalPages);
  const paginatedMasters = useMemo(() => {
    const start = (safeMasterPage - 1) * masterPageSize;
    return sortedMasters.slice(start, start + masterPageSize);
  }, [sortedMasters, safeMasterPage, masterPageSize]);

  /* ── Filtered details for selected master ── */
  const relatedDetails = useMemo(() => {
    if (!selectedMaster) return [];
    let rows = details.filter((d) => d.rlsNo === selectedMaster.rlsNo);
    if (detailQuery.trim()) {
      const q = detailQuery.trim().toLowerCase();
      rows = rows.filter(
        (d) =>
          d.itemNo.toLowerCase().includes(q) ||
          d.itemName.toLowerCase().includes(q) ||
          d.whCode.toLowerCase().includes(q)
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
  const handleSelectMaster = (item: ReleaseMaster) => {
    setSelectedMaster(item);
    setDetailPage(1);
    setDetailQuery("");
  };

  const handleAddMaster = () => {
    setEditingMaster({ status: "待放行", delayFlag: "N", appType: "A", rlsType: "SI", numSum: 1 });
    setEditingDetails([]);
    setMasterModalOpen(true);
  };

  const handleEditMaster = (item: ReleaseMaster) => {
    setEditingMaster({ ...item });
    setEditingDetails(details.filter((d) => d.rlsNo === item.rlsNo));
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
    const nextSeq = details.filter((d) => d.rlsNo === selectedMaster.rlsNo).length + 1;
    setEditingDetailRow({
      rlsNo: selectedMaster.rlsNo,
      seq: nextSeq,
      qty: 0,
      unit: "PCS",
      unitPrice: 0,
      amount: 0,
      whCode: "",
    });
    setDetailModalOpen(true);
  };

  const handleEditDetail = (item: ReleaseDetail) => {
    setEditingDetailRow({ ...item });
    setDetailModalOpen(true);
  };

  const handleDeleteMaster = (item: ReleaseMaster) => {
    if (!confirm(`確定刪除放行單 ${item.rlsNo}？\n此操作將一併刪除 ${details.filter((d) => d.rlsNo === item.rlsNo).length} 筆明細。`)) return;
    setMasters((prev) => prev.filter((m) => m.id !== item.id));
    setDetails((prev) => prev.filter((d) => d.rlsNo !== item.rlsNo));
    if (selectedMaster?.id === item.id) setSelectedMaster(null);
  };

  const handleDeleteDetail = (item: ReleaseDetail) => {
    if (!confirm(`確定刪除明細 ${item.seq} — ${item.itemName}？`)) return;
    setDetails((prev) => prev.filter((d) => d.id !== item.id));
  };

  const handleSaveDetail = () => {
    const row = editingDetailRow as ReleaseDetail;
    if (!row.rlsNo) return;

    setDetails((prev) => {
      const exists = prev.find((d) => d.id === row.id);
      if (exists) {
        // Update existing
        return prev.map((d) => (d.id === row.id ? { ...row } : d));
      } else {
        // Insert new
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
      { seq: prev.length + 1, qty: 0, unit: "PCS", unitPrice: 0, amount: 0, whCode: "" },
    ]);
  };

  const handleRemoveDetailRowInModal = (idx: number) => {
    setEditingDetails((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleUpdateDetailInModal = (idx: number, field: keyof ReleaseDetail, value: unknown) => {
    setEditingDetails((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: value };
      if (field === "qty" || field === "unitPrice") {
        const qty = Number(next[idx].qty || 0);
        const price = Number(next[idx].unitPrice || 0);
        next[idx] = { ...next[idx], amount: qty * price };
      }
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
          放行單主檔
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋放行號、參考號、客戶、部門..."
            value={masterQuery}
            onChange={(e) => { setMasterQuery(e.target.value); setMasterPage(1); }}
            style={{ width: "280px" }}
          />
          <button className="btn-primary" onClick={handleAddMaster}>
            + 新增放行
          </button>
        </div>
      </div>

      <div className="table-panel" style={{ marginBottom: "var(--space-5)" }}>
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "rlsNo"} dir={sortDir} onClick={() => toggleSort("rlsNo")}>放行號</SortableTh>
              <SortableTh active={sortField === "status"} dir={sortDir} onClick={() => toggleSort("status")}>狀態</SortableTh>
              <SortableTh active={sortField === "deptDesc"} dir={sortDir} onClick={() => toggleSort("deptDesc")}>部門</SortableTh>
              <SortableTh active={sortField === "referenceNo"} dir={sortDir} onClick={() => toggleSort("referenceNo")}>參考號</SortableTh>
              <SortableTh active={sortField === "custDesc"} dir={sortDir} onClick={() => toggleSort("custDesc")}>客戶</SortableTh>
              <SortableTh active={sortField === "rlsType"} dir={sortDir} onClick={() => toggleSort("rlsType")}>類型</SortableTh>
              <SortableTh active={sortField === "outWhere"} dir={sortDir} onClick={() => toggleSort("outWhere")}>地點</SortableTh>
              <SortableTh active={sortField === "hhmi"} dir={sortDir} onClick={() => toggleSort("hhmi")}>時間</SortableTh>
              <SortableTh active={sortField === "numSum"} dir={sortDir} onClick={() => toggleSort("numSum")}>件數</SortableTh>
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
                <td style={{ fontWeight: 600 }}>{item.rlsNo}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.status === "已放行"
                          ? "rgba(34, 197, 94, 0.15)"
                          : item.status === "已退回"
                          ? "rgba(239, 68, 68, 0.15)"
                          : "rgba(245, 158, 11, 0.15)",
                      color:
                        item.status === "已放行"
                          ? "var(--success)"
                          : item.status === "已退回"
                          ? "var(--danger)"
                          : "var(--warning)",
                    }}
                  >
                    {item.status}
                  </span>
                </td>
                <td>{item.deptDesc}</td>
                <td>{item.referenceNo}</td>
                <td>{item.custDesc}</td>
                <td>{item.rlsType}</td>
                <td>{item.outWhere}</td>
                <td>{item.hhmi}</td>
                <td>{item.numSum}</td>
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
                <td colSpan={10} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}>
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
              共 {sortedMasters.length} 筆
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
          放行明細
          {selectedMaster && (
            <span style={{ color: "var(--text-muted)", fontWeight: 400, fontSize: "12px", marginLeft: "var(--space-2)" }}>
              — {selectedMaster.rlsNo}
            </span>
          )}
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋料號、品名、倉庫..."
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
              <th>料號</th>
              <th>品名</th>
              <th>數量</th>
              <th>單位</th>
              <th>單價</th>
              <th>金額</th>
              <th>倉庫</th>
              <th style={{ width: "120px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedDetails.map((item) => (
              <tr key={item.id}>
                <td>{item.seq}</td>
                <td style={{ fontFamily: "var(--font-mono)", fontSize: "12px" }}>{item.itemNo}</td>
                <td>{item.itemName}</td>
                <td>{item.qty}</td>
                <td>{item.unit}</td>
                <td>{item.unitPrice.toLocaleString()}</td>
                <td style={{ fontWeight: 600 }}>{item.amount.toLocaleString()}</td>
                <td>{item.whCode}</td>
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
                <td colSpan={9} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}>
                  無明細資料，請點擊「新增明細」
                </td>
              </tr>
            )}
            {!selectedMaster && (
              <tr>
                <td colSpan={9} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}>
                  請先點擊上方放行單以查看明細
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
        title={editingMaster.id ? `編輯放行單 — ${editingMaster.rlsNo || ""}` : "新增放行單"}
        onClose={handleCloseMasterModal}
      >
        {/* Master form */}
        <div style={{ marginBottom: "var(--space-5)" }}>
          <h3 style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: "var(--space-3)" }}>
            主檔資訊
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
            <div className="form-group">
              <label>放行號</label>
              <input type="text" className="text-input" value={editingMaster.rlsNo || ""} onChange={(e) => setEditingMaster({ ...editingMaster, rlsNo: e.target.value })} />
            </div>
            <div className="form-group">
              <label>狀態</label>
              <select className="select-input" value={editingMaster.status || "待放行"} onChange={(e) => setEditingMaster({ ...editingMaster, status: e.target.value })}>
                <option value="待放行">待放行</option>
                <option value="已放行">已放行</option>
                <option value="已退回">已退回</option>
              </select>
            </div>
            <div className="form-group">
              <label>部門</label>
              <input type="text" className="text-input" value={editingMaster.deptDesc || ""} onChange={(e) => setEditingMaster({ ...editingMaster, deptDesc: e.target.value })} />
            </div>
            <div className="form-group">
              <label>客戶</label>
              <input type="text" className="text-input" value={editingMaster.custDesc || ""} onChange={(e) => setEditingMaster({ ...editingMaster, custDesc: e.target.value })} />
            </div>
            <div className="form-group">
              <label>參考號</label>
              <input type="text" className="text-input" value={editingMaster.referenceNo || ""} onChange={(e) => setEditingMaster({ ...editingMaster, referenceNo: e.target.value })} />
            </div>
            <div className="form-group">
              <label>放行類型</label>
              <select className="select-input" value={editingMaster.rlsType || "SI"} onChange={(e) => setEditingMaster({ ...editingMaster, rlsType: e.target.value })}>
                <option value="SI">銷貨 (SI)</option>
                <option value="RI">退貨 (RI)</option>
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
                  <th>料號</th>
                  <th>品名</th>
                  <th>數量</th>
                  <th>單位</th>
                  <th>單價</th>
                  <th>金額</th>
                  <th>倉庫</th>
                  <th style={{ width: "60px" }}></th>
                </tr>
              </thead>
              <tbody>
                {editingDetails.map((row, idx) => (
                  <tr key={idx}>
                    <td>
                      <input type="number" className="text-input" style={{ padding: "4px 6px", fontSize: "12px" }} value={row.seq || idx + 1} onChange={(e) => handleUpdateDetailInModal(idx, "seq", Number(e.target.value))} />
                    </td>
                    <td>
                      <input type="text" className="text-input" style={{ padding: "4px 6px", fontSize: "12px" }} value={row.itemNo || ""} onChange={(e) => handleUpdateDetailInModal(idx, "itemNo", e.target.value)} />
                    </td>
                    <td>
                      <input type="text" className="text-input" style={{ padding: "4px 6px", fontSize: "12px" }} value={row.itemName || ""} onChange={(e) => handleUpdateDetailInModal(idx, "itemName", e.target.value)} />
                    </td>
                    <td>
                      <input type="number" className="text-input" style={{ padding: "4px 6px", fontSize: "12px", width: "60px" }} value={row.qty || ""} onChange={(e) => handleUpdateDetailInModal(idx, "qty", Number(e.target.value))} />
                    </td>
                    <td>
                      <input type="text" className="text-input" style={{ padding: "4px 6px", fontSize: "12px", width: "50px" }} value={row.unit || ""} onChange={(e) => handleUpdateDetailInModal(idx, "unit", e.target.value)} />
                    </td>
                    <td>
                      <input type="number" className="text-input" style={{ padding: "4px 6px", fontSize: "12px", width: "80px" }} value={row.unitPrice || ""} onChange={(e) => handleUpdateDetailInModal(idx, "unitPrice", Number(e.target.value))} />
                    </td>
                    <td style={{ fontWeight: 600 }}>{(row.amount || 0).toLocaleString()}</td>
                    <td>
                      <input type="text" className="text-input" style={{ padding: "4px 6px", fontSize: "12px", width: "60px" }} value={row.whCode || ""} onChange={(e) => handleUpdateDetailInModal(idx, "whCode", e.target.value)} />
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
                    <td colSpan={9} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-4)" }}>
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
        title={editingDetailRow.id ? `編輯明細 — ${editingDetailRow.itemName || ""}` : "新增明細"}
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
            <label>料號</label>
            <input
              type="text"
              className="text-input"
              value={editingDetailRow.itemNo || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, itemNo: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ gridColumn: "span 2" }}>
            <label>品名</label>
            <input
              type="text"
              className="text-input"
              value={editingDetailRow.itemName || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, itemName: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>數量</label>
            <input
              type="number"
              className="text-input"
              value={editingDetailRow.qty || ""}
              onChange={(e) => {
                const qty = Number(e.target.value);
                const price = Number(editingDetailRow.unitPrice || 0);
                setEditingDetailRow({ ...editingDetailRow, qty, amount: qty * price });
              }}
            />
          </div>
          <div className="form-group">
            <label>單位</label>
            <input
              type="text"
              className="text-input"
              value={editingDetailRow.unit || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, unit: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>單價</label>
            <input
              type="number"
              className="text-input"
              value={editingDetailRow.unitPrice || ""}
              onChange={(e) => {
                const price = Number(e.target.value);
                const qty = Number(editingDetailRow.qty || 0);
                setEditingDetailRow({ ...editingDetailRow, unitPrice: price, amount: qty * price });
              }}
            />
          </div>
          <div className="form-group">
            <label>金額</label>
            <input
              type="number"
              className="text-input"
              readOnly
              value={editingDetailRow.amount || 0}
              style={{ background: "var(--bg-hover)", color: "var(--text-muted)" }}
            />
          </div>
          <div className="form-group">
            <label>倉庫</label>
            <input
              type="text"
              className="text-input"
              value={editingDetailRow.whCode || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, whCode: e.target.value })}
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
