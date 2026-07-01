/**
 * BomAiService — 保稅智能 BOM 核心服務
 * 對應新建頁面 BOM-ai（不取代遺留 13001SGIB_BOM）
 *
 * 功能：
 *   1. 樹狀維護 — PostgreSQL CTE 遞歸查詢
 *   2. 扁平查詢 — 攤平樹狀資料
 *   3. 折合彙總 — 海關核銷試算
 *   4. Where-Used — 反向遞歸
 *   5. 版本比較 — 雙版本 Diff
 *   6. AI 損耗預測 — Phase 1 規則引擎
 */

import type { PgSchemaProvider } from "../providers/pg-schema.js";

export interface BomTreeRequest {
  prtNo: string;
  effectiveDate: string;
  plantId: string;
}

export interface BomTreeItem {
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

export interface CustomsSimulationRequest {
  prtNo: string;
  orderQty: number;
  effectiveDate: string;
}

export interface CustomsSimResult {
  prtNo: string;
  prtDesc: string;
  qtyPer: number;
  scrapRate: number;
  orderQty: number;
  netQty: number;
  deductQty: number;
  convertCode: string;
  convertType: string;
  targetLedger: string;
  note: string;
}

export interface ScrapPredictRequest {
  prtNo: string;
  plantId: string;
  currentRate: number;
}

export interface ScrapPredictResult {
  recommendedRate: number;
  confidence: number;
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  reasoning: string;
}

export class BomAiService {
  constructor(private schema: PgSchemaProvider) {}

  // ═══════════════════════════════════════════
  // 1. 樹狀維護 — PostgreSQL CTE 遞歸查詢
  // ═══════════════════════════════════════════
  async getBomTree(req: BomTreeRequest): Promise<BomTreeItem[]> {
    const rows = await this.schema.query<BomTreeItem>(
      `
      WITH RECURSIVE bom_tree AS (
        -- 根節點：成品主檔 + 第一層子件
        SELECT 
          d."PRT_NO",
          p."PRT_EDESC" AS prt_desc,
          d."BG_PRT_NO1" AS bg_prt_no,
          d."QTY_PER",
          d."QTY_LOSS",
          COALESCE(ai."SCRAP_RATE", 0) AS scrap_rate,
          1 AS level,
          COALESCE(ai."CONVERT_CODE", '01') AS convert_code,
          cc."LOGIC_TYPE" AS convert_type,
          d."BEG_DATE"::text AS beg_date,
          d."END_DATE"::text AS end_date,
          ai."ALT_PRT_NO",
          ai."ALT_RATIO",
          ARRAY[d."PRT_NO"]::varchar[] AS path
        FROM "BND_BOM_M" m
        JOIN "BND_BOM_D" d ON m."PRT_NO" = d."BG_PRT_NO1"
        LEFT JOIN "BND_BOM_D_AI" ai ON (d."PRT_NO" || '-' || d."BG_PRT_NO1") = ai."BOM_D_KEY"
        LEFT JOIN "BND_CONVERT_CODE" cc ON ai."CONVERT_CODE" = cc."CODE"
        LEFT JOIN "BND_PRTMST" p ON d."PRT_NO" = p."PRT_NO"
        WHERE m."PRT_NO" = $1
          AND d."BEG_DATE" <= $2::date
          AND (d."END_DATE" IS NULL OR d."END_DATE" >= $2::date)
        
        UNION ALL
        
        -- 遞歸：找子件的子件
        SELECT 
          d."PRT_NO",
          p."PRT_EDESC" AS prt_desc,
          d."BG_PRT_NO1" AS bg_prt_no,
          bt."QTY_PER" * d."QTY_PER" AS qty_per,
          d."QTY_LOSS",
          COALESCE(ai."SCRAP_RATE", 0) AS scrap_rate,
          bt.level + 1,
          COALESCE(ai."CONVERT_CODE", '01') AS convert_code,
          cc."LOGIC_TYPE" AS convert_type,
          d."BEG_DATE"::text AS beg_date,
          d."END_DATE"::text AS end_date,
          ai."ALT_PRT_NO",
          ai."ALT_RATIO",
          bt.path || d."PRT_NO"
        FROM bom_tree bt
        JOIN "BND_BOM_D" d ON bt."PRT_NO" = d."BG_PRT_NO1"
        LEFT JOIN "BND_BOM_D_AI" ai ON (d."PRT_NO" || '-' || d."BG_PRT_NO1") = ai."BOM_D_KEY"
        LEFT JOIN "BND_CONVERT_CODE" cc ON ai."CONVERT_CODE" = cc."CODE"
        LEFT JOIN "BND_PRTMST" p ON d."PRT_NO" = p."PRT_NO"
        WHERE d."BEG_DATE" <= $2::date
          AND (d."END_DATE" IS NULL OR d."END_DATE" >= $2::date)
          AND NOT d."PRT_NO" = ANY(bt.path)  -- 防循環引用
          AND bt.level < 20  -- 限制最大深度
      )
      SELECT * FROM bom_tree ORDER BY path;
      `,
      [req.prtNo, req.effectiveDate]
    );

    // 將扁平結果轉為樹狀結構
    const items = rows.map((r: any) => this.mapRow(r));
    return this.buildTree(items);
  }

