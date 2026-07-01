DROP VIEW MANAGER_STD11V.BND_TXN_VIEW;

/* Formatted on 2012/12/21 下午 02:02:10 (QP5 v5.185.11230.41888) */
CREATE OR REPLACE FORCE VIEW MANAGER_STD11V.BND_TXN_VIEW
(
   ID,
   PRT_NO,
   PERIOD_ID,
   TRAN_QTY,
   TRAN_CODE,
   PRT_EDESC,
   PRT_UOM,
   BND_CTRL,
   BG_GROUP_PRT,
   TRAN_DATE,
   PRT_TYPE,
   IN_APP_NO,
   IN_RLS_DATE,
   RM_SLIP_NO,
   RM_SLIP_DATE,
   IN_QTY,
   NI_QTY,
   MI_QTY,
   WO_QTY,
   RS_QTY,
   MO_QTY,
   TI_QTY,
   TO_QTY,
   MR_QTY,
   RM_SIF_APP_NO,
   RM_SIF_RLS_DATE,
   RM_SIF_QTY,
   SC_QTY,
   IN_SLIP_DATE,
   IN_SLIP_NO,
   FGI_QTY,
   OUT_SLIP_DATE,
   OUT_SLIP_NO,
   FGO_QTY,
   FGO_QTY_X_OUT,
   SF_DATE,
   SF_APP_NO,
   I_NO,
   SF_QTY,
   RF_QTY,
   RF_DATE,
   SF_QTY_X_OUT,
   SI_DATE,
   SI_APP_NO,
   SI_QTY,
   SI_QTY_X_OUT,
   REMARK,
   FACTORY,
   TSFER_NO
)
AS
   SELECT ID,
          b.prt_no,
          period_id,
          tran_qty,
          tran_code,
          prt_edesc,
          prt_uom,
          bnd_ctrl,
          bg_group_prt,
          tran_date,
          DECODE (c.prt_type, 'SF', 'FG', c.prt_type) prt_type,
          DECODE (tran_code,
                  'IN', b.app_no,
                  'IN-', b.app_no,
                  'NI', b.app_no,
                  'NI-', b.app_no,
                  --'RI', b.app_no,
                  --'RI-', b.app_no,
                  --'RF', b.app_no,
                  --'RF-', b.app_no,
                  /*'RS', b.app_no,'RS-',b.app_no,
                  'MI', B.APP_NO,*/
                  NULL)
             in_app_no,                                       --MI  ONEILL ADD
          DECODE (tran_code,
                  'IN', rls_date,
                  'IN-', rls_date,
                  'NI', rls_date,
                  'NI-', rls_date,
                  /*'RI', rls_date,
                  'RI-', rls_date,
                  'RF', rls_date,
                  'RF-', rls_date,
                  'RS', rls_date,
                  'RS-', rls_date,*/
                  NULL)
             in_rls_date,
          slip_no rm_slip_no,
          tran_date rm_slip_date,
          DECODE (tran_code,
                  'IN', tran_qty,
                  'RI', tran_qty,
                  'RF', tran_qty,
                  'IN-', tran_qty * -1,
                  'RF-', tran_qty * -1,
                  'RI-', tran_qty * -1,
                  0)
             in_qty,
          DECODE (tran_code,  'NI', tran_qty,  'NI-', tran_qty * -1,  0)
             ni_qty,
          DECODE (
             NVL (otmi_flag, 'N'),
             'N', DECODE (tran_code,
                          'MI', tran_qty,
                          'MI-', tran_qty * -1,
                          0))
             mi_qty,
          DECODE (tran_code,
                  'WI', tran_qty * -1,
                  'WI-', tran_qty,
                  'WO', tran_qty,
                  'WO-', tran_qty * -1,
                  0)
             wo_qty,
          DECODE (tran_code,  'RS', tran_qty,  'RS-', tran_qty * -1,  0)
             rs_qty,
          DECODE (
             otmi_flag,
             'Y', DECODE (tran_code,
                          'MI', tran_qty * 1,
                          'MI-', tran_qty * -1,
                          0))
             mo_qty,
          DECODE (tran_code,  'TI', tran_qty,  'TI-', tran_qty * -1,  0)
             ti_qty,
          DECODE (tran_code,  'TO', tran_qty,  'TO-', tran_qty * -1,  0)
             to_qty,
          DECODE (tran_code,  'MR', tran_qty,  'MR-', tran_qty * -1,  0)
             mr_qty,
          DECODE (tran_code,
                  -- 'IN', b.app_no,
                  -- 'NI', b.app_no,
                  'SF', b.app_no,
                  'SI', b.app_no,
                  'SF-', b.app_no,
                  'SI-', b.app_no,
                  'RF', b.app_no,
                  'RF-', b.app_no,
                  'RI', b.app_no,
                  'RI-', b.app_no,
                  'RS', b.app_no,
                  'RS-', b.app_no,
                  NULL)
             rm_sif_app_no,
          DECODE (tran_code,
                  --'IN', rls_date,
                  --'NI', rls_date,
                  'SF', rls_date,
                  'SF-', rls_date,
                  'SI', rls_date,
                  'SI-', rls_date,
                  'RF', rls_date,
                  'RF-', rls_date,
                  'RI', rls_date,
                  'RI-', rls_date,
                  'RS', rls_date,
                  'RS-', rls_date,
                  NULL)
             rm_sif_rls_date,
          DECODE (tran_code,
                  'SF', tran_qty,
                  'SF-', tran_qty * -1,
                  'SI', tran_qty,
                  'SI-', tran_qty * -1,
                  'RS', tran_qty,
                  'RS-', tran_qty * -1,
                  0)
             rm_sif_qty,
          DECODE (tran_code,  'SC', tran_qty,  'SC-', tran_qty * -1,  0)
             sc_qty,
          DECODE (tran_code,
                  'MR', tran_date,
                  'MR-', tran_date,
                  'IN', tran_date,
                  'IN-', tran_date,
                  'RI', tran_date,
                  'RI-', tran_date,
                  'RF', tran_date,
                  'RF-', tran_date,
                  NULL)
             in_slip_date,
          DECODE (tran_code,
                  'MR', slip_no,
                  'MR-', slip_no,
                  'IN', slip_no,
                  'IN-', slip_no,
                  'RI', slip_no,
                  'RI-', slip_no,
                  'RF', slip_no,
                  'RF-', slip_no,
                  NULL)
             in_slip_no,
          DECODE (tran_code,
                  'MR', tran_qty,
                  'MR-', tran_qty * -1,
                  'IN', tran_qty,
                  'IN-', tran_qty * -1,
                  0)
             fgi_qty,
          DECODE (tran_code,
                  'MI', tran_date,
                  'MI-', tran_date,
                  'SF', tran_date,
                  'SF-', tran_date,
                  'SI', tran_date,
                  'SI-', tran_date,
                  'RS', tran_date,
                  'RS-', tran_date,
                  NULL)
             out_slip_date,
          DECODE (tran_code,
                  'MI', slip_no,
                  'MI-', slip_no,
                  'SF', slip_no,
                  'SF-', slip_no,
                  'SI', slip_no,
                  'SI-', slip_no,
                  'RS', slip_no,
                  'RS-', slip_no,
                  NULL)
             out_slip_no,
          DECODE (tran_code,
                  'MI', tran_qty,
                  'MI-', tran_qty * -1,
                  'SF', tran_qty,
                  'SF-', tran_qty * -1,
                  'SI', tran_qty,
                  'SI-', tran_qty * -1,
                  'RF', tran_qty * -1,
                  'RI', tran_qty * -1,
                  'RS', tran_qty,
                  'RS-', tran_qty * -1,
                  0)
             fgo_qty,
          DECODE (tran_code,
                  'MI', x_out,
                  'MI-', x_out * -1,
                  'SF', x_out,
                  'SF-', x_out * -1,
                  'SI', x_out,
                  'SI-', x_out * -1,
                  'RS', x_out,
                  'RS-', x_out * -1,
                  0)
             fgo_qty_x_out,
          DECODE (tran_code,
                  'SF', tran_date,
                  'SF-', tran_date,
                  'RF', tran_date,
                  'RF-', tran_date,
                  'RS', tran_date,
                  'RS-', tran_date,
                  NULL)
             sf_date,
          DECODE (tran_code,
                  'SF', b.app_no,
                  'SF-', b.app_no,
                  'RF', b.app_no,
                  'RF-', b.app_no,
                  'RS', b.app_no,
                  'RS-', b.app_no,
                  NULL)
             sf_app_no,
          DECODE (b.app_no, NULL, NULL, b.note4) i_no,
          DECODE (tran_code,
                  'SF', b.tran_qty,
                  'SF-', b.tran_qty * -1,
                  'RF', b.tran_qty * -1,
                  'RF-', b.tran_qty,
                  'RS', b.tran_qty,
                  'RS-', b.tran_qty * -1,
                  0)
             sf_qty,
          DECODE (tran_code,  'RF', b.tran_qty,  'RF-', b.tran_qty * -1,  0)
             rf_qty,
          DECODE (tran_code,  'RF', tran_date,  'RF-', tran_date,  NULL)
             rf_date,
          DECODE (tran_code,
                  'SF', NVL (b.x_out, 0),
                  'SF-', NVL (b.x_out, 0) * -1,
                  'RF', NVL (b.x_out, 0) * -1,
                  'RF-', NVL (b.x_out, 0),
                  'RS', NVL (b.x_out, 0),
                  'RS-', NVL (b.x_out, 0) * -1,
                  0)
             sf_qty_x_out,
          DECODE (tran_code,
                  'SI', tran_date,
                  'SI-', tran_date,
                  'RI', tran_date,
                  'RI-', tran_date,
                  NULL)
             si_date,
          DECODE (tran_code,
                  'SI', b.app_no,
                  'SI-', b.app_no,
                  'RI', b.app_no,
                  'RI-', b.app_no,
                  NULL)
             si_app_no,
          DECODE (tran_code,
                  'SI', b.tran_qty,
                  'SI-', b.tran_qty * -1,
                  'RI', b.tran_qty * -1,
                  'RI-', b.tran_qty,
                  0)
             si_qty,
          DECODE (tran_code,
                  'SI', b.x_out,
                  'SI-', b.x_out * -1,
                  'RI', b.x_out * -1,
                  'RI-', b.x_out,
                  0)
             si_qty_x_out,
          b.remark remark,
          NVL (TRIM (b.vendor_code), TRIM (b.cust_code)) factory,
          tsfer_no
     FROM bnd_trans b, bnd_prtmst c
    WHERE     status = 'O'
          AND b.prt_no = c.prt_no
          AND (c.bnd_ctrl = 'Y' OR c.bg_group_prt IS NOT NULL);

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.ID IS '交易ID';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.PRT_NO IS '料號';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.PERIOD_ID IS '期別';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.TRAN_QTY IS '交易數量';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.TRAN_CODE IS '交易代碼';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.PRT_EDESC IS '料號名稱規格';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.PRT_UOM IS '料號單位';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.BND_CTRL IS '保稅與否';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.BG_GROUP_PRT IS '群組料號';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.TRAN_DATE IS '交易日期';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.PRT_TYPE IS '帳冊別';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.IN_APP_NO IS '進口報單';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.IN_RLS_DATE IS '進否放行日期';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.RM_SLIP_NO IS '原料單據號碼';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.RM_SLIP_DATE IS '原料交易日期';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.IN_QTY IS '保稅進口數';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.NI_QTY IS '非保稅進口數';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.MI_QTY IS '領用數';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.WO_QTY IS '委外領用數';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.RS_QTY IS '外用數';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.MO_QTY IS '其他領用數';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.TI_QTY IS '調撥領用數(進廠)';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.TO_QTY IS '調撥領用數(廠)';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.MR_QTY IS '調撥領用數(出廠)';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.RM_SIF_APP_NO IS '原料內外銷報單';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.RM_SIF_RLS_DATE IS '原料內外銷日期';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.RM_SIF_QTY IS '原料內外銷數量';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.SC_QTY IS '報廢數量';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.IN_SLIP_DATE IS '進口單據日期';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.IN_SLIP_NO IS '進口單據號碼';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.FGI_QTY IS '成品進口數量';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.OUT_SLIP_DATE IS '出廠';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.OUT_SLIP_NO IS '發貨中心單據';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.FGO_QTY IS '成品出倉數';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.FGO_QTY_X_OUT IS '發貨中心出商數';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.SF_DATE IS '外銷出口日期';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.SF_APP_NO IS '外銷報單號碼';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.I_NO IS '發票號碼';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.SF_QTY IS '外銷數量';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.RF_QTY IS '銷貨退回數量';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.RF_DATE IS '銷貨退回日期';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.SF_QTY_X_OUT IS '銷貨退回';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.SI_DATE IS '內銷日期';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.SI_APP_NO IS '內銷報單號碼';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.SI_QTY IS '內銷數量';

COMMENT ON COLUMN MANAGER_STD11V.BND_TXN_VIEW.REMARK IS '備註';
