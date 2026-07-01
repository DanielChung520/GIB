#!/usr/bin/env python3
"""
trigger_to_ts.py — Oracle Forms Trigger → React/TS + PostgreSQL 半自動轉譯器

使用方式:
    python3 scripts/trigger_to_ts.py <form_name> [--output-dir <dir>]

範例:
    python3 scripts/trigger_to_ts.py 07001SDIS_DPA
    python3 scripts/trigger_to_ts.py 07001SDIS_DPA --output-dir ./triggers_out

流程:
    1. 讀取 fmb_extracted/<form_name>.json
    2. 解析 triggers / procedures / functions / sql_selects
    3. 依據 TRIGGER_MIGRATION_GUIDE.md 映射表，產出:
       - trigger_tasks/<form_name>_tasks.json   (任務卡，標記待人工補全)
       - web/src/triggers/<form_name>.ts        (前端 React useEffect + validation)
       - api/src/triggers/<form_name>.sql        (PostgreSQL BEFORE/AFTER trigger)

限制:
    - 只能從二進位提取 Trigger 名稱，無法提取 PL/SQL 代碼體
    - 產出的是「骨架 + 推導邏輯」，需人工補充後方可使用
"""

import json
import re
import sys
from pathlib import Path

# ── Trigger 映射表（Oracle → 目標層 + 模板）──
TRIGGER_MAP = {
    # 表單層級
    "PRE-FORM":        {"layer": "frontend", "hook": "useEffect_init",       "desc": "表單初始化：載入期別、設定預設值、檢查權限"},
    "POST-FORM":       {"layer": "frontend", "hook": "useEffect_cleanup",    "desc": "表單關閉前清理"},
    "WHEN-NEW-FORM-INSTANCE": {"layer": "frontend", "hook": "mount", "desc": "新表單實例"},
    "ON-ERROR":        {"layer": "frontend", "hook": "error_boundary",       "desc": "錯誤處理：try/catch + Toast"},
    "ON-MESSAGE":      {"layer": "frontend", "hook": "toast",                "desc": "訊息通知"},
    "KEY-EXIT":        {"layer": "frontend", "hook": "beforeunload",         "desc": "離開確認"},
    "KEY-CLRFRM":      {"layer": "frontend", "hook": "form_reset",           "desc": "清除表單"},

    # Block 層級
    "PRE-BLOCK":       {"layer": "frontend", "hook": "useEffect_block",      "desc": "進入 Block 前"},
    "POST-BLOCK":      {"layer": "frontend", "hook": "useEffect_block_cleanup", "desc": "離開 Block 後"},
    "WHEN-NEW-BLOCK-INSTANCE": {"layer": "frontend", "hook": "mount", "desc": "新 Block"},
    "PRE-QUERY":       {"layer": "frontend", "hook": "query_params",         "desc": "查詢前設定條件"},
    "POST-QUERY":      {"layer": "frontend", "hook": "useEffect_format",     "desc": "查詢後資料格式化"},
    "ON-LOCK":         {"layer": "backend",  "hook": "optimistic_lock",      "desc": "記錄鎖定"},

    # 記錄層級
    "PRE-RECORD":      {"layer": "backend",  "hook": "before_op",            "desc": "進入記錄前"},
    "POST-RECORD":     {"layer": "backend",  "hook": "after_op",             "desc": "離開記錄後"},
    "WHEN-NEW-RECORD-INSTANCE": {"layer": "frontend", "hook": "modal_open", "desc": "新增記錄 Modal"},
    "PRE-INSERT":      {"layer": "all",      "hook": "validate_insert",      "desc": "插入前驗證"},
    "POST-INSERT":     {"layer": "backend",  "hook": "after_insert",         "desc": "插入後通知/刷新"},
    "PRE-UPDATE":      {"layer": "all",      "hook": "validate_update",      "desc": "更新前驗證"},
    "POST-UPDATE":     {"layer": "backend",  "hook": "after_update",         "desc": "更新後通知/刷新"},
    "PRE-DELETE":      {"layer": "all",      "hook": "validate_delete",      "desc": "刪除前檢查"},
    "POST-DELETE":     {"layer": "backend",  "hook": "after_delete",         "desc": "刪除後通知/刷新"},
    "KEY-DELREC":      {"layer": "frontend", "hook": "delete_button",        "desc": "刪除快捷鍵"},
    "KEY-ENTQRY":      {"layer": "frontend", "hook": "query_mode",           "desc": "進入查詢模式"},
    "KEY-EXEQRY":      {"layer": "frontend", "hook": "execute_query",        "desc": "執行查詢"},

    # Item 層級
    "WHEN-VALIDATE-ITEM": {"layer": "all",   "hook": "field_validation",     "desc": "欄位驗證：格式、必填、業務規則"},
    "WHEN-BUTTON-PRESSED": {"layer": "frontend", "hook": "onClick",         "desc": "按鈕點擊"},
    "WHEN-CHECKBOX-CHANGED": {"layer": "frontend", "hook": "onChange",      "desc": "核取方塊變更"},
    "WHEN-MOUSE-CLICK": {"layer": "frontend", "hook": "onClick",           "desc": "滑鼠點擊"},
    "WHEN-MOUSE-DOUBLECLICK": {"layer": "frontend", "hook": "onDoubleClick", "desc": "雙擊"},
    "WHEN-RADIO-CHANGED": {"layer": "frontend", "hook": "onChange",         "desc": "Radio 變更"},
    "WHEN-LIST-CHANGED": {"layer": "frontend", "hook": "onChange",          "desc": "List 變更"},
    "WHEN-TAB-PAGE-CHANGED": {"layer": "frontend", "hook": "onChange",       "desc": "Tab 切換"},
    "WHEN-TIMER-EXPIRED": {"layer": "frontend", "hook": "setInterval",       "desc": "計時器"},
    "ON-POPUP-DETAILS": {"layer": "frontend", "hook": "lov_modal",          "desc": "LOV 彈出"},
}


