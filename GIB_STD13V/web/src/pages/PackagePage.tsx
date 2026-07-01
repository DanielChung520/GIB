import { useState, useMemo } from "react";
import { Modal } from "../components/Modal";
import { useAutoPageSize } from "../hooks/useAutoPageSize";
import { useSort } from "../hooks/useSort";
import { SortableTh } from "../components/SortableTh";

/* ── Master: 包裝主檔 (CIEP_PKG) ── */
interface PackageMaster {
  id: number;
  invNo: string;
  shipTo: string;
  shipToName: string;
  shipToAdd: string;
  billTo: string;
  billToName: string;
  billToAdd: string;
  attn: string;
  tel: string;
  fax: string;
  shipBy: string;
  paymentTerm: string;
  tradeTerm: string;
  etaDate: string;
  keyinDate: string;
  status: string;
  numSum: number;
  combineFg: string;
}

/* ── Detail: 包裝明細 (CIEP_PKG_D) ── */
interface PackageDetail {
  id: number;
  invNo: string;
  line: number;
  bgPrtNo: string;
  groWt: number;
  netWt: number;
  length: number;
  width: number;
  height: number;
  lotId: string;
}

/* ── Mock data generators ── */
const shipByOptions = ["海運", "空運", "陸運", "快遞"];
const tradeTermOptions = ["FOB", "CIF", "EXW", "DDP"];
const paymentTermOptions = ["T/T 30天", "T/T 45天", "T/T 60天", "L/C 90天", "D/P 30天"];
const statusOptions = ["待出貨", "已出貨"];
const custNames = ["瑞儀光電", "台揚科技", "華茂光學", "默克光電", "亞化股份", "群創光電", "友達光電", "穩懋半導體", "日月光半導體", "矽品精密"];
const custAddrs = ["台北市中正區", "新竹市東區", "新北市三重區", "桃園市龜山區", "台中市西屯區", "台南市南科園區", "高雄市楠梓區", "苗栗縣竹南鎮", "雲林縣斗六市", "嘉義縣民雄鄉"];
const attnNames = ["王小明", "李小華", "張大山", "陳美玲", "劉志偉", "黃雅芳", "林建宏", "吳佳琪", "蔡國雄", "楊淑芬"];
const bgPrtNos = ["PRD001", "PRD002", "PRD003", "PRD004", "PRD005", "PRD006", "PRD007", "PRD008", "PRD009", "PRD010"];

function genMockMasters(count: number): PackageMaster[] {
  const masters: PackageMaster[] = [];
  for (let i = 1; i <= count; i++) {
    const custIdx = (i - 1) % custNames.length;
    const attnIdx = (i - 1) % attnNames.length;
    const addrIdx = (i - 1) % custAddrs.length;
    const month = String(((i - 1) % 12) + 1).padStart(2, "0");
    const day = String(((i - 1) % 28) + 1).padStart(2, "0");
    const status = statusOptions[i % statusOptions.length];
    const numSum = (i % 8) + 1;
    masters.push({
      id: i,
      invNo: `INV-${String(2025).slice(2)}${month}${String(i).padStart(3, "0")}`,
      shipTo: `CUST${String(custIdx + 1).padStart(2, "0")}`,
      shipToName: custNames[custIdx],
      shipToAdd: custAddrs[addrIdx],
      billTo: `CUST${String(custIdx + 1).padStart(2, "0")}`,
      billToName: custNames[custIdx],
      billToAdd: custAddrs[addrIdx],
      attn: attnNames[attnIdx],
      tel: `0${(i % 9) + 1}-${String(10000000 + i * 1234).slice(0, 8)}`,
      fax: `0${(i % 9) + 1}-${String(10000000 + i * 5678).slice(0, 8)}`,
      shipBy: shipByOptions[i % shipByOptions.length],
      paymentTerm: paymentTermOptions[i % paymentTermOptions.length],
      tradeTerm: tradeTermOptions[i % tradeTermOptions.length],
      etaDate: `2025-${month}-${day}`,
      keyinDate: `2025-${month}-${String(Math.max(1, Number(day) - 5)).padStart(2, "0")}`,
      status,
      numSum,
      combineFg: i % 3 === 0 ? "Y" : "N",
    });
  }
  return masters;
}

