CREATE OR REPLACE Package MANAGER_HS.BND_BOM is

PROCEDURE TRUNCATE_BOM_FGC_TEMP; -- ADD in 2013.3.4 NEKO

  /* 計算展開數量 */
   FUNCTION FGC_QTY (v_pre in number,v_qty in number)RETURN number;
  /*成品折合數量(多階)*/
   Procedure  BND_FGC_TMP (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                           v_seq in number,v_level in number,v_id in out number,
                           v_qty_per in number,v_qty_loss in number,v_app_id in number);
  /* 成品折合數量累計 */
   PROCEDURE FGC_TTL (v_id in number,v_prt in varchar2,v_qty in number,v_exp_qty in number,
                      v_group_prt in varchar2,v_priority in varchar2);
  /* 成品折合(多階) */
   PROCEDURE BOM_FGC (v_bg_prt_no in varchar2,v_app_id in number,v_type in varchar2,
                      v_phy_qty in number,v_year in number);
  /* 成品折合(多階)---群組 */
 --  PROCEDURE BOM_FGC_GRP (v_prod in varchar2,v_group in varchar2,v_rev in number,v_type in varchar2,
 --                         v_phy_qty in number,v_year in number,v_id in number,v_line in number);
  /* 盤點成品折合統計 */
   PROCEDURE BOM_STOCK_TYPE (v_phy_no in varchar2,v_prt_no in varchar2,v_prt_type in varchar2,
                             v_stk_type in varchar2,v_phy_qty in number,v_stk_id in number,
                             v_stk_no in varchar2,v_group_prt in varchar2);
  /* 盤點成品折合(多階) */
   PROCEDURE BOM_STOCK_FGC (v_phy_no in varchar2,v_prt_no in varchar2,
                            v_prt_type in varchar2,v_stk_type in varchar2,
                            v_phy_qty in number,v_stk_id in number,v_stk_no in varchar2,
                            v_seq in number,v_group_prt in varchar2);
  /* 盤點成品折合(多階) */
   --PROCEDURE BOM_STOCK_FGC_GRP (v_phy_no in varchar2,v_prod in varchar2,v_group in varchar2,
    --                            v_rev in number,v_prt_type in varchar2,v_stk_type in varchar2,
     --                           v_phy_qty in number,v_stk_id in number,v_stk_no in varchar2,
     --                           v_seq in number);

  /* APP_ID */
   FUNCTION FIND_APP_ID (v_PRT_NO in VARCHAR2,v_DATE in DATE)RETURN number;

     /* APP_NO */
   FUNCTION FIND_APP_NO (v_PRT_NO in VARCHAR2,v_DATE in DATE)RETURN VARCHAR2;

     /* APP_DATE */
   FUNCTION FIND_APP_DATE (v_PRT_NO in VARCHAR2,v_DATE in DATE)RETURN DATE;

   Procedure  BND_FGC_TMP01 (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                           v_seq in number,v_level in number,v_id in out number,
                           v_qty_per in number,v_qty_loss in number,v_app_id in number,V_KEY_ID IN NUMBER,
                           V_QTY_PER_N IN NUMBER,V_QTY_LOSS_N IN NUMBER);

     /* 未申請BOM列印 */
   Procedure  BND_FGC_TMP02 (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                           v_seq in number,v_level in number,v_id in out number,
                           v_qty_per in number,v_qty_loss in number,v_Q_dATE in DATE,V_KEY_ID IN NUMBER,
                           V_QTY_PER_N IN NUMBER,V_QTY_LOSS_N IN NUMBER);
  /*查詢上階BOM*/
   Procedure  BND_FGC_TMP03  (v_fg_prt in varchar2,v_key_id in varchar2,v_qdate in date);			   
END; 