def normalize_trigger_name(name: str) -> str:
    """將提取的 Trigger 名稱正規化（補全後綴）。"""
    name = name.strip().upper()
    # 補全常見縮寫
    if name == "WHEN-BUTTON":
        return "WHEN-BUTTON-PRESSED"
    if name == "WHEN-CHECKBOX":
        return "WHEN-CHECKBOX-CHANGED"
    if name == "WHEN-MOUSE":
        return "WHEN-MOUSE-CLICK"
    if name == "WHEN-NEW":
        return "WHEN-NEW-RECORD-INSTANCE"
    if name == "WHEN-TAB":
        return "WHEN-TAB-PAGE-CHANGED"
    if name == "WHEN-WINDOW":
        return "WHEN-WINDOW-ACTIVATED"
    if name == "WHEN-VALIDATE":
        return "WHEN-VALIDATE-ITEM"
    return name


def infer_business_logic(trigger_name: str, sql_selects: list, items: list, tables: list) -> str:
    """依 Trigger 名稱 + SQL + 欄位名稱，推導業務邏輯。"""
    name = normalize_trigger_name(trigger_name)
    desc = TRIGGER_MAP.get(name, {}).get("desc", "未知 Trigger")
    clues = []

    # 依 SQL 推導
    for sql in sql_selects:
        sql_upper = sql.upper()
        if "BND_DIS_PERIOD" in sql_upper and "ID" in sql_upper:
            clues.append("可能載入期別列表")
        if "NVL(CLOSE_FLAG" in sql_upper:
            clues.append("檢查結案標記")
        if "COUNT(1)" in sql_upper and "BND_DEPOSIT" in sql_upper:
            clues.append("計算存款筆數（避免重複或檢查存在）")
        if "SC_USER_FUNS" in sql_upper:
            clues.append("檢查使用者權限")
        if "SC_FUNS" in sql_upper:
            clues.append("取得功能選單/名稱")

    # 依欄位名稱推導
    for item in items:
        item_upper = item.upper()
        if "DATE" in item_upper:
            clues.append("涉及日期處理（民國/西曆轉換）")
        if "AMT" in item_upper or "QTY" in item_upper:
            clues.append("涉及數值計算/金額驗證")
        if "FLAG" in item_upper:
            clues.append("涉及布林/標記欄位")
        if "ID" in item_upper:
            clues.append("涉及序號/期別連動")

    if clues:
        return desc + " | 推導: " + "; ".join(clues[:3])
    return desc


