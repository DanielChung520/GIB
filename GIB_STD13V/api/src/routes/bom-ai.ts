/**
 * BomAi Routes — /api/gib/bom-ai/*
 * 保稅智能 BOM 工作站 API
 */

import { Router } from "express";
import type { BomAiService } from "../services/bom-ai-service.js";

export function bomAiRoutes(svc: BomAiService) {
  const router = Router();

  // POST /api/gib/bom-ai/tree — 樹狀維護
  router.post("/tree", async (req, res) => {
    try {
      const tree = await svc.getBomTree(req.body);
      res.json(tree);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // POST /api/gib/bom-ai/customs-deduction — 折合彙總 / 海關核銷試算
  router.post("/customs-deduction", async (req, res) => {
    try {
      const result = await svc.calculateCustomsDeduction(req.body);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // GET /api/gib/bom-ai/where-used?prtNo=XXX&date=YYYY-MM-DD
  router.get("/where-used", async (req, res) => {
    try {
      const { prtNo, date } = req.query;
      if (!prtNo || !date) {
        res.status(400).json({ error: "缺少 prtNo 或 date 參數" });
        return;
      }
      const result = await svc.getWhereUsed(String(prtNo), String(date));
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // POST /api/gib/bom-ai/ai-scrap-predict — AI 損耗預測
  router.post("/ai-scrap-predict", async (req, res) => {
    try {
      const result = await svc.predictScrapRate(req.body);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // GET /api/gib/bom-ai/version?prtNo=XXX&date=YYYY-MM-DD
  router.get("/version", async (req, res) => {
    try {
      const { prtNo, date } = req.query;
      if (!prtNo || !date) {
        res.status(400).json({ error: "缺少 prtNo 或 date 參數" });
        return;
      }
      const result = await svc.getBomVersion(String(prtNo), String(date));
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  return router;
}
