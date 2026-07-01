// src/pages/BomAiPage.tsx
// BOM-ai — 保稅智能 BOM 工作站（六模式單頁面）
// 定位：新建頁面，不取代遺留 13001SGIB_BOM

import { useState, useMemo, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiGet, apiPost } from "../api/config";
import { Graph, treeToGraphData } from "@antv/g6";
import "../components/BomTreeNode";
import { CONVERT_LABELS, GREY_COLOR } from "../components/BomTreeNode";

// ── 模式定義 ──
type ViewMode = "tree" | "flat" | "rollup" | "whereUsed" | "diff" | "aiScrap";

interface BomTreeItem {
  prtNo: string;
  prtDesc: string;
  bgPrtNo: string;
  qtyPer: number;
  qtyLoss: number;
  scrapRate: number;
  level: number;
  convertCode: string;
  convertType: string;
  begDate: string;
  endDate: string | null;
  altPrtNo: string | null;
  altRatio: number | null;
  children?: BomTreeItem[];
}

const MODES: { key: ViewMode; label: string; icon: string }[] = [
  { key: "tree", label: "樹狀維護", icon: "🌳" },
  { key: "flat", label: "扁平查詢", icon: "📋" },
  { key: "rollup", label: "折合彙總", icon: "📊" },
  { key: "whereUsed", label: "Where-Used", icon: "🔍" },
  { key: "diff", label: "版本比較", icon: "⚖️" },
  { key: "aiScrap", label: "智慧損耗", icon: "🤖" },
];

function toG6Tree(items: BomTreeItem[]): any[] {
  return items.map((item) => ({
    id: item.prtNo,
    name: item.prtNo,
    sub: item.prtDesc,
    label: `×${item.qtyPer} 損耗${item.scrapRate}%`,
    currency: CONVERT_LABELS[item.convertCode] ?? "",
    status: item.convertCode,
    rate: item.scrapRate / 100,
    children: item.children?.length ? toG6Tree(item.children) : undefined,
  }));
}