def generate_frontend_ts(form_name: str, triggers: list, sql_selects: list, items: list, tables: list) -> str:
    """產生前端 TypeScript Trigger 骨架。"""
    code = f'''// Auto-generated by trigger_to_ts.py
// Form: {form_name}
// Source: fmb_extracted/{form_name}.json
// NOTE: This is a SKELETON. Manual review required.

import {{ useEffect, useState, useCallback }} from "react";
import {{ useQuery, useMutation, useQueryClient }} from "@tanstack/react-query";
import {{ apiGet, apiPost, apiPatch, apiDelete }} from "../api/config";

// ── Trigger Hooks for {form_name} ──

export function use{form_name}_Triggers() {{
  const queryClient = useQueryClient();

'''

    # 追蹤已使用的函數名稱，避免重複
    used_names = set()

    for trg in triggers:
        name = normalize_trigger_name(trg)
        info = TRIGGER_MAP.get(name, {})
        layer = info.get("layer", "unknown")
        hook = info.get("hook", "unknown")
        logic = infer_business_logic(trg, sql_selects, items, tables)

        if layer not in ("frontend", "all"):
            continue  # 後端或 DB 層不放在這裡

        # 產生唯一函數名
        base_name = hook.replace("_", "").title()
        func_name = f"handle{base_name}"
        if func_name in used_names:
            func_name = f"handle{base_name}_{name.replace('-', '_')}"
        if func_name in used_names:
            func_name = f"handle{base_name}_{len(used_names)}"
        used_names.add(func_name)

        if hook == "useEffect_init":
            code += f'''
  // {name}: {logic}
  useEffect(() => {{
    // TODO: PRE-FORM initialization
    // - Load period list from BND_DIS_PERIOD
    // - Set default dates
    // - Check user permissions from SC_USER_FUNS
    console.log("[{form_name}] PRE-FORM executed");
  }}, []);

'''
        elif hook == "query_params":
            code += f'''
  // {name}: {logic}
  const [queryParams, setQueryParams] = useState<Record<string, any>>({{}});

'''
        elif hook == "useEffect_format":
            code += f'''
  // {name}: {logic}
  const formatQueryResult = useCallback((raw: any[]) => {{
    // TODO: POST-QUERY formatting
    // - Convert Gregorian → Republic dates
    // - Format currency amounts
    // - Map flag values to display labels
    return raw.map((r) => ({{
      ...r,
      // _chi fields conversion here
    }}));
  }}, []);

'''
        elif hook == "field_validation":
            code += f'''
  // {name}: {logic}
  const validateField = useCallback((fieldName: string, value: any) => {{
    // TODO: WHEN-VALIDATE-ITEM logic
    switch (fieldName) {{
      case "DEPOSIT_AMT":
        return value > 0 ? null : "核準金額必須大於 0";
      case "PERIOD_ID":
        return value ? null : "請選擇有效期別";
      case "DOCU_NO":
        return value?.length > 0 ? null : "核準文號不可空白";
      default:
        return null;
    }}
  }}, []);

'''
        elif hook in ("onClick", "delete_button"):
            code += f'''
  // {name}: {logic}
  const {func_name} = useCallback(async (keyValue: string) => {{
    // TODO: {name} logic
    // - Check if record is closed (CLOSE_FLAG = 'Y')
    // - Confirm with user
    // - Call API DELETE
    if (!window.confirm("確定刪除此筆資料？")) return;
    await apiDelete(`/gib/BND_DEPOSIT_APP/DOCU_NO/${{keyValue}}`);
    queryClient.invalidateQueries({{ queryKey: ["deposit_app"] }});
  }}, [queryClient]);

'''
        elif hook == "form_reset":
            code += f'''
  // {name}: {logic}
  const resetForm = useCallback(() => {{
    // TODO: KEY-CLRFRM logic
    // - Reset all form fields to defaults
    // - Clear validation errors
  }}, []);

'''
        elif hook in ("onChange", "query_mode", "execute_query"):
            code += f'''
  // {name}: {logic}
  const {func_name} = useCallback((...args: any[]) => {{
    // TODO: {name} logic
  }}, []);

'''
        else:
            code += f'''
  // {name}: {logic}
  // TODO: Implement {hook}

'''

    # 收集 return 物件中實際存在的變數
    return_items = ["queryParams", "setQueryParams", "formatQueryResult", "validateField", "resetForm"]
    return_items = [item for item in return_items if item in code]

    code += f'''
  return {{
    // Expose hooks for the page component
    {', '.join(return_items)},
  }};
}}
'''
    return code


