
COMMENT ON column bnd_all1. bg_prt_no is '父階料號';
COMMENT ON column bnd_all1. prt_no is '料號';
COMMENT ON column bnd_all1.beg_date is '生效日';
COMMENT ON column bnd_all1.end_date is '失效日';

comment on column bnd_bom_app_temp_list.batch_qty is '批量數';

COMMENT ON column bnd_bom_d.app_date is '生效日何日執行';
COMMENT ON column bnd_bom_d.app_user is '生效作業何人執行';
COMMENT ON column bnd_bom_d.end_app_date is '失效日何日執行';
COMMENT ON column bnd_bom_d.end_app_user is '失效作業何人執行';

comment on table  bnd_bom_dlist is 'BOM 申請關係';

comment on column BND_BOM_LIST.BATCH_QTY is '批量數';

comment on table BND_GROUP_RATE IS '半成品替代比率';
comment on column BND_GROUP_RATE.GROUP_PRT is '群組';
comment on column BND_GROUP_RATE.PRT_NO is '料號';
comment on column BND_GROUP_RATE.GROUP_RATE is '比率 90=>90%';
comment on column BND_GROUP_RATE.FINAL_FLAG is '群組折合分配比率時的最後一顆料';

comment on  column bnd_group_beg.record_type is '紀錄屬性';
comment  on column  bnd_fgc_temp.sfrm_flag is '原料半成品替代呈現 Y 其他 N';
comment  on column  bnd_fgc_temp.option_flag is '原料呈現R (擇一使用合併結算) 成半品呈現Y (擇一使用)';
comment  on column  bnd_fgc_d.sfrm_flag is '原料半成品替代呈現 Y 其他 N';
comment  on column  bnd_fgc_d.otran_qty is '擇一數量';
comment  on column  bnd_fgc_d.prt_type is '料號帳冊分類';
comment  on column  bnd_fgc_d.sf_option_prt is '半成品替代料號';
comment  on column  bnd_fgc_d.order_group is '排序群組for報表';

comment on column bnd_period.fg_close_user is '成品帳關帳人員';
comment on column bnd_period.rm_close_user is '原料帳關帳人員';
comment on column bnd_period.ma_close_user is '物料帳關帳人員';

comment on column bnd_period.fg_close_date is '成品帳關帳日期';
comment on column bnd_period.rm_close_date is '原料帳關帳日期';
comment on column bnd_period.ma_close_date is '物料帳關帳日期';

COMMENT ON column bnd_mach_scr.mach_no is '機器編號';
COMMENT ON column bnd_mach_scr.mach_line is '機器項次';
COMMENT ON column bnd_mach_scr.create_date is 'CREATE_DATE';
COMMENT ON column bnd_mach_scr.CREATE_USER IS 'CREATE_USER';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.PHY_NO IS '盤點參數';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.PRT_NO IS '料號';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.BG_GROUP_PRT IS '擇一使用群組';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.PRIORITY IS '折一使用訓序';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.B_BEG_QTY IS '保稅年度期初數量';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.B_TTL_IN IS '保稅年度進口數量';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.N_BEG_QTY IS '非保稅年度期初數量';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.N_TTL_IN IS '非保稅年度進口數量';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.F_SALE_QTY IS '外銷數量';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.SALE_QTY IS '內銷數量';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.OUT_QTY IS '外運數量';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.SCRAP_QTY IS '報廢數量';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.BOOK_QTY IS '帳面結存數量';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.PHY_QTY IS '盤點數量';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.TAX_QTY IS '盤虧應補稅數量';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.B_END_QTY IS '保稅期末數';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.N_END_QTY IS '非保稅期末數';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.PI_QTY IS '盤差容許數';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.AI_QTY IS '盤盈數';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.DI_QTY IS '盤虧數';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.WAR_QTY IS '存倉數量';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.FGC_ALL_QTY IS '折合全部數量';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.FGC_BAL_QTY IS '折合剩餘數量';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.STK_BAL_QTY IS '盤點剩餘數量';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.PI_ALW IS '盤差容許率';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.CAL_FLAG IS '憑領用數除帳旗標';

COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.LINE_FIRST IS '原料結算報表區分 --群組';
COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.LINE_SECORD IS '原料結算報表區分 --非群組';
COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.TYPE IS '結算年度';
COMMENT ON COLUMN BND_PHY_ANALYSIS_TEMP.SESSION_ID IS 'SESSION_ID';

comment on column bnd_app_mapping.slip_no is '單據號碼';
comment on column bnd_app_mapping.t_date is  '交易日期';

--- view
comment on column  bnd_analysis_prt_v.prt_no is '料號';
comment on column  bnd_analysis_prt_v.bg_group_prt is'群組料號';
comment on column  bnd_analysis_prt_v.pi_alw is '盤差容許率';
comment on column  bnd_analysis_prt_v.priority is '擇一順序';
comment on column  bnd_analysis_prt_v.beg_date is '保稅生效日期';
comment on column  bnd_analysis_prt_v.cal_flag is  '憑領用數除帳旗標';

comment on table    bnd_app_view is '需執行折合交易資料';

comment on column bnd_app_view.PERIOD_ID is '期別';
comment on column bnd_app_view.APP_NO is '報單號碼';
comment on column bnd_app_view.RLS_DATE is '放行日期';
comment on column bnd_app_view.PRT_NO is '料號';
comment on column bnd_app_view.PRT_EDESC is '名稱/規格';
comment on column bnd_app_view.BND_CTRL is '保稅旗標';
comment on column bnd_app_view.BOM_NO is 'BOM_NO';
comment on column bnd_app_view.TRAN_CODE is '交易代碼';
comment on column bnd_app_view.IN_QTY is '保稅進口數';
comment on column bnd_app_view.SF_QTY is '出口數';
comment on column bnd_app_view.SI_QTY is '內銷數';
comment on column bnd_app_view.SC_QTY is '報廢數';
comment on column bnd_app_view.NT_PRICE is '台幣單價';
comment on column bnd_app_view.APRV_NO is '單據號碼';
comment on column bnd_app_view.APP_CODE is '報單類別';
comment on column bnd_app_view.PRT_TYPE is '帳冊型態';
comment on column bnd_app_view.APP_ID is 'BOM_APP_ID ';
comment on column bnd_app_view.NT_AMT is '台幣金額';

comment on table    bnd_app_view_v1  is '交易擷取暫存區 RF -  Bill_NO 不為null';  
comment on column bnd_app_view_v1.ID is '前端交易 ID';
comment on column bnd_app_view_v1.TXN_CODE is '交易代碼';
comment on column bnd_app_view_v1.APP_CODE is '報單類別';
comment on column bnd_app_view_v1.APP_NO is '報單號碼';
comment on column bnd_app_view_v1.T_DATE is '交易日期';
comment on column bnd_app_view_v1.R_DATE is '空值';
comment on column bnd_app_view_v1.BOND_NO is 'BOND_NO';
comment on column bnd_app_view_v1.SLIP_NO is 'Bill_NO';

comment on table    bnd_bom_app_temp_dlist is  'Bom 申請關係暫存區-Detail';
comment on table    bnd_bom_app_temp_mlist is  'Bom 申請關係暫存區-Master';
comment on table    bnd_bom_app_temp_list is  'Bom 申請關係暫存區';


COMMENT ON TABLE BND_BOM_APP_V IS 'BOM 申請 主檔及明細檔資料';

COMMENT ON COLUMN BND_BOM_APP_V.APP_ID IS '鍵值KEY';

COMMENT ON COLUMN BND_BOM_APP_V.APP_REV IS 'APP_REV';

COMMENT ON COLUMN BND_BOM_APP_V.BOM_NO IS 'BOM_NO';

COMMENT ON COLUMN BND_BOM_APP_V.PAGE_NO IS '頁次';