export function BomAiPage() {
  const [prtNo, setPrtNo] = useState("PRT-001");
  const [effectiveDate, setEffectiveDate] = useState("2024-06-30");
  const [plantId, setPlantId] = useState("07");
  const [viewMode, setViewMode] = useState<ViewMode>("tree");

  const { data: bomTree, isLoading } = useQuery({
    queryKey: ["bom-ai", prtNo, effectiveDate, plantId],
    queryFn: () =>
      apiPost<any[]>("/gib/bom-ai/tree", {
        prtNo,
        effectiveDate,
        plantId,
      }),
    enabled: !!prtNo,
  });

  const [orderQty, setOrderQty] = useState(100);
  const [verA, setVerA] = useState("2024-01-01");
  const [verB, setVerB] = useState("2024-06-01");

  return (
    <div className="bom-ai-page">
      <div className="bom-ai-toolbar">
        <div className="bom-ai-toolbar-group">
          <label>成品料號</label>
          <input
            className="text-input"
            value={prtNo}
            onChange={(e) => setPrtNo(e.target.value)}
            placeholder="輸入 PRT_NO"
          />
        </div>
        <div className="bom-ai-toolbar-group">
          <label>生效日期</label>
          <input
            className="text-input"
            type="date"
            value={effectiveDate}
            onChange={(e) => setEffectiveDate(e.target.value)}
          />
        </div>
        <div className="bom-ai-toolbar-group">
          <label>廠別</label>
          <select
            className="select-input"
            value={plantId}
            onChange={(e) => setPlantId(e.target.value)}
          >
            <option value="07">07廠</option>
            <option value="10">10廠</option>
            <option value="11">11廠</option>
            <option value="13">13廠</option>
          </select>
        </div>
        <div className="bom-ai-mode-tabs">
          {MODES.map((m) => (
            <button
              key={m.key}
              className={`bom-ai-tab ${viewMode === m.key ? "active" : ""}`}
              onClick={() => setViewMode(m.key)}
            >
              <span className="tab-icon">{m.icon}</span>
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bom-ai-content">
        {viewMode === "tree" && <TreeMode data={bomTree ?? []} loading={isLoading} />}
        {viewMode === "flat" && <FlatMode data={bomTree ?? []} loading={isLoading} />}
        {viewMode === "rollup" && <RollupMode data={bomTree ?? []} orderQty={orderQty} onQtyChange={setOrderQty} />}
        {viewMode === "whereUsed" && <WhereUsedMode prtNo={prtNo} effectiveDate={effectiveDate} />}
        {viewMode === "diff" && <DiffMode verA={verA} verB={verB} onVerAChange={setVerA} onVerBChange={setVerB} />}
        {viewMode === "aiScrap" && <AiScrapMode prtNo={prtNo} plantId={plantId} />}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// 模式 1: 🌳 樹狀維護 (G6 TreeGraph)
// ═══════════════════════════════════════════
function TreeMode({ data, loading }: { data: BomTreeItem[]; loading: boolean }) {
  const [selectedRow, setSelectedRow] = useState<BomTreeItem | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const allRows = useMemo(() => {
    const rows: BomTreeItem[] = [];
    function collect(items: BomTreeItem[]) {
      items.forEach((item) => {
        rows.push(item);
        if (item.children) collect(item.children);
      });
    }
    collect(data);
    return rows;
  }, [data]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !data.length) return;

    const treeNodes = toG6Tree(data);
    const treeInput =
      treeNodes.length === 1
        ? treeNodes[0]
        : { id: "__root__", name: "BOM 結構", label: "", status: "DI", children: treeNodes };

    const graph = new Graph({
      container,
      autoFit: "view",
      padding: [10, 20, 10, 20],
      data: treeToGraphData(treeInput, {
        getNodeData: (datum: any, depth: number) => {
          if (!datum.style) datum.style = {};
          datum.style.collapsed = depth >= 2;
          if (!datum.children) return datum;
          const { children, ...restDatum } = datum;
          return { ...restDatum, children: children.map((child: any) => child.id) };
        },
      }),
      node: {
        type: "bom-tree-node",
        style: {
          size: [202, 60],
          ports: [{ placement: "left" }, { placement: "right" }],
          radius: 4,
        },
        state: {
          selected: {
            lineWidth: 2,
            shadowBlur: 10,
          },
        },
      },
      edge: {
        type: "cubic-horizontal",
        style: {
          stroke: GREY_COLOR,
        },
      },
      layout: {
        type: "indented",
        direction: "LR",
        dropCap: false,
        indent: 300,
        getHeight: () => 60,
        preLayout: false,
      },
      behaviors: ["zoom-canvas", "drag-canvas"],
    });

    graph.on("node:click", (event: any) => {
      const id = event.target?.id;
      if (!id || id === "__root__") return;
      try { graph.focusElement(id, { duration: 500 }); } catch {}
      const row = allRows.find((r) => r.prtNo === id);
      if (row) setSelectedRow(row);
    });

    graph.render();

    return () => {
      graph.destroy();
    };
  }, [data, allRows]);

  if (loading) return <Skeleton rows={6} />;
  if (!data.length) return <EmptyState icon="🌳" message="無資料，請輸入成品料號" />;

  return (
    <div className="bom-ai-tree-layout bom-ai-two-col">
      {/* 左：G6 樹狀導航 (60%) */}
      <div className="bom-ai-tree-panel">
        <div className="bom-ai-panel-header">成品結構</div>
        <div ref={containerRef} className="bom-ai-g6-container" />
      </div>

      {/* 右：詳細面板 (40%) */}
      <div className="bom-ai-detail-panel">
        <div className="bom-ai-panel-header">詳細資料</div>
        <div className="bom-ai-detail-body">
          {selectedRow ? (
            <>
              <div className="bom-ai-detail-grid">
                <div className="bom-ai-detail-field full">
                  <span className="field-label">料號</span>
                  <span className="field-value mono">{selectedRow.prtNo}</span>
                </div>
                <div className="bom-ai-detail-field full">
                  <span className="field-label">品名</span>
                  <span className="field-value">{selectedRow.prtDesc}</span>
                </div>
                <div className="bom-ai-detail-field">
                  <span className="field-label">父階</span>
                  <span className="field-value mono">{selectedRow.bgPrtNo}</span>
                </div>
                <div className="bom-ai-detail-field">
                  <span className="field-label">層級</span>
                  <span className="field-value">{selectedRow.level}</span>
                </div>
                <div className="bom-ai-detail-field">
                  <span className="field-label">用量</span>
                  <span className="field-value">{selectedRow.qtyPer}</span>
                </div>
                <div className="bom-ai-detail-field">
                  <span className="field-label">損耗率</span>
                  <span className="field-value">{selectedRow.scrapRate}%</span>
                </div>
                <div className="bom-ai-detail-field">
                  <span className="field-label">折合數碼</span>
                  <ConvertTag code={selectedRow.convertCode} />
                </div>
                <div className="bom-ai-detail-field">
                  <span className="field-label">生效日</span>
                  <span className="field-value">{selectedRow.begDate}</span>
                </div>
                {selectedRow.endDate && (
                  <div className="bom-ai-detail-field">
                    <span className="field-label">失效日</span>
                    <span className="field-value">{selectedRow.endDate}</span>
                  </div>
                )}
                {selectedRow.altPrtNo && (
                  <div className="bom-ai-detail-field full">
                    <span className="field-label">替代料</span>
                    <span className="field-value mono">
                      {selectedRow.altPrtNo}
                      {selectedRow.altRatio && ` (比例 ${selectedRow.altRatio})`}
                    </span>
                  </div>
                )}
              </div>
              <div className="bom-ai-ai-suggestion">
                <div className="ai-header">🤖 AI 建議</div>
                <div className="ai-row">
                  <span>損耗率</span>
                  <strong>{selectedRow.scrapRate}%</strong>
                </div>
                <div className="ai-row">
                  <span>風險等級</span>
                  <strong>LOW 🟢</strong>
                </div>
              </div>
            </>
          ) : (
            <div className="bom-ai-empty">
              <span className="empty-icon">👈</span>
              <span>點選樹狀節點或表格列查看詳細</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// 模式 2: 📋 扁平查詢
// ═══════════════════════════════════════════
function FlatMode({ data, loading }: { data: BomTreeItem[]; loading: boolean }) {
  const flat = useMemo(() => {
    const result: (BomTreeItem & { parentPrt: string })[] = [];
    function flatten(items: BomTreeItem[], parent?: string) {
      items?.forEach((item) => {
        result.push({ ...item, parentPrt: parent || "" });
        if (item.children) flatten(item.children, item.prtNo);
      });
    }
    flatten(data);
    return result;
  }, [data]);

  if (loading) return <Skeleton rows={6} />;

  return (
    <div className="panel-fade">
      <div className="panel-header">
        <div>
          <h1 className="panel-title">扁平查詢</h1>
          <p className="panel-subtitle">共 {flat.length} 筆</p>
        </div>
      </div>
      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>料號</th>
              <th>品名</th>
              <th>父成品</th>
              <th>用量</th>
              <th>折合數碼</th>
            </tr>
          </thead>
          <tbody>
            {flat.map((row, i) => (
              <tr key={i}>
                <td
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                >
                  {row.prtNo}
                </td>
                <td>{row.prtDesc}</td>
                <td style={{ fontFamily: "var(--font-mono)", fontSize: "12px" }}>
                  {row.parentPrt || "-"}
                </td>
                <td>{row.qtyPer}</td>
                <td>
                  <ConvertTag code={row.convertCode} />
                </td>
              </tr>
            ))}
            {flat.length === 0 && (
              <tr>
                <td
                  colSpan={5}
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
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// 模式 3: 📊 折合彙總（海關核銷核心）
// ═══════════════════════════════════════════
function RollupMode({
  data,
  orderQty,
  onQtyChange,
}: {
  data: BomTreeItem[];
  orderQty: number;
  onQtyChange: (n: number) => void;
}) {
  const result = useMemo(() => {
    if (!data?.length) return [];
    const flat: any[] = [];
    function walk(items: BomTreeItem[], multiplier = 1) {
      items?.forEach((item) => {
        const netQty = item.qtyPer * multiplier;
        let deductQty = 0;
        let target = "";
        let note = "";

        switch (item.convertCode) {
          case "01":
            deductQty = netQty * (1 + (item.scrapRate || 0) / 100) * orderQty;
            target = "保稅原料帳";
            break;
          case "02":
            deductQty = 0;
            target = "-";
            note = "國產已稅料，不予核銷";
            break;
          case "03":
            deductQty = netQty * (1 + (item.scrapRate || 0) / 100) * orderQty;
            target = `替代料帳（${item.altPrtNo || "?"}）`;
            break;
          case "04":
            deductQty = netQty * ((item.scrapRate || 0) / 100) * orderQty;
            target = "廢料帳";
            note = `可回收 ${deductQty.toFixed(2)}`;
            break;
        }

        flat.push({ ...item, netQty, deductQty, target, note });

        if (item.children) walk(item.children, netQty);
      });
    }
    walk(data);
    return flat;
  }, [data, orderQty]);

  const totalDeduct = result.reduce((s, r) => s + (r.deductQty || 0), 0);

  return (
    <div className="panel-fade">
      <div className="panel-header">
        <div>
          <h1 className="panel-title">折合彙總</h1>
          <p className="panel-subtitle">海關核銷試算</p>
        </div>
      </div>

      <div className="bom-ai-rollup-toolbar">
        <div className="qty-input">
          <label>出口數量</label>
          <input
            className="text-input"
            type="number"
            value={orderQty}
            onChange={(e) => onQtyChange(Number(e.target.value))}
          />
          <span>PCS</span>
        </div>
        <button className="btn-primary">📊 執行折合試算</button>
        <button className="btn-secondary">📥 匯出核銷報表</button>
      </div>

      <div className="bom-ai-summary-bar">
        <span>
          試算摘要：出口 <strong>{orderQty}</strong> PCS → 總核銷量{" "}
          <strong>{totalDeduct.toFixed(2)}</strong>（含損耗）
        </span>
      </div>

      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>料號</th>
              <th>品名</th>
              <th>單位用量</th>
              <th>損耗率</th>
              <th>應扣數量</th>
              <th>折合數碼</th>
              <th>核銷目標</th>
              <th>備註</th>
            </tr>
          </thead>
          <tbody>
            {result.map((row, i) => (
              <tr key={i}>
                <td
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                >
                  {row.prtNo}
                </td>
                <td>{row.prtDesc}</td>
                <td>{row.qtyPer}</td>
                <td>{row.scrapRate}%</td>
                <td
                  style={{
                    fontWeight: 700,
                    color: row.deductQty > 0 ? "var(--danger)" : "var(--text-muted)",
                  }}
                >
                  {row.deductQty > 0 ? row.deductQty.toFixed(2) : "0"}
                </td>
                <td>
                  <ConvertTag code={row.convertCode} />
                </td>
                <td>{row.target}</td>
                <td style={{ color: "var(--text-muted)" }}>{row.note}</td>
              </tr>
            ))}
            {result.length === 0 && (
              <tr>
                <td
                  colSpan={8}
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
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// 模式 4: 🔍 Where-Used
// ═══════════════════════════════════════════
function WhereUsedMode({ prtNo, effectiveDate }: { prtNo: string; effectiveDate: string }) {
  const { data } = useQuery<any[]>({
    queryKey: ["bom-where-used", prtNo, effectiveDate],
    queryFn: () => apiGet(`/gib/bom-ai/where-used?prtNo=${prtNo}&date=${effectiveDate}`),
    enabled: !!prtNo,
  });

  return (
    <div className="panel-fade">
      <div className="panel-header">
        <div>
          <h1 className="panel-title">Where-Used</h1>
          <p className="panel-subtitle">「{prtNo}」被哪些成品使用</p>
        </div>
      </div>
      <div className="table-panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>層級</th>
              <th>父成品</th>
              <th>用量</th>
              <th>生效日</th>
            </tr>
          </thead>
          <tbody>
            {data?.map((row: any, i: number) => (
              <tr key={i}>
                <td>{row.level}</td>
                <td style={{ fontFamily: "var(--font-mono)", fontSize: "12px" }}>
                  {row.parent_prt ?? row.parentPrt}
                </td>
                <td>{row.QTY_PER ?? row.qtyPer}</td>
                <td>{row.beg_date ?? row.begDate}</td>
              </tr>
            ))}
            {(!data || data.length === 0) && (
              <tr>
                <td
                  colSpan={4}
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
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// 模式 5: ⚖️ 版本比較
// ═══════════════════════════════════════════
function DiffMode({ verA, verB, onVerAChange, onVerBChange }: any) {
  return (
    <div className="panel-fade">
      <div className="panel-header">
        <div>
          <h1 className="panel-title">版本比較</h1>
          <p className="panel-subtitle">雙版本 Diff</p>
        </div>
      </div>
      <div className="bom-ai-rollup-toolbar">
        <div className="bom-ai-toolbar-group">
          <label>版本 A</label>
          <input
            className="text-input"
            type="date"
            value={verA}
            onChange={(e) => onVerAChange(e.target.value)}
          />
        </div>
        <div className="bom-ai-toolbar-group">
          <label>版本 B</label>
          <input
            className="text-input"
            type="date"
            value={verB}
            onChange={(e) => onVerBChange(e.target.value)}
          />
        </div>
        <button className="btn-primary">⚖️ 執行 Diff</button>
      </div>
      <div className="bom-ai-diff-layout">
        <div className="bom-ai-diff-panel">
          <h4>版本 A ({verA})</h4>
          <p style={{ color: "var(--text-muted)" }}>載入中...</p>
        </div>
        <div className="bom-ai-diff-panel">
          <h4>版本 B ({verB})</h4>
          <p style={{ color: "var(--text-muted)" }}>載入中...</p>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// 模式 6: 🤖 智慧損耗試算（AI 核心）
// ═══════════════════════════════════════════
function AiScrapMode({ prtNo, plantId }: { prtNo: string; plantId: string }) {
  const [currentRate, setCurrentRate] = useState(5.0);
  const [aiResult, setAiResult] = useState<any>(null);

  const handlePredict = async () => {
    const res = await apiPost("/gib/bom-ai/ai-scrap-predict", {
      prtNo,
      plantId,
      currentRate,
    });
    setAiResult(res);
  };

  return (
    <div className="panel-fade" style={{ maxWidth: "800px" }}>
      <div className="panel-header">
        <div>
          <h1 className="panel-title">🤖 AI 智慧損耗試算</h1>
          <p className="panel-subtitle">根據歷史數據與海關盤點紀錄推薦最適損耗率</p>
        </div>
      </div>

      <div className="bom-ai-rollup-toolbar">
        <div className="qty-input">
          <label>當前設定損耗率</label>
          <input
            className="text-input"
            type="number"
            step="0.1"
            value={currentRate}
            onChange={(e) => setCurrentRate(Number(e.target.value))}
          />
          <span>%</span>
        </div>
        <button className="btn-primary" onClick={handlePredict}>
          🤖 AI 分析
        </button>
      </div>

      {aiResult && (
        <div className="bom-ai-ai-result">
          <div className="bom-ai-ai-result-header">
            <span style={{ fontSize: "24px" }}>🤖</span>
            <h4>AI 分析結果</h4>
          </div>

          <div className="bom-ai-metric-grid">
            <div className="bom-ai-metric-card">
              <div className="metric-label">建議損耗率</div>
              <div className="metric-value accent">{aiResult.recommendedRate}%</div>
            </div>
            <div className="bom-ai-metric-card">
              <div className="metric-label">信心度</div>
              <div className="metric-value success">
                {(aiResult.confidence * 100).toFixed(0)}%
              </div>
            </div>
            <div className="bom-ai-metric-card">
              <div className="metric-label">風險等級</div>
              <div
                className={`metric-value ${aiResult.riskLevel === "LOW" ? "success" : "warning"}`}
              >
                {aiResult.riskLevel} {aiResult.riskLevel === "LOW" ? "🟢" : "🟡"}
              </div>
            </div>
          </div>

          <div className="bom-ai-reasoning">
            <strong>分析依據：</strong>
            <p style={{ margin: "var(--space-2) 0" }}>{aiResult.reasoning}</p>
          </div>

          <div style={{ marginTop: "var(--space-4)", display: "flex", gap: "var(--space-2)" }}>
            <button
              className="btn-primary"
              onClick={() => setCurrentRate(aiResult.recommendedRate)}
            >
              ✅ 採用建議 ({aiResult.recommendedRate}%)
            </button>
            <button className="btn-secondary">🔄 重新試算</button>
            <button className="btn-secondary">📊 查看相似案例</button>
          </div>
        </div>
      )}

      {!aiResult && (
        <div className="bom-ai-empty" style={{ height: "auto", padding: "var(--space-6)" }}>
          <span className="empty-icon">🤖</span>
          <span>點選「🤖 AI 分析」按鈕，系統將根據歷史生產數據與海關盤點紀錄，為您推薦最適損耗率。</span>
          <span style={{ fontSize: "12px" }}>
            Phase 1 採用規則引擎（無需 ML 模型），根據近 6 個月歷史平均 + 季節調整係數計算。
          </span>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════
// 共用元件
// ═══════════════════════════════════════════
function ConvertTag({ code }: { code: string }) {
  const label = CONVERT_LABELS[code] || code;
  return <span className={`bom-ai-convert-tag c-${code}`}>{label}</span>;
}

function Skeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="bom-ai-skeleton">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="bom-ai-skeleton-row">
          <div className="bom-ai-skeleton-bar short" />
          <div className="bom-ai-skeleton-bar medium" />
          <div className="bom-ai-skeleton-bar long" />
          <div className="bom-ai-skeleton-bar short" />
          <div className="bom-ai-skeleton-bar full" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ icon = "📭", message = "無資料" }: { icon?: string; message?: string }) {
  return (
    <div className="bom-ai-empty">
      <span className="empty-icon">{icon}</span>
      <span>{message}</span>
    </div>
  );
}
