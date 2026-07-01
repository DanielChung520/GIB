CREATE OR REPLACE PACKAGE MANAGER_STD10V.Bnd_Bom IS
  /* 計算展開數量 */
  FUNCTION Fgc_Qty(v_Pre    IN NUMBER
                  ,v_Qty    IN NUMBER
                  ,v_Prt    IN VARCHAR2
                  ,v_App_Id IN NUMBER
                  ,v_Type   IN VARCHAR2) RETURN NUMBER;

  /*成品折合數量(多階)*/
  PROCEDURE Bnd_Fgc_Tmp(v_Fg_Prt      IN VARCHAR2
                       ,v_Prt         IN VARCHAR2
                       ,v_Qty         IN NUMBER
                       ,v_Seq         IN NUMBER
                       ,v_Level       IN NUMBER
                       ,v_Id          IN OUT NUMBER
                       ,v_Qty_Per     IN NUMBER
                       ,v_Qty_Loss    IN NUMBER
                       ,v_App_Id      IN NUMBER
                       ,v_Fgc_Type    IN VARCHAR2
                       ,v_Option_Line IN OUT NUMBER);
  FUNCTION BND_FGC_PRT(v_type in varchar2,v_phy_no in varchar2,v_group_prt in varchar2) return varchar2;                     
  /* 成品折合數量累計 */
  PROCEDURE Fgc_Ttl(v_Id           IN NUMBER
                   ,v_Prt          IN VARCHAR2
                   ,v_Qty          IN NUMBER
                   ,v_Exp_Qty      IN NUMBER
                   ,v_Group_Prt    IN VARCHAR2
                   ,v_Priority     IN VARCHAR2
                   ,v_Prt_Type     IN VARCHAR2
                   ,v_Sfrm_Flag    IN VARCHAR2
                   ,v_Otran_Qty    IN NUMBER
                   ,v_Sfoption_Prt IN VARCHAR2
                   ,v_Order_Group  IN VARCHAR2);
  /* 成品折合(多階) */
  PROCEDURE Bom_Fgc(v_Phy_No    IN VARCHAR2
                   ,v_Bg_Prt_No IN VARCHAR2
                   ,v_App_Id    IN NUMBER
                   ,v_Type      IN VARCHAR2
                   ,v_Phy_Qty   IN NUMBER
                   ,v_Bfgm_Id   IN NUMBER);
  /* 成品折合(多階)---群組 */
  --  PROCEDURE BOM_FGC_GRP (v_prod in varchar2,v_group in varchar2,v_rev in number,v_type in varchar2,
  --                         v_phy_qty in number,v_year in number,v_id in number,v_line in number);
  /* 盤點成品折合統計 */
  PROCEDURE Bom_Stock_Type(v_Phy_No    IN VARCHAR2
                          ,v_Prt_No    IN VARCHAR2
                          ,v_Prt_Type  IN VARCHAR2
                          ,v_Stk_Type  IN VARCHAR2
                          ,v_Phy_Qty   IN NUMBER
                          ,v_Stk_Id    IN NUMBER
                          ,v_Stk_No    IN VARCHAR2
                          ,v_Group_Prt IN VARCHAR2);
  /* 盤點成品折合(多階) */
  PROCEDURE Bom_Stock_Fgc(v_Phy_No      IN VARCHAR2
                         ,v_Prt_No      IN VARCHAR2
                         ,v_Prt_Type    IN VARCHAR2
                         ,v_Stk_Type    IN VARCHAR2
                         ,v_Phy_Qty     IN NUMBER
                         ,v_Stk_Id      IN NUMBER
                         ,v_Stk_No      IN VARCHAR2
                         ,v_Seq         IN NUMBER
                         ,v_Group_Prt   IN VARCHAR2
                         ,v_App_Id      IN NUMBER
                         ,v_Option_Flag IN VARCHAR2);
  /* 盤點成品折合(多階) */
  --PROCEDURE BOM_STOCK_FGC_GRP (v_phy_no in varchar2,v_prod in varchar2,v_group in varchar2,
  --                            v_rev in number,v_prt_type in varchar2,v_stk_type in varchar2,
  --                           v_phy_qty in number,v_stk_id in number,v_stk_no in varchar2,
  --                           v_seq in number);

  /* APP_ID */
  FUNCTION Find_App_Id(v_Prt_No IN VARCHAR2, v_Date IN DATE) RETURN NUMBER;

  /* APP_NO */
  FUNCTION Find_App_No(v_Prt_No IN VARCHAR2, v_Date IN DATE) RETURN VARCHAR2;

  /* APP_DATE */
  FUNCTION Find_App_Date(v_Prt_No IN VARCHAR2, v_Date IN DATE) RETURN DATE;
  /*半成品替代折合數量(多階)*/
  PROCEDURE Bnd_Sfoption_Fgc_Tmp(v_End_Id IN NUMBER, v_Type IN VARCHAR2);

  PROCEDURE Bnd_Fgc_Tmp01(v_Fg_Prt     IN VARCHAR2
                         ,v_Prt        IN VARCHAR2
                         ,v_Qty        IN NUMBER
                         ,v_Seq        IN NUMBER
                         ,v_Level      IN NUMBER
                         ,v_Id         IN OUT NUMBER
                         ,v_Qty_Per    IN NUMBER
                         ,v_Qty_Loss   IN NUMBER
                         ,v_App_Id     IN NUMBER
                         ,v_Key_Id     IN NUMBER
                         ,v_Qty_Per_n  IN NUMBER
                         ,v_Qty_Loss_n IN NUMBER);

  /* 未申請BOM列印 */
  PROCEDURE Bnd_Fgc_Tmp02(v_Fg_Prt     IN VARCHAR2
                         ,v_Prt        IN VARCHAR2
                         ,v_Qty        IN NUMBER
                         ,v_Seq        IN NUMBER
                         ,v_Level      IN NUMBER
                         ,v_Id         IN OUT NUMBER
                         ,v_Qty_Per    IN NUMBER
                         ,v_Qty_Loss   IN NUMBER
                         ,v_q_Date     IN DATE
                         ,v_Key_Id     IN NUMBER
                         ,v_Qty_Per_n  IN NUMBER
                         ,v_Qty_Loss_n IN NUMBER);
  /*展委外BOM DETAIL*/
  PROCEDURE Exp_Bom_To_Bnd_Wo_Docu_Bom(v_Fg_Prt     IN VARCHAR2
                                      ,v_Prt        IN VARCHAR2
                                      ,v_Qty        IN NUMBER
                                      ,v_Seq        IN NUMBER
                                      ,v_Level      IN NUMBER
                                      ,v_Id         IN OUT NUMBER
                                      ,v_Qty_Per    IN NUMBER
                                      ,v_Qty_Loss   IN NUMBER
                                      ,v_App_Id     IN NUMBER
                                      ,v_Key_Id     IN NUMBER
                                      ,v_Qty_Per_n  IN NUMBER
                                      ,v_Qty_Loss_n IN NUMBER
                                      ,v_Id_d       NUMBER);
END;
/