  private mapRow(r: any): BomTreeItem {
    return {
      prtNo: r.PRT_NO ?? r.prt_no ?? "",
      prtDesc: r.prt_desc ?? r.PRT_EDESC ?? "",
      bgPrtNo: r.bg_prt_no ?? r.BG_PRT_NO1 ?? "",
      qtyPer: Number(r.QTY_PER ?? r.qty_per ?? 0),
      qtyLoss: Number(r.QTY_LOSS ?? r.qty_loss ?? 0),
      scrapRate: Number(r.scrap_rate ?? 0),
      level: Number(r.level ?? 0),
      convertCode: r.convert_code ?? "01",
      convertType: r.convert_type ?? "FULL",
      begDate: r.beg_date ?? "",
      endDate: r.end_date ?? null,
      altPrtNo: r.ALT_PRT_NO ?? r.alt_prt_no ?? null,
      altRatio: r.ALT_RATIO ?? r.alt_ratio ? Number(r.ALT_RATIO ?? r.alt_ratio) : null,
    };
  }

  private buildTree(rows: BomTreeItem[]): BomTreeItem[] {
    const map = new Map<string, BomTreeItem>();
    const roots: BomTreeItem[] = [];

    rows.forEach((row) => {
      map.set(row.prtNo, { ...row, children: [] });
    });

    rows.forEach((row) => {
      const node = map.get(row.prtNo)!;
      if (row.bgPrtNo && map.has(row.bgPrtNo)) {
        const parent = map.get(row.bgPrtNo)!;
        parent.children = parent.children || [];
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    });

    return roots;
  }

  // ═══════════════════════════════════════════
  // 2. 折合彙總 — 海關核銷試算
  // ═══════════════════════════════════════════
  async calculateCustomsDeduction(req: CustomsSimulationRequest): Promise<CustomsSimResult[]> {
    const tree = await this.getBomTree({
      prtNo: req.prtNo,
      effectiveDate: req.effectiveDate,
      plantId: "07",
    });

    const results: CustomsSimResult[] = [];

    function walk(items: BomTreeItem[], multiplier = 1) {
      items?.forEach((item) => {
        const netQty = item.qtyPer * multiplier;
        let deductQty = 0;
        let targetLedger = "";
        let note = "";

        switch (item.convertCode) {
          case "01": // 完全折合
            deductQty = netQty * (1 + item.scrapRate / 100) * req.orderQty;
            targetLedger = "保稅原料帳";
            break;
          case "02": // 不予折合
            deductQty = 0;
            targetLedger = "-";
            note = "國產已稅料，不予核銷";
            break;
          case "03": // 替代料
            deductQty = netQty * (1 + item.scrapRate / 100) * req.orderQty;
            targetLedger = `替代料帳（${item.altPrtNo || "?"}）`;
            break;
          case "04": // 副產品
            deductQty = netQty * (item.scrapRate / 100) * req.orderQty;
            targetLedger = "廢料帳";
            note = `可回收 ${deductQty.toFixed(2)}`;
            break;
        }

        results.push({
          prtNo: item.prtNo,
          prtDesc: item.prtDesc,
          qtyPer: item.qtyPer,
          scrapRate: item.scrapRate,
          orderQty: req.orderQty,
          netQty,
          deductQty,
          convertCode: item.convertCode,
          convertType: item.convertType,
          targetLedger,
          note,
        });

        if (item.children) walk(item.children, netQty);
      });
    }

    walk(tree);
    return results;
  }

  // ═══════════════════════════════════════════
  // 3. Where-Used — 反向遞歸查詢
  // ═══════════════════════════════════════════
  async getWhereUsed(prtNo: string, effectiveDate: string): Promise<any[]> {
    return this.schema.query(
      `
      WITH RECURSIVE where_used AS (
        SELECT 
          d."BG_PRT_NO1" AS parent_prt,
          d."PRT_NO" AS child_prt,
          d."QTY_PER",
          1 AS level,
          d."BEG_DATE"::text AS beg_date
        FROM "BND_BOM_D" d
        WHERE d."PRT_NO" = $1
          AND d."BEG_DATE" <= $2::date
          AND (d."END_DATE" IS NULL OR d."END_DATE" >= $2::date)
        
        UNION ALL
        
        SELECT 
          d."BG_PRT_NO1",
          wu.parent_prt,
          d."QTY_PER" * wu."QTY_PER",
          wu.level + 1,
          d."BEG_DATE"::text
        FROM "BND_BOM_D" d
        JOIN where_used wu ON d."PRT_NO" = wu.parent_prt
        WHERE d."BEG_DATE" <= $2::date
          AND (d."END_DATE" IS NULL OR d."END_DATE" >= $2::date)
      )
      SELECT * FROM where_used ORDER BY level DESC;
      `,
      [prtNo, effectiveDate]
    );
  }

  // ═══════════════════════════════════════════
  // 4. AI 損耗預測 — Phase 1: 規則引擎
  // ═══════════════════════════════════════════
  async predictScrapRate(req: ScrapPredictRequest): Promise<ScrapPredictResult> {
    // Phase 1: 基於歷史 6 個月平均 + 季節調整
    const historical = await this.schema.query(
      `
      SELECT 
        AVG("ACTUAL_SCRAP") AS avg_scrap,
        STDDEV("ACTUAL_SCRAP") AS std_scrap,
        COUNT(*) AS sample_count
      FROM "BOM_SCRAP_LOG"
      WHERE "PRT_NO" = $1
        AND "PLANT_ID" = $2
        AND "RECORDED_AT" >= CURRENT_DATE - INTERVAL '6 months'
      `,
      [req.prtNo, req.plantId]
    );

    const avg = Number(historical[0]?.avg_scrap || 5.0);
    const std = Number(historical[0]?.std_scrap || 0.5);
    const count = Number(historical[0]?.sample_count || 0);

    // 季節調整
    const month = new Date().getMonth() + 1;
    const seasonalFactor = month >= 6 && month <= 9 ? 0.3 : 0; // 夏季 +0.3%

    const recommended = Number((avg + seasonalFactor).toFixed(2));
    const confidence = Math.min(0.95, count / 50 + 0.4); // 樣本數越多信心越高

    // 風險評估：與海關核定上限比較
    const customsMax = await this.schema.query(
      `SELECT "SCRAP_RATE" FROM "BND_BOM_D_AI" WHERE "BOM_D_KEY" LIKE $1 LIMIT 1`,
      [`${req.prtNo}-%`]
    );

    const maxRate = Number(customsMax[0]?.scrap_rate || 10.0);
    let riskLevel: "LOW" | "MEDIUM" | "HIGH" = "LOW";
    if (recommended > maxRate * 0.95) riskLevel = "HIGH";
    else if (recommended > maxRate * 0.85) riskLevel = "MEDIUM";

    return {
      recommendedRate: recommended,
      confidence,
      riskLevel,
      reasoning: `根據近 ${count} 筆歷史數據，實際損耗率平均為 ${avg}%。${
        seasonalFactor > 0 ? "夏季高溫高溼，建議增加 0.3% 緩衝。" : ""
      }海關核定上限為 ${maxRate}%，建議設定 ${recommended}% 以預留盤點緩衝。`,
    };
  }

  // ═══════════════════════════════════════════
  // 5. 版本比較 — 雙版本資料載入
  // ═══════════════════════════════════════════
  async getBomVersion(prtNo: string, versionDate: string): Promise<BomTreeItem[]> {
    return this.getBomTree({ prtNo, effectiveDate: versionDate, plantId: "07" });
  }
}
