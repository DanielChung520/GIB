-- ============================================
-- seed_demo.sql — Demo 資料（6 張核心表）
-- ============================================

-- 1. SC_USERS: 人員帳戶密碼檔
INSERT INTO "SC_USERS" ("USERID", "PASSWORD", "USERNAME", "EFF_DATE", "EXP_DATE", "ROLE", "EMP_NO", "DEPT_ID", "ORG_ID", "TEL", "EMAIL", "NOTE1", "NOTE2")
VALUES
  ('admin',    'admin123',  '系統管理員', '2024-01-01', NULL, 'ADMIN',    'A001', 1, 7,  '02-2345-6789', 'admin@gibsys.com',    NULL, NULL),
  ('manager1', 'pass123',   '張經理',    '2024-01-01', NULL, 'MANAGER',  'M001', 2, 7,  '02-2345-6790', 'manager@gibsys.com',  NULL, NULL),
  ('user01',   'user01',    '王大明',    '2024-03-01', NULL, 'USER',     'U001', 3, 7,  '02-2345-6791', 'wang@gibsys.com',     NULL, NULL),
  ('user02',   'user02',    '李小華',    '2024-03-01', NULL, 'USER',     'U002', 3, 10, '03-3456-7890', 'lee@gibsys.com',      NULL, NULL),
  ('audit',    'audit123',  '陳稽核',    '2024-01-01', NULL, 'AUDIT',    'AU01', 4, 7,  '02-2345-6792', 'audit@gibsys.com',    NULL, NULL);

-- 2. SC_FUNS: 程式紀錄檔（選單與功能）
INSERT INTO "SC_FUNS" ("FUNID", "FUN_NAME", "FUN_TYPE", "MEUN_TYPE", "FUN_PARENT", "DESCRIPTION", "EFF_DATE", "EXP_DATE", "SYSID", "ROLE", "SEQ", "REMARKS", "FILE_CODE")
VALUES
  (1,  'SC_LOGIN',    'FORM', 'MENU', NULL, '登入系統',        '2024-01-01', NULL, 1, 'ALL', 1,  NULL, 'SC'),
  (2,  'SC_SMAIN',    'FORM', 'MENU', NULL, '主選單',          '2024-01-01', NULL, 1, 'ALL', 2,  NULL, 'SC'),
  (3,  '07001SDIS',   'FORM', 'MENU', 2,    '保稅期間/存款',   '2024-01-01', NULL, 2, 'ALL', 10, NULL, 'DIS'),
  (4,  'DIS_DPA',     'FORM', 'FORM', 3,    '定期存款申請',    '2024-01-01', NULL, 2, 'ALL', 11, NULL, 'DIS'),
  (5,  'DIS_PRD',     'FORM', 'FORM', 3,    '期間設定',        '2024-01-01', NULL, 2, 'ALL', 12, NULL, 'DIS'),
  (6,  '10001SGIB',   'FORM', 'MENU', 2,    '基礎資料管理',      '2024-01-01', NULL, 3, 'ALL', 20, NULL, 'GIB'),
  (7,  'GIB_BEG',     'FORM', 'FORM', 6,    '期初開帳',        '2024-01-01', NULL, 3, 'ALL', 21, NULL, 'GIB'),
  (8,  '11001SGIB',   'FORM', 'MENU', 2,    '交易維護',        '2024-01-01', NULL, 3, 'ALL', 30, NULL, 'GIB'),
  (9,  'GIB_TXN',     'FORM', 'FORM', 8,    '交易明細',        '2024-01-01', NULL, 3, 'ALL', 31, NULL, 'GIB'),
  (10, '13001SGIB',   'FORM', 'MENU', 2,    'BOM維護',         '2024-01-01', NULL, 3, 'ALL', 40, NULL, 'GIB'),
  (11, 'GIB_BOM',     'FORM', 'FORM', 10,   'BOM明細',         '2024-01-01', NULL, 3, 'ALL', 41, NULL, 'GIB');