COMMENT ON COLUMN BND_BOM_APP_V.RECEIPT_NO IS '收文文號';

COMMENT ON COLUMN BND_BOM_APP_V.RECEIPT_DATE IS '收文日期';

COMMENT ON COLUMN BND_BOM_APP_V.APP_NO IS '核准文號';

COMMENT ON COLUMN BND_BOM_APP_V.APP_DATE IS '核准日期';

COMMENT ON COLUMN BND_BOM_APP_V.DOCU_NO IS '送審文號';

COMMENT ON COLUMN BND_BOM_APP_V.DOCU_DATE IS '送審日期';

COMMENT ON COLUMN BND_BOM_APP_V.BEG_DATE IS '生效日期';

COMMENT ON COLUMN BND_BOM_APP_V.END_DATE IS '失效日期';

COMMENT ON COLUMN BND_BOM_APP_V.APP_TYPE IS '申請類別(新版/更版/年度更版)';

COMMENT ON COLUMN BND_BOM_APP_V.FLAG1 IS 'FLAG1';

COMMENT ON COLUMN BND_BOM_APP_V.FLAG2 IS 'FLAG2';

COMMENT ON COLUMN BND_BOM_APP_V.FLAG3 IS 'FLAG3';

COMMENT ON COLUMN BND_BOM_APP_V.FLAG4 IS 'FLAG4';

COMMENT ON COLUMN BND_BOM_APP_V.FLAG5 IS 'FLAG5';

COMMENT ON COLUMN BND_BOM_APP_V.NOTE1 IS 'NOTE1';

COMMENT ON COLUMN BND_BOM_APP_V.NOTE2 IS 'NOTE2';

COMMENT ON COLUMN BND_BOM_APP_V.NOTE3 IS 'NOTE3';

COMMENT ON COLUMN BND_BOM_APP_V.NOTE4 IS 'NOTE4';

COMMENT ON COLUMN BND_BOM_APP_V.NOTE5 IS 'NOTE5';

COMMENT ON COLUMN BND_BOM_APP_V.CREATE_USER IS '建立資料使用者';

COMMENT ON COLUMN BND_BOM_APP_V.CREATE_DATE IS '建立資料日期';

COMMENT ON COLUMN BND_BOM_APP_V.MAINT_USER IS '維護使用者';

COMMENT ON COLUMN BND_BOM_APP_V.MAINT_DATE IS '維護日期';

COMMENT ON COLUMN BND_BOM_APP_V.PRT_NO IS '料號';

COMMENT ON COLUMN BND_BOM_APP_V.BATCH_QTY IS '批量數';


 comment on table bnd_bom_cq is 'BOM 已申請明細狀態分類';
comment on column bnd_bom_cq.BG_PRT_NO is '父階料號';
comment on column bnd_bom_cq.ORDER_LINE is '項次';
comment on column bnd_bom_cq.SEQ is '站別';
comment on column bnd_bom_cq.PRT_NO is '料號';
comment on column bnd_bom_cq.QTY_PER is '實用數';
comment on column bnd_bom_cq.QTY_LOSS is '損耗數';
comment on column bnd_bom_cq.BEG_DATE is '生效日';
comment on column bnd_bom_cq.END_DATE is '失效日';
comment on column bnd_bom_cq.CHANGE_TYPE is '狀態';
comment on column bnd_bom_cq.USER_FLAG is '自設項目';
comment on column bnd_bom_cq.APP_ID is 'BOM 鍵值';
comment on column bnd_bom_cq.HISTORY_ID is 'History_ID';
comment on column bnd_bom_cq.TYPE_DESC is '帳態說明';
comment on column bnd_bom_cq.TYPE is '狀態分類';



comment on table bnd_bom_dcnt_v is'bom 明細未有申請紀錄異常資料';
comment on column bnd_bom_dcnt_v.bg_prt_no is'父階料號';
comment on column bnd_bom_dcnt_v.order_line is '項次';
comment on column bnd_bom_dcnt_v.cnt is ' 數量';