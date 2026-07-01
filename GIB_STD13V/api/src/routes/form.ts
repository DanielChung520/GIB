import { Router } from "express";
import type { FormService } from "../services/form-service";

export function formRoutes(svc: FormService) {
  const router = Router();

  // GET  /api/gib/:table          — 列表
  // GET  /api/gib/:table/:keyCol/:keyVal  — 單筆
  // POST /api/gib/:table          — 新增
  // PATCH /api/gib/:table/:keyCol/:keyVal — 更新
  // DELETE /api/gib/:table/:keyCol/:keyVal — 刪除

  router.get("/:table", async (req, res) => {
    const rows = await svc.list(req.params.table);
    res.json(rows);
  });

  router.get("/:table/:keyColumn/:keyValue", async (req, res) => {
    const row = await svc.getByKey(req.params.table, req.params.keyColumn, req.params.keyValue);
    if (!row) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(row);
  });

  router.post("/:table", async (req, res) => {
    await svc.create(req.params.table, req.body);
    res.status(201).json({ success: true });
  });

  router.patch("/:table/:keyColumn/:keyValue", async (req, res) => {
    await svc.update(req.params.table, req.params.keyColumn, req.params.keyValue, req.body);
    res.json({ success: true });
  });

  router.delete("/:table/:keyColumn/:keyValue", async (req, res) => {
    await svc.delete(req.params.table, req.params.keyColumn, req.params.keyValue);
    res.json({ success: true });
  });

  // GET /api/gib/:table/schema — 回傳表格欄位定義
  router.get("/:table/schema", async (req, res) => {
    const table = await svc.getTable(req.params.table);
    if (!table) {
      res.status(404).json({ error: "Table not found in schema" });
      return;
    }
    res.json(table);
  });

  return router;
}