-- 3. SC_USER_FUNS: 使用者權限紀錄檔
INSERT INTO "SC_USER_FUNS" ("USERID", "FUNID", "PRIV_I", "PRIV_U", "PRIV_D", "PRIV_Q", "LOGIN_CNT", "ROLE", "SC_USER_TYPE", "SC_USER_ROLE")
VALUES
  ('admin',    1,  'Y', 'Y', 'Y', 'Y', 0, 'ADMIN',   1, 'SYS_ADMIN'),
  ('admin',    2,  'Y', 'Y', 'Y', 'Y', 0, 'ADMIN',   1, 'SYS_ADMIN'),
  ('admin',    3,  'Y', 'Y', 'Y', 'Y', 0, 'ADMIN',   1, 'SYS_ADMIN'),
  ('admin',    4,  'Y', 'Y', 'Y', 'Y', 0, 'ADMIN',   1, 'SYS_ADMIN'),
  ('manager1', 1,  'Y', 'Y', 'Y', 'Y', 0, 'MANAGER', 2, 'DEPT_MGR'),
  ('manager1', 2,  'Y', 'N', 'N', 'Y', 0, 'MANAGER', 2, 'DEPT_MGR'),
  ('manager1', 4,  'Y', 'Y', 'N', 'Y', 0, 'MANAGER', 2, 'DEPT_MGR'),
  ('user01',   1,  'N', 'N', 'N', 'Y', 0, 'USER',    3, 'OPERATOR'),
  ('user01',   4,  'Y', 'Y', 'N', 'Y', 0, 'USER',    3, 'OPERATOR'),
  ('user02',   1,  'N', 'N', 'N', 'Y', 0, 'USER',    3, 'OPERATOR'),
  ('user02',   4,  'Y', 'Y', 'N', 'Y', 0, 'USER',    3, 'OPERATOR'),
  ('audit',    1,  'N', 'N', 'N', 'Y', 0, 'AUDIT',   4, 'AUDITOR'),
  ('audit',    2,  'N', 'N', 'N', 'Y', 0, 'AUDIT',   4, 'AUDITOR'),
  ('audit',    4,  'N', 'N', 'N', 'Y', 0, 'AUDIT',   4, 'AUDITOR');

-- 4. BND_DIS_PERIOD: 發貨中心期別檔
INSERT INTO "BND_DIS_PERIOD" ("ID", "YEAR", "PERIOD", "START_DATE", "END_DATE", "CLOSE_FLAG")
VALUES
  (1, 2024, 1, '2024-01-01', '2024-01-31', 'N'),
  (2, 2024, 2, '2024-02-01', '2024-02-29', 'N'),
  (3, 2024, 3, '2024-03-01', '2024-03-31', 'N'),
  (4, 2024, 4, '2024-04-01', '2024-04-30', 'N'),
  (5, 2024, 5, '2024-05-01', '2024-05-31', 'Y'),
  (6, 2024, 6, '2024-06-01', '2024-06-30', 'N'),
  (7, 2024, 7, '2024-07-01', '2024-07-31', 'N'),
  (8, 2024, 8, '2024-08-01', '2024-08-31', 'N'),
  (9, 2024, 9, '2024-09-01', '2024-09-30', 'N'),
  (10, 2024, 10, '2024-10-01', '2024-10-31', 'N'),
  (11, 2024, 11, '2024-11-01', '2024-11-30', 'N'),
  (12, 2024, 12, '2024-12-01', '2024-12-31', 'N'),
  (13, 2025, 1,  '2025-01-01', '2025-01-31', 'N'),
  (14, 2025, 2,  '2025-02-01', '2025-02-28', 'N');

-- 5. BND_DEPOSIT: 發貨中心保證金餘額檔
INSERT INTO "BND_DEPOSIT" ("ID", "BAL_AMT", "BEG_AMT")
VALUES
  (1, 5000000,  5000000),
  (2, 3200000,  3500000),
  (3, 1500000,  1500000),
  (4, 8000000,  8000000),
  (5, 1200000,  1200000);

-- 6. BND_DEPOSIT_APP: 保證金申請金額
INSERT INTO "BND_DEPOSIT_APP" ("DOCU_NO", "DOCU_DATE", "DEPOSIT_AMT", "FLAG", "PERIOD_ID", "APP_DATE", "REMARK")
VALUES
  ('DOC-2024-001', '2024-01-15',  500000,  'Y', 1,  '2024-01-10', '第一批定期存款'),
  ('DOC-2024-002', '2024-02-20',  300000,  'Y', 2,  '2024-02-15', '第二批定期存款'),
  ('DOC-2024-003', '2024-03-05',  800000,  'Y', 3,  '2024-03-01', 'Q1 追加保證金'),
  ('DOC-2024-004', '2024-04-10',  200000,  'N', 4,  '2024-04-08', '暫時申請，待核准'),
  ('DOC-2024-005', '2024-05-18',  450000,  'Y', 5,  '2024-05-12', '中期保證金調整'),
  ('DOC-2024-006', '2024-06-22',  600000,  'Y', 6,  '2024-06-20', '半年度複核'),
  ('DOC-2024-007', '2024-07-08',  150000,  'N', 7,  '2024-07-05', '臨時申請'),
  ('DOC-2024-008', '2024-08-15',  350000,  'Y', 8,  '2024-08-10', '暑期保證金'),
  ('DOC-2024-009', '2024-09-01',  900000,  'Y', 9,  '2024-08-28', 'Q3 追加'),
  ('DOC-2024-010', '2024-10-12',  250000,  'Y', 10, '2024-10-08', '年度例行複核'),
  ('DOC-2024-011', '2024-11-05',  400000,  'N', 11, '2024-11-01', '待審核'),
  ('DOC-2024-012', '2024-12-20',  750000,  'Y', 12, '2024-12-15', '年底結算調整');