def generate_backend_sql(form_name: str, triggers: list, sql_selects: list, tables: list, items: dict) -> str:
    """產生 PostgreSQL Trigger SQL 骨架。"""
    # 找主業務表（排除系統表）
    biz_tables = [t for t in tables if t not in ("SC_FUNS", "SC_USERS", "SC_USER_FUNS", "SC_FUNS_VERSION")]
    if not biz_tables:
        biz_tables = tables[:1]

    # 優先選擇策略：
    # 1. 包含 "_APP" 的表（申請/交易明細通常是主業務表）
    # 2. 與主 Block 名稱匹配的表
    # 3. 第一個業務表
    main_block = None
    for block in items.keys():
        if block not in ("SYSTEM", "GLOBAL", "PARAMETER", "TOOLS"):
            main_block = block
            break

    main_table = None
    for t in biz_tables:
        if "_APP" in t.upper():
            main_table = t.upper()
            break
    if not main_table and main_block:
        for t in biz_tables:
            if main_block.replace("_", "").upper() in t.replace("_", "").upper():
                main_table = t.upper()
                break
    if not main_table:
        main_table = biz_tables[0].upper()
    main_table = main_table or "UNKNOWN"

    sql = f'''-- Auto-generated by trigger_to_ts.py
-- Form: {form_name}
-- Source: fmb_extracted/{form_name}.json
-- NOTE: This is a SKELETON. Manual review required.

-- ============================================
-- PostgreSQL Triggers for {main_table}
-- (Form: {form_name})
-- ============================================

-- ── BEFORE INSERT / UPDATE ──
-- 對應 Oracle: PRE-INSERT, PRE-UPDATE, WHEN-VALIDATE-ITEM
CREATE OR REPLACE FUNCTION trg_{main_table.lower()}_bi()
RETURNS TRIGGER AS $$
BEGIN
'''

    for trg in triggers:
        name = normalize_trigger_name(trg)
        info = TRIGGER_MAP.get(name, {})
        layer = info.get("layer", "unknown")

        if layer not in ("backend", "all"):
            continue

        if name in ("PRE-INSERT", "PRE-UPDATE", "WHEN-VALIDATE-ITEM"):
            sql += f'''
  -- Rule from {name}: 金額驗證
  IF NEW."DEPOSIT_AMT" IS NOT NULL AND NEW."DEPOSIT_AMT" <= 0 THEN
    RAISE EXCEPTION '核準金額必須大於 0';
  END IF;

  -- Rule from {name}: 期別必須存在且未結案
  IF NEW."PERIOD_ID" IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM "BND_DIS_PERIOD" WHERE "ID" = NEW."PERIOD_ID" AND "CLOSE_FLAG" = 'N'
    ) THEN
      RAISE EXCEPTION '期別不存在或已結案';
    END IF;
  END IF;

  -- Rule from {name}: 文號唯一性（INSERT 時檢查）
  IF TG_OP = 'INSERT' AND NEW."DOCU_NO" IS NOT NULL THEN
    IF EXISTS (SELECT 1 FROM "{main_table}" WHERE "DOCU_NO" = NEW."DOCU_NO") THEN
      RAISE EXCEPTION '核準文號 % 已存在', NEW."DOCU_NO";
    END IF;
  END IF;

'''
        elif name in ("PRE-DELETE",):
            sql += f'''
  -- Rule from {name}: 已結案不可刪除
  IF OLD."FLAG" = 'Y' THEN
    RAISE EXCEPTION '已生效的資料不可刪除';
  END IF;

'''

    sql += f'''  -- Auto-fill creation date
  IF NEW."APP_DATE" IS NULL THEN
    NEW."APP_DATE" := CURRENT_DATE;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_{main_table.lower()}_bi
  BEFORE INSERT OR UPDATE ON "{main_table}"
  FOR EACH ROW
  EXECUTE FUNCTION trg_{main_table.lower()}_bi();

-- ── BEFORE DELETE ──
-- 對應 Oracle: PRE-DELETE, KEY-DELREC
CREATE OR REPLACE FUNCTION trg_{main_table.lower()}_bd()
RETURNS TRIGGER AS $$
BEGIN
  -- Rule: 已結案不可刪除
  IF OLD."FLAG" = 'Y' THEN
    RAISE EXCEPTION '已生效的資料不可刪除';
  END IF;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_{main_table.lower()}_bd
  BEFORE DELETE ON "{main_table}"
  FOR EACH ROW
  EXECUTE FUNCTION trg_{main_table.lower()}_bd();

-- ── AUDIT LOG (AFTER INSERT/UPDATE/DELETE) ──
-- 對應 Oracle: POST-INSERT, POST-UPDATE, POST-DELETE
CREATE TABLE IF NOT EXISTS "AUDIT_LOG" (
  id SERIAL PRIMARY KEY,
  table_name VARCHAR(50),
  operation VARCHAR(10),
  record_key VARCHAR(100),
  old_data JSONB,
  new_data JSONB,
  changed_by VARCHAR(50) DEFAULT CURRENT_USER,
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE OR REPLACE FUNCTION trg_{main_table.lower()}_audit()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO "AUDIT_LOG" (table_name, operation, record_key, new_data)
    VALUES ('{main_table}', 'INSERT', NEW."DOCU_NO", to_jsonb(NEW));
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO "AUDIT_LOG" (table_name, operation, record_key, old_data, new_data)
    VALUES ('{main_table}', 'UPDATE', NEW."DOCU_NO", to_jsonb(OLD), to_jsonb(NEW));
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO "AUDIT_LOG" (table_name, operation, record_key, old_data)
    VALUES ('{main_table}', 'DELETE', OLD."DOCU_NO", to_jsonb(OLD));
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_{main_table.lower()}_audit
  AFTER INSERT OR UPDATE OR DELETE ON "{main_table}"
  FOR EACH ROW
  EXECUTE FUNCTION trg_{main_table.lower()}_audit();
'''
    return sql