function genMockDetails(count: number, masters: PackageMaster[]): PackageDetail[] {
  const details: PackageDetail[] = [];
  let detailId = 1;
  const detailsPerMaster = Math.ceil(count / masters.length);
  for (const master of masters) {
    const numDetails = Math.max(1, detailsPerMaster + (master.id % 3));
    for (let line = 1; line <= numDetails; line++) {
      const prtIdx = (detailId - 1) % bgPrtNos.length;
      const baseWt = 50 + ((detailId * 17) % 300);
      const length = 60 + ((detailId * 13) % 120);
      const width = 40 + ((detailId * 11) % 80);
      const height = 30 + ((detailId * 7) % 60);
      details.push({
        id: detailId++,
        invNo: master.invNo,
        line,
        bgPrtNo: bgPrtNos[prtIdx],
        groWt: baseWt + 10,
        netWt: baseWt,
        length,
        width,
        height,
        lotId: `LOT${master.invNo.replace(/-/g, "")}_${String(line).padStart(2, "0")}`,
      });
      if (details.length >= count) break;
    }
    if (details.length >= count) break;
  }
  return details;
}

const initialMasters = genMockMasters(30);
const initialDetails = genMockDetails(30, initialMasters);

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);
const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
);

export function PackagePage() {
  const masterPageSize = useAutoPageSize({ layout: "master" });
  const detailPageSize = useAutoPageSize({ layout: "detail" });

  /* ── Data state ── */
  const [masters, setMasters] = useState<PackageMaster[]>(initialMasters);
  const [details, setDetails] = useState<PackageDetail[]>(initialDetails);

  /* ── Master state ── */
  const [masterQuery, setMasterQuery] = useState("");
  const [masterPage, setMasterPage] = useState(1);
  const [selectedMaster, setSelectedMaster] = useState<PackageMaster | null>(null);

  /* ── Detail state ── */
  const [detailQuery, setDetailQuery] = useState("");
  const [detailPage, setDetailPage] = useState(1);

  /* ── Master Modal state ── */
  const [masterModalOpen, setMasterModalOpen] = useState(false);
  const [editingMaster, setEditingMaster] = useState<Partial<PackageMaster>>({});
  const [editingDetails, setEditingDetails] = useState<Partial<PackageDetail>[]>([]);

  /* ── Detail Modal state ── */
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [editingDetailRow, setEditingDetailRow] = useState<Partial<PackageDetail>>({});

  /* ── Filtered masters ── */
  const filteredMasters = useMemo(() => {
    if (!masterQuery.trim()) return masters;
    const q = masterQuery.trim().toLowerCase();
    return masters.filter(
      (d) =>
        d.invNo.toLowerCase().includes(q) ||
        d.shipToName.toLowerCase().includes(q) ||
        d.billToName.toLowerCase().includes(q) ||
        d.shipBy.toLowerCase().includes(q) ||
        d.attn.toLowerCase().includes(q) ||
        d.status.includes(q)
    );
  }, [masterQuery, masters]);

  const { sortedData: sortedMasters, sortField, sortDir, toggleSort } = useSort(filteredMasters, "invNo");

  const masterTotalPages = Math.max(1, Math.ceil(sortedMasters.length / masterPageSize));
  const safeMasterPage = Math.min(masterPage, masterTotalPages);
  const paginatedMasters = useMemo(() => {
    const start = (safeMasterPage - 1) * masterPageSize;
    return sortedMasters.slice(start, start + masterPageSize);
  }, [sortedMasters, safeMasterPage, masterPageSize]);

  /* ── Filtered details for selected master ── */
  const relatedDetails = useMemo(() => {
    if (!selectedMaster) return [];
    let rows = details.filter((d) => d.invNo === selectedMaster.invNo);
    if (detailQuery.trim()) {
      const q = detailQuery.trim().toLowerCase();
      rows = rows.filter(
        (d) =>
          d.bgPrtNo.toLowerCase().includes(q) ||
          d.lotId.toLowerCase().includes(q) ||
          String(d.line).includes(q)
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
  const handleSelectMaster = (item: PackageMaster) => {
    setSelectedMaster(item);
    setDetailPage(1);
    setDetailQuery("");
  };

  const handleAddMaster = () => {
    setEditingMaster({ status: "待出貨", keyinDate: new Date().toISOString().split("T")[0], combineFg: "N", numSum: 1 });
    setEditingDetails([]);
    setMasterModalOpen(true);
  };

  const handleEditMaster = (item: PackageMaster) => {
    setEditingMaster({ ...item });
    setEditingDetails(details.filter((d) => d.invNo === item.invNo));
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
    const nextLine = details.filter((d) => d.invNo === selectedMaster.invNo).length + 1;
    setEditingDetailRow({
      invNo: selectedMaster.invNo,
      line: nextLine,
      groWt: 0,
      netWt: 0,
      length: 0,
      width: 0,
      height: 0,
      lotId: "",
    });
    setDetailModalOpen(true);
  };

  const handleEditDetail = (item: PackageDetail) => {
    setEditingDetailRow({ ...item });
    setDetailModalOpen(true);
  };

  const handleDeleteMaster = (item: PackageMaster) => {
    if (!confirm(`確定刪除包裝主檔 ${item.invNo}？\n此操作將一併刪除 ${details.filter((d) => d.invNo === item.invNo).length} 筆明細。`)) return;
    setMasters((prev) => prev.filter((m) => m.id !== item.id));
    setDetails((prev) => prev.filter((d) => d.invNo !== item.invNo));
    if (selectedMaster?.id === item.id) setSelectedMaster(null);
  };

  const handleDeleteDetail = (item: PackageDetail) => {
    if (!confirm(`確定刪除明細 ${item.line} — ${item.bgPrtNo}？`)) return;
    setDetails((prev) => prev.filter((d) => d.id !== item.id));
  };

  const handleSaveDetail = () => {
    const row = editingDetailRow as PackageDetail;
    if (!row.invNo) return;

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
      { line: prev.length + 1, groWt: 0, netWt: 0, length: 0, width: 0, height: 0, lotId: "" },
    ]);
  };

  const handleRemoveDetailRowInModal = (idx: number) => {
    setEditingDetails((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleUpdateDetailInModal = (idx: number, field: keyof PackageDetail, value: unknown) => {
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
          包裝主檔列表
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋發票號、客戶、運輸方式、聯絡人..."
            value={masterQuery}
            onChange={(e) => { setMasterQuery(e.target.value); setMasterPage(1); }}
            style={{ width: "280px" }}
          />
          <button className="btn-primary" onClick={handleAddMaster}>
            + 新增包裝
          </button>
        </div>
      </div>

      <div className="table-panel" style={{ marginBottom: "var(--space-5)" }}>
        <table className="data-table">
          <thead>
            <tr>
              <SortableTh active={sortField === "invNo"} dir={sortDir} onClick={() => toggleSort("invNo")}>發票號</SortableTh>
              <SortableTh active={sortField === "shipToName"} dir={sortDir} onClick={() => toggleSort("shipToName")}>收貨人</SortableTh>
              <SortableTh active={sortField === "billToName"} dir={sortDir} onClick={() => toggleSort("billToName")}>付款人</SortableTh>
              <SortableTh active={sortField === "attn"} dir={sortDir} onClick={() => toggleSort("attn")}>聯絡人</SortableTh>
              <SortableTh active={sortField === "shipBy"} dir={sortDir} onClick={() => toggleSort("shipBy")}>運輸方式</SortableTh>
              <SortableTh active={sortField === "paymentTerm"} dir={sortDir} onClick={() => toggleSort("paymentTerm")}>付款條件</SortableTh>
              <SortableTh active={sortField === "tradeTerm"} dir={sortDir} onClick={() => toggleSort("tradeTerm")}>貿易條件</SortableTh>
              <SortableTh active={sortField === "etaDate"} dir={sortDir} onClick={() => toggleSort("etaDate")}>預計到港</SortableTh>
              <SortableTh active={sortField === "numSum"} dir={sortDir} onClick={() => toggleSort("numSum")}>件數</SortableTh>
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
                <td style={{ fontWeight: 600 }}>{item.invNo}</td>
                <td>{item.shipToName}</td>
                <td>{item.billToName}</td>
                <td>{item.attn}</td>
                <td>{item.shipBy}</td>
                <td>{item.paymentTerm}</td>
                <td>{item.tradeTerm}</td>
                <td>{item.etaDate}</td>
                <td>{item.numSum}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "2px 8px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 600,
                      background:
                        item.status === "已出貨"
                          ? "rgba(34, 197, 94, 0.15)"
                          : "rgba(245, 158, 11, 0.15)",
                      color:
                        item.status === "已出貨"
                          ? "var(--success)"
                          : "var(--warning)",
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
                <td colSpan={11} style={{ textAlign: "center", color: "var(--text-muted)", padding: "var(--space-6)" }}>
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
          包裝明細
          {selectedMaster && (
            <span style={{ color: "var(--text-muted)", fontWeight: 400, fontSize: "12px", marginLeft: "var(--space-2)" }}>
              — {selectedMaster.invNo}
            </span>
          )}
        </h2>
        <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
          <input
            type="text"
            className="text-input"
            placeholder="搜尋保稅料號、批號、項次..."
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
              <th>保稅料號</th>
              <th>毛重</th>
              <th>淨重</th>
              <th>長</th>
              <th>寬</th>
              <th>高</th>
              <th>批號</th>
              <th style={{ width: "120px" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {paginatedDetails.map((item) => (
              <tr key={item.id}>
                <td>{item.line}</td>
                <td style={{ fontFamily: "var(--font-mono)", fontSize: "12px" }}>{item.bgPrtNo}</td>
                <td>{item.groWt}</td>
                <td>{item.netWt}</td>
                <td>{item.length}</td>
                <td>{item.width}</td>
                <td>{item.height}</td>
                <td>{item.lotId}</td>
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
                  請先點擊上方包裝主檔以查看明細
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
        title={editingMaster.id ? `編輯包裝資料 — ${editingMaster.invNo || ""}` : "新增包裝資料"}
        onClose={handleCloseMasterModal}
      >
        {/* Master form */}
        <div style={{ marginBottom: "var(--space-5)" }}>
          <h3 style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: "var(--space-3)" }}>
            主檔資訊
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
            <div className="form-group">
              <label>發票號</label>
              <input type="text" className="text-input" value={editingMaster.invNo || ""} onChange={(e) => setEditingMaster({ ...editingMaster, invNo: e.target.value })} />
            </div>
            <div className="form-group">
              <label>收貨人代號</label>
              <input type="text" className="text-input" value={editingMaster.shipTo || ""} onChange={(e) => setEditingMaster({ ...editingMaster, shipTo: e.target.value })} />
            </div>
            <div className="form-group">
              <label>收貨人名稱</label>
              <input type="text" className="text-input" value={editingMaster.shipToName || ""} onChange={(e) => setEditingMaster({ ...editingMaster, shipToName: e.target.value })} />
            </div>
            <div className="form-group">
              <label>收貨人地址</label>
              <input type="text" className="text-input" value={editingMaster.shipToAdd || ""} onChange={(e) => setEditingMaster({ ...editingMaster, shipToAdd: e.target.value })} />
            </div>
            <div className="form-group">
              <label>付款人代號</label>
              <input type="text" className="text-input" value={editingMaster.billTo || ""} onChange={(e) => setEditingMaster({ ...editingMaster, billTo: e.target.value })} />
            </div>
            <div className="form-group">
              <label>付款人名稱</label>
              <input type="text" className="text-input" value={editingMaster.billToName || ""} onChange={(e) => setEditingMaster({ ...editingMaster, billToName: e.target.value })} />
            </div>
            <div className="form-group">
              <label>聯絡人</label>
              <input type="text" className="text-input" value={editingMaster.attn || ""} onChange={(e) => setEditingMaster({ ...editingMaster, attn: e.target.value })} />
            </div>
            <div className="form-group">
              <label>電話</label>
              <input type="text" className="text-input" value={editingMaster.tel || ""} onChange={(e) => setEditingMaster({ ...editingMaster, tel: e.target.value })} />
            </div>
            <div className="form-group">
              <label>運輸方式</label>
              <select className="select-input" value={editingMaster.shipBy || "海運"} onChange={(e) => setEditingMaster({ ...editingMaster, shipBy: e.target.value })}>
                <option value="海運">海運</option>
                <option value="空運">空運</option>
                <option value="陸運">陸運</option>
                <option value="快遞">快遞</option>
              </select>
            </div>
            <div className="form-group">
              <label>付款條件</label>
              <input type="text" className="text-input" value={editingMaster.paymentTerm || ""} onChange={(e) => setEditingMaster({ ...editingMaster, paymentTerm: e.target.value })} />
            </div>
            <div className="form-group">
              <label>貿易條件</label>
              <select className="select-input" value={editingMaster.tradeTerm || "FOB"} onChange={(e) => setEditingMaster({ ...editingMaster, tradeTerm: e.target.value })}>
                <option value="FOB">FOB</option>
                <option value="CIF">CIF</option>
                <option value="EXW">EXW</option>
                <option value="DDP">DDP</option>
              </select>
            </div>
            <div className="form-group">
              <label>預計到港日</label>
              <input type="date" className="text-input" value={editingMaster.etaDate || ""} onChange={(e) => setEditingMaster({ ...editingMaster, etaDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label>狀態</label>
              <select className="select-input" value={editingMaster.status || "待出貨"} onChange={(e) => setEditingMaster({ ...editingMaster, status: e.target.value })}>
                <option value="待出貨">待出貨</option>
                <option value="已出貨">已出貨</option>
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
                  <th>保稅料號</th>
                  <th>毛重</th>
                  <th>淨重</th>
                  <th>長</th>
                  <th>寬</th>
                  <th>高</th>
                  <th>批號</th>
                  <th style={{ width: "60px" }}></th>
                </tr>
              </thead>
              <tbody>
                {editingDetails.map((row, idx) => (
                  <tr key={idx}>
                    <td>
                      <input type="number" className="text-input" style={{ padding: "4px 6px", fontSize: "12px" }} value={row.line || idx + 1} onChange={(e) => handleUpdateDetailInModal(idx, "line", Number(e.target.value))} />
                    </td>
                    <td>
                      <input type="text" className="text-input" style={{ padding: "4px 6px", fontSize: "12px" }} value={row.bgPrtNo || ""} onChange={(e) => handleUpdateDetailInModal(idx, "bgPrtNo", e.target.value)} />
                    </td>
                    <td>
                      <input type="number" className="text-input" style={{ padding: "4px 6px", fontSize: "12px", width: "60px" }} value={row.groWt || ""} onChange={(e) => handleUpdateDetailInModal(idx, "groWt", Number(e.target.value))} />
                    </td>
                    <td>
                      <input type="number" className="text-input" style={{ padding: "4px 6px", fontSize: "12px", width: "60px" }} value={row.netWt || ""} onChange={(e) => handleUpdateDetailInModal(idx, "netWt", Number(e.target.value))} />
                    </td>
                    <td>
                      <input type="number" className="text-input" style={{ padding: "4px 6px", fontSize: "12px", width: "60px" }} value={row.length || ""} onChange={(e) => handleUpdateDetailInModal(idx, "length", Number(e.target.value))} />
                    </td>
                    <td>
                      <input type="number" className="text-input" style={{ padding: "4px 6px", fontSize: "12px", width: "60px" }} value={row.width || ""} onChange={(e) => handleUpdateDetailInModal(idx, "width", Number(e.target.value))} />
                    </td>
                    <td>
                      <input type="number" className="text-input" style={{ padding: "4px 6px", fontSize: "12px", width: "60px" }} value={row.height || ""} onChange={(e) => handleUpdateDetailInModal(idx, "height", Number(e.target.value))} />
                    </td>
                    <td>
                      <input type="text" className="text-input" style={{ padding: "4px 6px", fontSize: "12px", width: "100px" }} value={row.lotId || ""} onChange={(e) => handleUpdateDetailInModal(idx, "lotId", e.target.value)} />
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
        title={editingDetailRow.id ? `編輯明細 — ${editingDetailRow.bgPrtNo || ""}` : "新增明細"}
        onClose={handleCloseDetailModal}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
          <div className="form-group">
            <label>項次</label>
            <input
              type="number"
              className="text-input"
              value={editingDetailRow.line || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, line: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>保稅料號</label>
            <input
              type="text"
              className="text-input"
              value={editingDetailRow.bgPrtNo || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, bgPrtNo: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>毛重</label>
            <input
              type="number"
              className="text-input"
              value={editingDetailRow.groWt || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, groWt: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>淨重</label>
            <input
              type="number"
              className="text-input"
              value={editingDetailRow.netWt || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, netWt: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>長</label>
            <input
              type="number"
              className="text-input"
              value={editingDetailRow.length || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, length: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>寬</label>
            <input
              type="number"
              className="text-input"
              value={editingDetailRow.width || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, width: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>高</label>
            <input
              type="number"
              className="text-input"
              value={editingDetailRow.height || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, height: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>批號</label>
            <input
              type="text"
              className="text-input"
              value={editingDetailRow.lotId || ""}
              onChange={(e) => setEditingDetailRow({ ...editingDetailRow, lotId: e.target.value })}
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