-- ============================================
-- BOM-ai Demo Data
-- ============================================

-- 7. SC_FUNS: BOM-ai 選單項目
INSERT INTO "SC_FUNS" ("FUNID", "FUN_NAME", "FUN_TYPE", "MEUN_TYPE", "FUN_PARENT", "DESCRIPTION", "EFF_DATE", "EXP_DATE", "SYSID", "ROLE", "SEQ", "REMARKS", "FILE_CODE")
VALUES
  (12, 'GIB_BOM_AI',  'FORM', 'FORM', 10,   'BOM智能工作站',   '2024-01-01', NULL, 3, 'ALL', 42, NULL, 'GIB'),
  (13, 'GIB_BOM_CQ',  'FORM', 'FORM', 10,   'BOM查詢',           '2024-01-01', NULL, 3, 'ALL', 43, NULL, 'GIB'),
  (14, 'GIB_BOM_CVIEW','FORM', 'FORM', 10,  'BOM折合查詢',      '2024-01-01', NULL, 3, 'ALL', 44, NULL, 'GIB');

-- 8. BND_PRTMST: 料號主檔（Demo 用 7 個料號）
INSERT INTO "BND_PRTMST" ("PRT_NO", "PRT_EDESC", "PRT_CDESC", "PRT_UOM", "PRT_TYPE", "BND_CTRL", "BOM_TYPE", "BEG_DATE", "END_DATE", "CREATE_DATE")
VALUES
  ('PRT-001', 'Finished Product A', '成品A-筆記型電腦外殼', 'PCS', 'FG', 'Y', '1', '2020-01-01', NULL, '2024-01-01'),
  ('PRT-002', 'Sub-Assembly B', '半成品B-上蓋組件', 'PCS', 'SA', 'Y', '1', '2020-01-01', NULL, '2024-01-01'),
  ('PRT-003', 'Sub-Assembly C', '半成品C-底座組件', 'PCS', 'SA', 'Y', '1', '2020-01-01', NULL, '2024-01-01'),
  ('PRT-004', 'Raw Material D', '原料D-鋁合金板材', 'KG', 'RM', 'Y', '1', '2020-01-01', NULL, '2024-01-01'),
  ('PRT-005', 'Raw Material E', '原料E-塑膠粒ABS', 'KG', 'RM', 'Y', '1', '2020-01-01', NULL, '2024-01-01'),
  ('PRT-006', 'Raw Material F', '原料F-不鏽鋼螺絲', 'PCS', 'RM', 'Y', '1', '2020-01-01', NULL, '2024-01-01'),
  ('PRT-007', 'Component G', '元件G-螢幕轉軸', 'PCS', 'RM', 'N', '1', '2020-01-01', NULL, '2024-01-01');

-- 9. BND_BOM_M: BOM 主檔（3 個成品/半成品）
INSERT INTO "BND_BOM_M" ("PRT_NO", "BATCH_QTY", "CREATE_DATE")
VALUES
  ('PRT-001', 1000, '2024-01-01'),
  ('PRT-002', 500,  '2024-01-01'),
  ('PRT-003', 500,  '2024-01-01');