def generate_task_card(form_name: str, triggers: list, sql_selects: list, items: list, tables: list) -> dict:
    """產生轉譯任務卡。"""
    tasks = []
    for trg in triggers:
        name = normalize_trigger_name(trg)
        info = TRIGGER_MAP.get(name, {})
        logic = infer_business_logic(trg, sql_selects, items, tables)
        tasks.append({
            "oracle_trigger_name": trg,
            "normalized_name": name,
            "target_layer": info.get("layer", "unknown"),
            "target_hook": info.get("hook", "unknown"),
            "inferred_logic": logic,
            "oracle_code": "",          # 待人工從 D2K 複製
            "manual_review_required": True,
            "status": "generated",      # generated → reviewed → implemented
            "notes": ""
        })
    return {
        "form_name": form_name,
        "generated_at": "2026-06-29",
        "total_triggers": len(tasks),
        "tasks": tasks,
        "tables_referenced": tables,
        "sql_selects": sql_selects[:10]  # 只存前 10 條供參考
    }


def main():
    if len(sys.argv) < 2:
        print("用法: python3 scripts/trigger_to_ts.py <form_name> [--output-dir <dir>]")
        sys.exit(1)

    form_name = sys.argv[1]
    output_dir = Path(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[2] == "--output-dir" else Path(".")

    base_dir = Path(__file__).parent.parent.resolve()
    json_path = base_dir / "fmb_extracted" / f"{form_name}.json"

    if not json_path.exists():
        print(f"[ERROR] 找不到 {json_path}")
        sys.exit(1)

    print(f"[INFO] 讀取: {json_path}")
    with open(json_path, "r", encoding="utf-8") as f:
        spec = json.load(f)

    triggers = spec.get("triggers", [])
    sql_selects = spec.get("sql_selects", [])
    items = []
    for block_items in spec.get("items", {}).values():
        items.extend(block_items)
    tables = spec.get("tables", [])

    print(f"[INFO] Trigger 數量: {len(triggers)}")
    print(f"[INFO] SQL SELECT 數量: {len(sql_selects)}")
    print(f"[INFO] 涉及表: {len(tables)}")

    # 產出目錄
    tasks_dir = output_dir / "trigger_tasks"
    web_dir = output_dir / "web" / "src" / "triggers"
    api_dir = output_dir / "api" / "src" / "triggers"

    tasks_dir.mkdir(parents=True, exist_ok=True)
    web_dir.mkdir(parents=True, exist_ok=True)
    api_dir.mkdir(parents=True, exist_ok=True)

    # 1. 任務卡
    task_card = generate_task_card(form_name, triggers, sql_selects, items, tables)
    task_path = tasks_dir / f"{form_name}_tasks.json"
    with open(task_path, "w", encoding="utf-8") as f:
        json.dump(task_card, f, ensure_ascii=False, indent=2)
    print(f"[OK] 任務卡: {task_path}")

    # 2. 前端 TS
    ts_code = generate_frontend_ts(form_name, triggers, sql_selects, items, tables)
    ts_path = web_dir / f"{form_name}.ts"
    with open(ts_path, "w", encoding="utf-8") as f:
        f.write(ts_code)
    print(f"[OK] 前端骨架: {ts_path}")

    # 3. 後端 SQL
    sql_code = generate_backend_sql(form_name, triggers, sql_selects, tables, spec.get("items", {}))
    sql_path = api_dir / f"{form_name}.sql"
    with open(sql_path, "w", encoding="utf-8") as f:
        f.write(sql_code)
    print(f"[OK] 後端骨架: {sql_path}")

    # 4. 簡易報告
    print("\n--- 轉譯摘要 ---")
    print(f"表單: {form_name}")
    print(f"總 Trigger 數: {len(triggers)}")
    layer_counts = {}
    for trg in triggers:
        name = normalize_trigger_name(trg)
        layer = TRIGGER_MAP.get(name, {}).get("layer", "unknown")
        layer_counts[layer] = layer_counts.get(layer, 0) + 1
    for layer, count in sorted(layer_counts.items()):
        print(f"  {layer}: {count}")
    print(f"\n下一步:")
    print(f"  1. 開啟 D2K Designer，查看 {form_name} 的 Trigger 代碼")
    print(f"  2. 將 PL/SQL 貼到 {task_path}")
    print(f"  3. 人工 review {ts_path} 和 {sql_path}")
    print(f"  4. 補充業務邏輯後，整合到頁面與資料庫")


if __name__ == "__main__":
    main()