-- 10. BND_BOM_D: BOM 明細（樹狀結構）
-- PRT-001 (成品) 包含 PRT-002 和 PRT-003
-- PRT-002 (半成品) 包含 PRT-004 和 PRT-005
-- PRT-003 (半成品) 包含 PRT-006 和 PRT-007
INSERT INTO "BND_BOM_D" ("BG_PRT_NO1", "LINE2", "PRT_NO", "ORDER_LINE", "SEQ", "QTY_PER", "QTY_LOSS", "BEG_DATE", "END_DATE", "BND_CTRL", "CREATE_DATE")
VALUES
  ('PRT-001', 1, 'PRT-002', 1, 10, 1.0, 0.02, '2020-01-01', NULL, 'Y', '2024-01-01'),
  ('PRT-001', 2, 'PRT-003', 2, 20, 1.0, 0.03, '2020-01-01', NULL, 'Y', '2024-01-01'),
  ('PRT-002', 1, 'PRT-004', 1, 10, 0.5, 0.05, '2020-01-01', NULL, 'Y', '2024-01-01'),
  ('PRT-002', 2, 'PRT-005', 2, 20, 0.3, 0.04, '2020-01-01', NULL, 'Y', '2024-01-01'),
  ('PRT-003', 1, 'PRT-006', 1, 10, 8.0, 0.01, '2020-01-01', NULL, 'Y', '2024-01-01'),
  ('PRT-003', 2, 'PRT-007', 2, 20, 2.0, 0.00, '2020-01-01', NULL, 'N', '2024-01-01');

-- 11. BND_CONVERT_CODE: 折合數碼對照表
INSERT INTO "BND_CONVERT_CODE" ("CODE", "LOGIC_TYPE", "DESCRIPTION", "COLOR")
VALUES
  ('01', 'FULL',     '完全折合（保稅原料核銷）', '#22c55e'),
  ('02', 'EXEMPT',   '不予折合（國產已稅料）',  '#9ca3af'),
  ('03', 'ALT',      '替代料（擇一折合）',       '#3b82f6'),
  ('04', 'BYPRODUCT','副產品（可回收廢料）',     '#eab308'),
  ('05', 'AI',       'AI試算（動態損耗預測）',   '#a855f7');

-- 12. BND_BOM_D_AI: AI 擴充明細
INSERT INTO "BND_BOM_D_AI" ("BOM_D_KEY", "PRT_NO", "BG_PRT_NO", "SCRAP_RATE", "CONVERT_CODE", "ALT_PRT_NO", "ALT_RATIO", "AI_CONFIDENCE", "PREDICTED_AT")
VALUES
  ('PRT-002-PRT-001', 'PRT-002', 'PRT-001', 2.5, '01', NULL, NULL, 0.92, '2024-06-15'),
  ('PRT-003-PRT-001', 'PRT-003', 'PRT-001', 3.2, '01', NULL, NULL, 0.88, '2024-06-15'),
  ('PRT-004-PRT-002', 'PRT-004', 'PRT-002', 5.0, '01', 'ALT-004A', 0.8, 0.85, '2024-06-15'),
  ('PRT-005-PRT-002', 'PRT-005', 'PRT-002', 4.5, '03', 'ALT-005A', 1.0, 0.90, '2024-06-15'),
  ('PRT-006-PRT-003', 'PRT-006', 'PRT-003', 1.5, '01', NULL, NULL, 0.95, '2024-06-15'),
  ('PRT-007-PRT-003', 'PRT-007', 'PRT-003', 0.0, '02', NULL, NULL, 0.99, '2024-06-15');

-- 13. BOM_SCRAP_LOG: 損耗歷史紀錄（供 AI 訓練）
INSERT INTO "BOM_SCRAP_LOG" ("PRT_NO", "PLANT_ID", "ACTUAL_SCRAP", "PROD_QTY", "SCRAP_QTY", "RECORDED_AT", "PERIOD_ID")
VALUES
  ('PRT-004', '07', 4.8,  10000, 480,  '2024-01-15', 1),
  ('PRT-004', '07', 5.2,  12000, 624,  '2024-02-15', 2),
  ('PRT-004', '07', 5.1,  11000, 561,  '2024-03-15', 3),
  ('PRT-004', '07', 4.9,  10500, 514,  '2024-04-15', 4),
  ('PRT-004', '07', 5.3,  13000, 689,  '2024-05-15', 5),
  ('PRT-004', '07', 5.5,  14000, 770,  '2024-06-15', 6),
  ('PRT-005', '07', 4.2,  8000,  336,  '2024-01-15', 1),
  ('PRT-005', '07', 4.5,  9000,  405,  '2024-02-15', 2),
  ('PRT-005', '07', 4.3,  8500,  365,  '2024-03-15', 3),
  ('PRT-005', '07', 4.6,  9500,  437,  '2024-04-15', 4),
  ('PRT-005', '07', 4.8,  10000, 480,  '2024-05-15', 5),
  ('PRT-005', '07', 5.0,  11000, 550,  '2024-06-15', 6);
