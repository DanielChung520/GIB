CREATE OR REPLACE PACKAGE Bnd_Bom IS
  --------------------------------
  --20130301:Kyle:結算報廢折合時要記錄報廢清冊編號
  --------------------------------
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
  FUNCTION Bnd_Fgc_Prt(v_Type      IN VARCHAR2
                      ,v_Phy_No    IN VARCHAR2
                      ,v_Group_Prt IN VARCHAR2) RETURN VARCHAR2;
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
                   
  PROCEDURE Bom_Fgc(v_Phy_No    IN VARCHAR2
                   ,v_Bg_Prt_No IN VARCHAR2
                   ,v_App_Id    IN NUMBER
                   ,v_Type      IN VARCHAR2
                   ,v_Phy_Qty   IN NUMBER
                   ,v_Bfgm_Id   IN NUMBER
                   ,v_Scr_No    in varchar2 --記錄報廢清冊編號 --Add By Kyle : 20130301
                   );                   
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
CREATE OR REPLACE PACKAGE BODY Bnd_Bom IS
  FUNCTION Fgc_Qty(v_Pre    IN NUMBER
                  ,v_Qty    IN NUMBER
                  ,v_Prt    IN VARCHAR2
                  ,v_App_Id IN NUMBER
                  ,v_Type   IN VARCHAR2) RETURN NUMBER IS
    v_Size Bnd_Parameter.Value%TYPE;
    v_Ttl  NUMBER;
  BEGIN
    BEGIN
      SELECT Batch_Qty INTO v_Size FROM Bnd_Bom_m WHERE Prt_No = v_Prt;
      IF v_Size IS NULL THEN
        SELECT Nvl(VALUE, 1) INTO v_Size FROM Bnd_Parameter WHERE Id = 4;
      END IF;
    END;
    IF v_Type = 'P' THEN
      ---單位用量
      v_Ttl := Nvl(v_Pre, 0) * Nvl(v_Qty, 0) / v_Size;
    ELSE
      v_Ttl := Nvl(v_Pre, 0) * Nvl(v_Qty, 0);
    END IF;
    RETURN v_Ttl;
  END Fgc_Qty;
  -----------------------------------------------------------------------------------------------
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
                       ,v_Option_Line IN OUT NUMBER) IS
    CURSOR c IS
      SELECT Line
            ,a.Bg_Prt_No
            ,a.Prt_No
            ,Nvl(Qty_Per, 0) Qty_Per
            ,Nvl(Qty_Loss, 0) Qty_Loss
            ,(Nvl(Qty_Per, 0) + Nvl(Qty_Loss, 0)) Qty_Use
            ,Order_Line
            ,Seq
            ,b.Bg_Group_Prt
            ,a.Bnd_Ctrl
            ,b.Prt_Type --decode(b.prt_type,'SF','FG','MA','RM',prt_type)prt_type
        FROM Bnd_Bom_d a, Bnd_Prtmst b
       WHERE a.Bg_Prt_No = v_Prt
         AND Nvl(Seq, -1) <= Nvl(v_Seq, 100000)
         AND a.Prt_No = b.Prt_No(+)
         AND a.App_Id IS NOT NULL --(列入考慮)
         AND EXISTS
       (SELECT 'X'
                FROM Bnd_Bom_App c
               WHERE App_Id = v_App_Id
                 AND c.Beg_Date BETWEEN Nvl(a.Beg_Date, c.Beg_Date) AND
                     Nvl(a.End_Date, c.Beg_Date))
       ORDER BY Order_Line;
    a_Qty_Per     NUMBER;
    a_Qty_Loss    NUMBER;
    a_Qty_Use     NUMBER;
    a_Batch_Qty   NUMBER;
    v_Site_Per    Bnd_Decimal.Site%TYPE;
    v_Site_Ttl    Bnd_Decimal.Site%TYPE;
    v_Sfrm_Flag   VARCHAR2(1);
    v_Option_Prt  Bnd_Prtmst.Prt_No%TYPE;
    v_Option_Type Bnd_Prtmst.Prt_Type%TYPE;
    v_Option_Ctrl Bnd_Prtmst.Bnd_Ctrl%TYPE;
  BEGIN
    SELECT Site INTO v_Site_Per FROM Bnd_Decimal WHERE Code = 3;
    SELECT Site INTO v_Site_Ttl FROM Bnd_Decimal WHERE Code = 4;
    FOR C1 IN c LOOP
      v_Id       := Nvl(v_Id, 0) + 1;
      a_Qty_Per  := Fgc_Qty(v_Qty_Per + v_Qty_Loss
                           ,C1.Qty_Per
                           ,v_Prt
                           ,v_App_Id
                           ,'P');
      a_Qty_Loss := Fgc_Qty(v_Qty_Per + v_Qty_Loss
                           ,C1.Qty_Loss
                           ,v_Prt
                           ,v_App_Id
                           ,'P');
      IF C1.Prt_Type IN ('RM', 'MA') THEN
        a_Qty_Per  := Round((a_Qty_Per + a_Qty_Loss), v_Site_Per);
        a_Qty_Loss := 0;
        a_Qty_Use  := Fgc_Qty(v_Qty, a_Qty_Per, v_Prt, v_App_Id, 'A');
        a_Qty_Use  := Round(a_Qty_Use, v_Site_Ttl);
      
      ELSE
        a_Qty_Use := Fgc_Qty(v_Qty
                            ,(a_Qty_Per + a_Qty_Loss)
                            ,v_Prt
                            ,v_App_Id
                            ,'A');
      END IF;
      v_Option_Prt  := C1.Prt_No;
      v_Option_Type := C1.Prt_Type;
      v_Option_Ctrl := C1.Bnd_Ctrl;
      v_Sfrm_Flag   := 'N';
      IF C1.Bg_Group_Prt IS NOT NULL THEN
        ---判斷是否為原料/半成品替代
        BEGIN
          SELECT 'Y'
            INTO v_Sfrm_Flag
            FROM Bnd_Sfrm_Group_v
           WHERE Bg_Group_Prt = C1.Bg_Group_Prt;
        EXCEPTION
          WHEN No_Data_Found THEN
            v_Sfrm_Flag := 'N';
        END;
        IF v_Sfrm_Flag = 'Y' THEN
          ----原料/半成品替代
          DECLARE
            CURSOR d IS
              SELECT Prt_No, Prt_Type, Nvl(Bnd_Ctrl, 'N') Bnd_Ctrl
                FROM Bnd_Prtmst
               WHERE Bg_Group_Prt = C1.Bg_Group_Prt
                 AND Prt_Type IN ('RM', 'SF')
               ORDER BY Decode(Substrb(Prt_No, -2), '-P', 1, 2)
                       ,Decode(Prt_Type, 'RM', 1, 2)
                       ,Decode(Bnd_Ctrl, 'Y', 1, 2)
                       ,Prt_No;
          BEGIN
            FOR D1 IN d LOOP
              v_Option_Prt  := D1.Prt_No; ---以第一顆料號帶到bnd_fgc_temp
              v_Option_Type := D1.Prt_Type;
              v_Option_Ctrl := D1.Bnd_Ctrl;
              EXIT;
            END LOOP;
          END;
        END IF;
      END IF;
      INSERT INTO Bnd_Fgc_Temp
        (Fg_Prt_No
        ,Lev
        ,Group_Prt
        ,Bg_Prt_No
        ,Prt_No
        ,Line
        ,Seq
        ,Qty_Per
        ,Qty_Loss
        ,Exp_Qty_Per
        ,Exp_Qty_Loss
        ,Exp_Qty
        ,App_Id
        ,Bnd_Ctrl
        ,Prt_Type
        ,Sfrm_Flag)
      VALUES
        (v_Fg_Prt
        ,v_Level + 1
        ,C1.Bg_Group_Prt
        ,C1.Bg_Prt_No
        ,v_Option_Prt
        , /*c1.PRT_NO*/v_Id
        ,C1.Seq
        ,C1.Qty_Per
        ,C1.Qty_Loss
        ,a_Qty_Per
        ,a_Qty_Loss
        ,a_Qty_Use
        ,v_App_Id
        ,v_Option_Ctrl
        ,v_Option_Type /*C1.BND_CTRL,c1.prt_type*/
        ,v_Sfrm_Flag);
      --if c1.prt_type in ('FG','SF') then
      IF v_Option_Type IN ('FG', 'SF') THEN
        Bnd_Fgc_Tmp(v_Fg_Prt
                   ,v_Option_Prt
                   , /*c1.prt_no*/v_Qty
                   ,NULL
                   ,v_Level + 1
                   ,v_Id
                   ,a_Qty_Per
                   ,a_Qty_Loss
                   ,v_App_Id
                   ,v_Fgc_Type
                   ,v_Option_Line);
      END IF;
    END LOOP;
  END Bnd_Fgc_Tmp;
  -----------------------------------------------------------------------------------------------
  FUNCTION BND_FGC_PRT(v_type in varchar2,v_phy_no in varchar2,v_group_prt in varchar2) return varchar2 IS
    v_fgc_prt  bnd_prtmst.prt_no%type;
  BEGIN  	
  	---群組下沒有可折合數>0的原物料,也沒有半成品替代，依序找下列料號做折合
  	if v_type = 'TXN' then
      ---1. 有非保稅進口數+上年結轉非保稅數的非保稅料
      ---2. 有保稅進口數+上年結轉保稅數的保稅料
      ---3. 非保稅的最小料號
      ---4. 保稅的最小料號                
      ----------1. 有非保稅進口數+上年結轉非保稅數的非保稅料  
       select min(prt_no) into v_fgc_prt from bnd_phy_analysis
        where phy_no = v_phy_no 
          and bg_group_prt = v_group_prt
          and nvl(n_beg_qty,0) + nvl(n_ttl_in,0) > 0
          and prt_no in (select prt_no from bnd_prtmst 
                          where nvl(bnd_ctrl,'N') = 'N' and bg_group_prt = v_group_prt);
       if v_fgc_prt is null then---2. 有保稅進口數+上年結轉保稅數的保稅料
          select min(prt_no) into v_fgc_prt from bnd_phy_analysis
           where phy_no = v_phy_no 
             and bg_group_prt = v_group_prt
             and nvl(b_beg_qty,0) + nvl(b_ttl_in,0) > 0
             and prt_no in (select prt_no from bnd_prtmst 
                             where nvl(bnd_ctrl,'N') = 'Y' and bg_group_prt = v_group_prt);  
       end if;
       if v_fgc_prt is null then---3. 非保稅的第一顆料
          select min(prt_no) into v_fgc_prt from bnd_prtmst 
           where nvl(bnd_ctrl,'N') = 'N' and bg_group_prt = v_group_prt; 
       end if;	 
       if v_fgc_prt is null then---4. 保稅的第一顆料 
          select min(prt_no) into v_fgc_prt from bnd_prtmst 
           where nvl(bnd_ctrl,'N') = 'Y' and bg_group_prt = v_group_prt; 
       end if;
    else--STK
      ---(不能折在非保稅料號，如此盤點數會轉到下年度保稅數)
      ---1. 有保稅進口數+上年結轉保稅數的保稅料
      ---2. 保稅的最小料號  
      ----------------------------------------------------------------------------------------------                   
      ---1. 有保稅進口數+上年結轉保稅數的保稅料
      select min(prt_no) into v_fgc_prt from bnd_phy_analysis
       where phy_no = v_phy_no 
         and bg_group_prt = v_group_prt
         and nvl(b_beg_qty,0) + nvl(b_ttl_in,0) > 0
         and prt_no in (select prt_no from bnd_prtmst 
       where nvl(bnd_ctrl,'N') = 'Y' and bg_group_prt = v_group_prt);  
       if v_fgc_prt is null then---2. 保稅的第一顆料 
          select min(prt_no) into v_fgc_prt from bnd_prtmst 
           where nvl(bnd_ctrl,'N') = 'Y' and bg_group_prt = v_group_prt; 
        end if;       	
     end if;  
     return v_fgc_prt;        
  END BND_FGC_PRT;
  -----------------------------------------------------------------------------------------------    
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
                   ,v_Order_Group  IN VARCHAR2) IS
  BEGIN
    /*update bnd_fgc_d set qty_requ = nvl(qty_requ,0) + nvl(v_qty,0),
                         exp_qty =  nvl(exp_qty,0) + nvl(v_exp_qty,0)
     where bfgm_id = v_id
       and prt_no = v_prt;
    if sql%notfound then*/
    INSERT INTO Bnd_Fgc_d
      (Bfgm_Id
      ,Prt_No
      ,Qty_Requ
      ,Exp_Qty
      ,Bg_Group_Prt
      ,Priority
      ,Prt_Type
      ,Sfrm_Flag
      ,Otran_Qty
      ,Sf_Option_Prt
      ,Order_Group)
    VALUES
      (v_Id
      ,v_Prt
      ,v_Qty
      ,v_Exp_Qty
      ,v_Group_Prt
      ,v_Priority
      ,v_Prt_Type
      ,v_Sfrm_Flag
      ,v_Otran_Qty
      ,v_Sfoption_Prt
      ,v_Order_Group);
    -- end if;
  END Fgc_Ttl;
  -----------------------------------------------------------------------------------------------
  /*成品折合數量(多階)*/
  PROCEDURE Bom_Fgc(v_Phy_No    IN VARCHAR2
                   ,v_Bg_Prt_No IN VARCHAR2
                   ,v_App_Id    IN NUMBER
                   ,v_Type      IN VARCHAR2
                   ,v_Phy_Qty   IN NUMBER
                   ,v_Bfgm_Id   IN NUMBER) IS
  BEGIN
    Bom_Fgc(v_Phy_No --IN VARCHAR2
           ,v_Bg_Prt_No --IN VARCHAR2
           ,v_App_Id --IN NUMBER
           ,v_Type --IN VARCHAR2
           ,v_Phy_Qty --IN NUMBER
           ,v_Bfgm_Id --IN NUMBER
           ,NULL --v_Scr_No in varchar2 --報廢清冊編號 --Add By Kyle : 20130301
            );
  END Bom_Fgc;

                   
  PROCEDURE Bom_Fgc(v_Phy_No    IN VARCHAR2
                   ,v_Bg_Prt_No IN VARCHAR2
                   ,v_App_Id    IN NUMBER
                   ,v_Type      IN VARCHAR2
                   ,v_Phy_Qty   IN NUMBER
                   ,v_Bfgm_Id   IN NUMBER
                   ,v_Scr_No in varchar2 --報廢清冊編號 --Add By Kyle : 20130301
                   ) IS
    CURSOR c IS
      SELECT a.Prt_No
            ,a.Group_Prt
            ,a.Priority
            ,Exp_Qty_Per  Qty_Per
            ,Exp_Qty_Loss Qty_Loss
            ,Seq
            ,Exp_Qty
            ,b.Prt_Type
            ,Sfrm_Flag -- sum(exp_qty)exp_qty
        FROM Bnd_Fgc_Temp a, bnd_prtmst b--Bnd_Rma_Analysis_v b
       WHERE a.Prt_No = b.Prt_No
           and b.prt_type in ('RM','MA');
    -- group by a.prt_no,a.group_prt,a.priority,EXP_QTY_PER,EXP_QTY_LOSS,seq;
    v_Value           VARCHAR2(1);
    v_Fgc_Id          NUMBER;
    v_Year            Bnd_Phy.Year%TYPE;
    v_Beg_Date        DATE;
    v_Option_Prt      Bnd_Prtmst.Prt_No%TYPE;
    v_Order_Group     Bnd_Prtmst.Bg_Group_Prt%TYPE;
    v_fgc_prt         bnd_prtmst.prt_no%type;
    v_fgc_priority    bnd_prtmst.priority%type;
    v_fgc_ptype       bnd_prtmst.prt_type%type;
    v_Cnt             NUMBER := 0;    
  BEGIN
    v_Value := Bnd_Lookup.Para(14, 1);
    BEGIN
      SELECT YEAR INTO v_Year FROM Bnd_Phy WHERE No = v_Phy_No;
    EXCEPTION
      WHEN No_Data_Found THEN
        NULL;
    END;
    BEGIN
      SELECT Beg_Date
        INTO v_Beg_Date
        FROM Bnd_Bom_App
       WHERE App_Id = v_App_Id;
    EXCEPTION
      WHEN No_Data_Found THEN
        v_Beg_Date := SYSDATE;
    END;
    IF v_Bfgm_Id IS NULL THEN
      ---非半成品原料替代
      v_Option_Prt  := NULL;
      v_Order_Group := NULL;
      BEGIN
        SELECT Bnd_Fgc_m_Seq.Nextval INTO v_Fgc_Id FROM Dual;
        INSERT INTO Bnd_Fgc_m
          (Id, Bg_Prt_No, App_Id, TYPE, Phy_Qty, YEAR, Phy_No
          ,Scr_No --報廢清冊編號 --Add By Kyle : 20130301
          )
        VALUES
          (v_Fgc_Id
          ,v_Bg_Prt_No
          ,v_App_Id
          ,v_Type
          ,v_Phy_Qty
          ,v_Year
          ,v_Year
          ,v_Scr_No --報廢清冊編號 --Add By Kyle : 20130301
          );
      END;
    ELSE
      ---半成品原料替代折合
      v_Fgc_Id     := v_Bfgm_Id;
      v_Option_Prt := v_Bg_Prt_No;
      BEGIN
        ---order_group 放半成品的群組
        SELECT Bg_Group_Prt
          INTO v_Order_Group
          FROM Bnd_Prtmst
         WHERE Prt_No = v_Bg_Prt_No;
      EXCEPTION
        WHEN No_Data_Found THEN
          v_Order_Group := NULL;
      END;
    END IF;
    FOR C1 IN c LOOP
    	v_fgc_prt := null;
    	v_fgc_ptype := null;
    	v_fgc_priority := null;
      IF v_Bfgm_Id IS NULL THEN
        ---非半成品原料替代
        v_Order_Group := C1.Group_Prt;
      END IF;
      IF C1.Group_Prt IS NULL THEN
        --非擇一使用
        Fgc_Ttl(v_Fgc_Id
               ,C1.Prt_No
               ,C1.Exp_Qty
               ,C1.Qty_Per + C1.Qty_Loss
               ,C1.Group_Prt
               ,NULL
               ,C1.Prt_Type
               ,C1.Sfrm_Flag
               ,v_Phy_Qty
               ,v_Option_Prt
               ,v_Order_Group);
      ELSIF C1.Group_Prt IS NOT NULL THEN
      	 if v_value = 'A' then
            select count(1) into v_cnt from bnd_prtmst
             where (prt_type in ('RM','MA')
               and bg_group_prt = c1.group_prt
               and prt_no in (select prt_no from bnd_phy_analysis where phy_no = v_phy_no and nvl(Fgc_Bal_Qty,0) > 0))
                or (prt_type = 'SF'
               and bg_group_prt = c1.group_prt);
            if v_cnt = 0 then
            	 v_fgc_prt := BND_FGC_PRT('TXN',v_phy_no,c1.group_prt);  
            	 if v_fgc_prt is not null then
              	  select priority,prt_type into v_fgc_priority,v_fgc_ptype from bnd_prtmst where prt_no = v_fgc_prt; 
               end if;	  
            end if;	     
         end if;            	
        --------------擇一使用
        IF v_Value = 'B' or (v_value = 'A' and v_cnt = 0) THEN
          --採單一料號折合制
          Fgc_Ttl(v_Fgc_Id
                 ,nvl(v_fgc_prt,C1.Prt_No)
                 ,C1.Exp_Qty
                 ,C1.Qty_Per + C1.Qty_Loss
                 ,C1.Group_Prt
                 ,NULL
                 ,nvl(v_fgc_ptype,C1.Prt_Type)
                 ,C1.Sfrm_Flag
                 ,v_Phy_Qty
                 ,v_Option_Prt
                 ,v_Order_Group);
        ELSE
          DECLARE
            CURSOR Bnd_Option IS
              SELECT a.Prt_No, to_number(a.Priority)Priority,Prt_Type,
                     nvl(b.bnd_ctrl,'N')bnd_ctrl,nvl(nt_price,0) nt_price,nvl(Fgc_Bal_Qty,0)Fgc_Bal_Qty
                FROM Bnd_Prtmst a,bnd_phy_analysis b
               WHERE phy_no = v_phy_no
                 and a.Bg_Group_Prt = C1.Group_Prt
                 AND Prt_Type in ('RM','MA')
                 and nvl(Fgc_Bal_Qty,0) > 0                 
              --  and group_beg_date <= v_beg_Date
              union 
              select Prt_No, to_number(Priority)Priority,Prt_Type,
                     nvl(bnd_ctrl,'N')bnd_ctrl,0 nt_price,0 fgc_bal_qty
                FROM Bnd_Prtmst
               WHERE Bg_Group_Prt = C1.Group_Prt
                 AND Prt_Type = 'SF'               
               ORDER BY 3,4 desc,2,5 desc,1;
            v_Cnt1       NUMBER := 0;
            v_Qty        NUMBER;
            v_Option_Qty NUMBER;
            v_Exp_Qty    NUMBER; -------當階展開數量
            a_Use_Option NUMBER;
            v_Base_Qty   NUMBER;
          BEGIN
            v_Exp_Qty := C1.Qty_Per + C1.Qty_Loss; -------當階展開數量
            v_Qty     := C1.Exp_Qty; -----計算當階使用量
		            FOR Q1 IN Bnd_Option LOOP
		              v_Cnt1       := Nvl(v_Cnt1, 0) + 1;
		              a_Use_Option := 0;
		              v_Base_Qty   := 0;
		              IF v_Qty > 0 THEN
		                --(3)
		                IF Nvl(v_Cnt1, 0) <> Nvl(v_Cnt, 0) AND Q1.Prt_Type <> 'SF' THEN
		                  -----------------------------------------------------------------------------
		                  v_option_qty := q1.Fgc_Bal_Qty;
		                  -----------------------------------------------------------------------------
		                  IF v_Option_Qty > 0 THEN
		                    -----尚有餘數可折
		                    IF v_Qty > v_Option_Qty THEN
		                      v_Base_Qty := Trunc(v_Option_Qty / v_Exp_Qty); --算出符合的用量,剔除不整除的狀況
		                    ELSE
		                      v_Base_Qty := Trunc(v_Qty / v_Exp_Qty); --算出符合的用量,剔除不整除的狀況
		                    END IF;
		                    IF v_Base_Qty > 0 THEN
		                      a_Use_Option := v_Base_Qty * v_Exp_Qty;
		                    ELSE
		                      a_Use_Option := 0;
		                    END IF;
		                    v_Qty := v_Qty - a_Use_Option;
		                  END IF;
		                ELSE
		                  ------最後一顆料 or 半成品
		                  a_Use_Option := v_Qty;
		                  v_Base_Qty   := v_Qty / v_Exp_Qty;
		                END IF;
		              END IF; ---(3)
		              IF a_Use_Option > 0 THEN
		                Fgc_Ttl(v_Fgc_Id
		                       ,Q1.Prt_No
		                       ,a_Use_Option
		                       ,v_Exp_Qty
		                       ,C1.Group_Prt
		                       ,Q1.Priority
		                       ,Q1.Prt_Type
		                       ,C1.Sfrm_Flag
		                       ,v_Base_Qty
		                       ,v_Option_Prt
		                       ,v_Order_Group);
		               if q1.prt_type in ('RM','MA') then----------------        
		                IF v_Type IN ('RI', 'RF') THEN
		                  ---複運進口可折合數餘量要加回
		                  UPDATE Bnd_Phy_Analysis
		                     SET Ri_Bal_Qty = Ri_Bal_Qty + a_Use_Option
		                   WHERE Phy_No = v_Phy_No
		                     AND Prt_No = Q1.Prt_No;
		                ELSE
		                  a_Use_Option := a_Use_Option * -1; ---非複運進口可折合數餘量要扣減
		                END IF;
		                UPDATE Bnd_Phy_Analysis
		                   SET Fgc_Bal_Qty = Fgc_Bal_Qty + a_Use_Option
		                 WHERE Phy_No = v_Phy_No
		                   AND Prt_No = Q1.Prt_No;
		               end if;    
		              END IF; ----a_use_option > 0
              END LOOP; --q1
          END;
        END IF; --採單一料號折合制
      END IF; --------------擇一使用
    END LOOP; ---c1
  END Bom_Fgc;
  -----------------------------------------------------------------------------------------------
  PROCEDURE Bom_Stock_Type(v_Phy_No    IN VARCHAR2
                          ,v_Prt_No    IN VARCHAR2
                          ,v_Prt_Type  IN VARCHAR2
                          ,v_Stk_Type  IN VARCHAR2
                          ,v_Phy_Qty   IN NUMBER
                          ,v_Stk_Id    IN NUMBER
                          ,v_Stk_No    IN VARCHAR2
                          ,v_Group_Prt IN VARCHAR2) IS
  BEGIN
    IF v_Prt_Type IN ('FG', 'SF') AND v_Stk_Type IN ('1', '4', '5') THEN
      Bnd_Process.Update_Stock_Sum(v_Phy_No
                                  ,v_Prt_No
                                  ,v_Phy_Qty
                                  ,'FG'
                                  ,v_Stk_No
                                  ,v_Stk_Id
                                  ,v_Group_Prt);
    ELSIF v_Prt_Type = 'FG' AND v_Stk_Type = '2' THEN
      Bnd_Process.Update_Stock_Sum(v_Phy_No
                                  ,v_Prt_No
                                  ,v_Phy_Qty
                                  ,'WFG'
                                  ,v_Stk_No
                                  ,v_Stk_Id
                                  ,v_Group_Prt);
    ELSIF v_Prt_Type = 'SF' AND v_Stk_Type = '2' THEN
      Bnd_Process.Update_Stock_Sum(v_Phy_No
                                  ,v_Prt_No
                                  ,v_Phy_Qty
                                  ,'WSF'
                                  ,v_Stk_No
                                  ,v_Stk_Id
                                  ,v_Group_Prt);
    ELSIF v_Stk_Type = '3' THEN
      Bnd_Process.Update_Stock_Sum(v_Phy_No
                                  ,v_Prt_No
                                  ,v_Phy_Qty
                                  ,'CHK'
                                  ,v_Stk_No
                                  ,v_Stk_Id
                                  ,v_Group_Prt);
    END IF;
  END Bom_Stock_Type;
  -----------------------------------------------------------------------------------------------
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
                         ,v_Option_Flag IN VARCHAR2) IS
    CURSOR c IS
      SELECT a.Prt_No
            ,a.Group_Prt
            ,a.Priority
            ,Exp_Qty_Per  Qty_Per
            ,Exp_Qty_Loss Qty_Loss
            ,Seq
            ,Exp_Qty
            ,b.Prt_Type
            ,Sfrm_Flag ---sum(exp_qty) exp_qty
        FROM Bnd_Fgc_Temp a, bnd_prtmst b---Bnd_Rma_Analysis_v b
       WHERE a.Prt_No = b.Prt_No 
       and  a.prt_type in ('RM','MA');
    --group by a.prt_no,a.group_prt,a.priority,EXP_QTY_PER ,EXP_QTY_LOSS ,seq;
    v_Year        NUMBER;
    v_Value       VARCHAR2(1);
    v_Area        VARCHAR2(1);
    v_Beg_Date    DATE;
    v_Option_Prt  Bnd_Prtmst.Prt_No%TYPE;
    v_Order_Group Bnd_Prtmst.Bg_Group_Prt%TYPE;
    v_fgc_prt         bnd_prtmst.prt_no%type;
    v_fgc_priority    bnd_prtmst.priority%type;
    v_fgc_ptype       bnd_prtmst.prt_type%type; 
    v_Cnt         NUMBER := 0;       
  BEGIN
    IF v_Option_Flag = 'Y' THEN
      ---半成品替代往下展的
      v_Option_Prt := v_Prt_No;
      BEGIN
        ---order_group 放半成品的群組
        SELECT Bg_Group_Prt
          INTO v_Order_Group
          FROM Bnd_Prtmst
         WHERE Prt_No = v_Prt_No;
      EXCEPTION
        WHEN No_Data_Found THEN
          v_Order_Group := NULL;
      END;
    ELSE
      v_Option_Prt  := NULL;
      v_Order_Group := NULL;
    END IF;
    SELECT YEAR INTO v_Year FROM Bnd_Phy WHERE No = v_Phy_No;
    v_Value := Bnd_Lookup.Para(14, 1);
    v_Area  := Bnd_Lookup.Para(12, 1);
    BEGIN
      SELECT Beg_Date
        INTO v_Beg_Date
        FROM Bnd_Bom_App
       WHERE App_Id = v_App_Id;
    EXCEPTION
      WHEN No_Data_Found THEN
        v_Beg_Date := SYSDATE;
    END;
    FOR C1 IN c LOOP
    	v_fgc_prt := null;
    	v_fgc_ptype := null;
    	v_fgc_priority := null;
      IF v_Option_Flag <> 'Y' THEN
        ---非半成品替代往下展的
        v_Order_Group := C1.Group_Prt;
      END IF;
      if C1.Group_Prt IS NOT NULL AND v_Value = 'A' THEN---群組下有沒有可折合數>0的原物料,或有半成品替代
      	 select count(1) into v_cnt from bnd_prtmst
          where (prt_type in ('RM','MA')
            and bg_group_prt = c1.group_prt
            and prt_no in (select prt_no from bnd_phy_analysis where phy_no = v_phy_no and nvl(stk_Bal_Qty,0) > 0))
             or (prt_type = 'SF'
            and bg_group_prt = c1.group_prt);
         if v_cnt = 0 then
         	  v_fgc_prt := BND_FGC_PRT('STK',v_phy_no,c1.group_prt);   
            if v_fgc_prt is not null then
               select priority,prt_type into v_fgc_priority,v_fgc_ptype from bnd_prtmst where prt_no = v_fgc_prt;
            end if;
         end if;        
      end if;      
      IF C1.Group_Prt IS NULL OR v_Value = 'B' or (C1.Group_Prt IS NOT NULL AND v_Value = 'A' and v_cnt = 0) THEN
        INSERT INTO Bnd_Stock_Fgc
          (Phy_No
          ,Stk_Id
          ,Prt_No
          ,Qty_Requ
          ,Exp_Qty
          ,Otran_Qty
          ,Sfrm_Flag
          ,Sf_Option_Prt
          ,Group_Prt
          ,Order_Group,prt_type)
        VALUES
          (v_Phy_No
          ,v_Stk_Id
          ,nvl(v_fgc_prt,C1.Prt_No)
          ,C1.Exp_Qty
          ,C1.Qty_Per + C1.Qty_Loss
          ,v_Phy_Qty
          ,C1.Sfrm_Flag
          ,v_Option_Prt
          ,C1.Group_Prt
          ,v_Order_Group,nvl(v_fgc_ptype,c1.prt_type));
        IF v_Seq IS NULL THEN
          Bom_Stock_Type(v_Phy_No
                        ,nvl(v_fgc_prt,C1.Prt_No)
                        ,v_Prt_Type
                        ,v_Stk_Type
                        ,C1.Exp_Qty
                        ,v_Stk_Id
                        ,v_Stk_No
                        ,C1.Group_Prt);
        ELSE
          Bom_Stock_Type(v_Phy_No
                        ,nvl(v_fgc_prt,C1.Prt_No)
                        ,'SF'
                        ,v_Stk_Type
                        ,C1.Exp_Qty
                        ,v_Stk_Id
                        ,v_Stk_No
                        ,C1.Group_Prt);
        END IF;
      ELSIF C1.Group_Prt IS NOT NULL AND v_Value = 'A' and v_cnt > 0 THEN
        DECLARE
          CURSOR Bnd_Option IS
              SELECT a.Prt_No, to_number(a.Priority)Priority,Prt_Type,
                     nvl(b.bnd_ctrl,'N')bnd_ctrl,nvl(nt_price,0) nt_price,nvl(stk_Bal_Qty,0)stk_Bal_Qty
                FROM Bnd_Prtmst a,bnd_phy_analysis b
               WHERE phy_no = v_phy_no
                 and a.Bg_Group_Prt = C1.Group_Prt
                 AND Prt_Type in ('RM','MA')
                 and nvl(stk_Bal_Qty,0) > 0                 
              --  and group_beg_date <= v_beg_Date
              union 
              select Prt_No, to_number(Priority)Priority,Prt_Type,
                     nvl(bnd_ctrl,'N')bnd_ctrl,0 nt_price,0 stk_bal_qty
                FROM Bnd_Prtmst
               WHERE Bg_Group_Prt = C1.Group_Prt
                 AND Prt_Type = 'SF'               
               ORDER BY 3,4,2,5 desc,1;
          v_Cnt1       NUMBER := 0;
          v_Qty        NUMBER;
          v_Option_Qty NUMBER;
          v_Exp_Qty    NUMBER; -------當階展開數量
          a_Use_Option NUMBER;
          v_Base_Qty   NUMBER;
        BEGIN
          v_Exp_Qty := C1.Qty_Per + C1.Qty_Loss; -------當階展開數量
          v_Qty     := C1.Exp_Qty; -----計算當階使用量  
          FOR Q1 IN Bnd_Option LOOP
            v_Cnt1       := Nvl(v_Cnt1, 0) + 1;
            a_Use_Option := 0;
            v_Base_Qty   := 0;
            IF v_Qty > 0 THEN
              IF Nvl(v_Cnt1, 0) <> Nvl(v_Cnt, 0) AND Q1.Prt_Type <> 'SF' THEN
                -----------------------------------------------------------------------------
                v_Option_Qty := q1.stk_bal_qty;
                -----------------------------------------------------------------------------
                IF v_Option_Qty > 0 THEN
                  -----尚有餘數可折
                  IF v_Qty > v_Option_Qty THEN
                    v_Base_Qty := Trunc(v_Option_Qty / v_Exp_Qty); --算出符合的用量,剔除不整除的狀況
                  ELSE
                    v_Base_Qty := Trunc(v_Qty / v_Exp_Qty); --算出符合的用量,剔除不整除的狀況
                  END IF;
                  IF v_Base_Qty > 0 THEN
                    a_Use_Option := v_Base_Qty * v_Exp_Qty;
                  ELSE
                    a_Use_Option := 0;
                  END IF;
                  v_Qty := v_Qty - a_Use_Option;
                END IF;
              ELSE
                ------最後一顆料 or 半成品
                a_Use_Option := v_Qty;
                v_Base_Qty   := v_Qty / v_Exp_Qty;
              END IF;
            END IF;--v_Qty > 0 
            IF a_Use_Option > 0 THEN
              INSERT INTO Bnd_Stock_Fgc
                (Phy_No
                ,Stk_Id
                ,Prt_No
                ,Qty_Requ
                ,Exp_Qty
                ,Prt_Type
                ,Otran_Qty
                ,Sfrm_Flag
                ,Sf_Option_Prt
                ,Group_Prt
                ,Order_Group)
              VALUES
                (v_Phy_No
                ,v_Stk_Id
                ,Q1.Prt_No
                ,a_Use_Option
                ,v_Exp_Qty
                ,Q1.Prt_Type
                ,v_Base_Qty
                ,C1.Sfrm_Flag
                ,v_Option_Prt
                ,C1.Group_Prt
                ,v_Order_Group);
              IF Q1.Prt_Type IN ('RM', 'MA') THEN
                IF v_Seq IS NULL THEN
                  Bom_Stock_Type(v_Phy_No
                                ,Q1.Prt_No
                                ,v_Prt_Type
                                ,v_Stk_Type
                                ,a_Use_Option
                                ,v_Stk_Id
                                ,v_Stk_No
                                ,C1.Group_Prt);
                ELSE
                  Bom_Stock_Type(v_Phy_No
                                ,Q1.Prt_No
                                ,'SF'
                                ,v_Stk_Type
                                ,a_Use_Option
                                ,v_Stk_Id
                                ,v_Stk_No
                                ,C1.Group_Prt);
                END IF;
                UPDATE Bnd_Phy_Analysis
                   SET Stk_Bal_Qty = Nvl(Stk_Bal_Qty, 0) - a_Use_Option
                 WHERE Phy_No = v_Phy_No
                   AND Prt_No = Q1.Prt_No;
              END IF;--RM/MA
            END IF;--a_Use_Option > 0
          END LOOP;  
         END;
      END IF;
    END LOOP;
  END Bom_Stock_Fgc;
  -----------------------------------------------------------------------------------------------
  FUNCTION Find_App_Id(v_Prt_No IN VARCHAR2, v_Date IN DATE) RETURN NUMBER IS
    v_App_Id Bnd_Bom_App.App_Id%TYPE;
  BEGIN
    BEGIN
      SELECT a.App_Id
        INTO v_App_Id
        FROM Bnd_Bom_App a, Bnd_Bom_List b
       WHERE a.App_Id = b.App_Id
         AND (a.App_Id) IN
             (SELECT MAX(d.App_Id)
                FROM Bnd_Bom_List c, Bnd_Bom_App d
               WHERE c.App_Id = (SELECT MAX(e.App_Id)
                                   FROM Bnd_Bom_App e, Bnd_Bom_List f
                                  WHERE e.App_Id = f.App_Id
                                    AND f.Prt_No = c.Prt_No
                                    AND e.App_Date <= v_Date)
                 AND c.App_Id = d.App_Id
                 AND c.Prt_No = v_Prt_No
              /*AND APP_NO IS NOT NULL*/
              );
    EXCEPTION
      WHEN OTHERS THEN
        NULL;
    END;
    RETURN v_App_Id;
  END Find_App_Id;
  ------------------------------------------------------------------------------------------------
  FUNCTION Find_App_No(v_Prt_No IN VARCHAR2, v_Date IN DATE) RETURN VARCHAR2 IS
    v_App_No Bnd_Bom_App.App_No%TYPE;
  BEGIN
    BEGIN
      SELECT a.App_No
        INTO v_App_No
        FROM Bnd_Bom_App a, Bnd_Bom_List b
       WHERE a.App_Id = b.App_Id
         AND (a.App_Id) IN
             (SELECT MAX(d.App_Id)
                FROM Bnd_Bom_List c, Bnd_Bom_App d
               WHERE c.App_Id = (SELECT MAX(e.App_Id)
                                   FROM Bnd_Bom_App e, Bnd_Bom_List f
                                  WHERE e.App_Id = f.App_Id
                                    AND f.Prt_No = c.Prt_No
                                    AND e.App_Date <= v_Date)
                 AND c.App_Id = d.App_Id
                 AND c.Prt_No = v_Prt_No
              /*AND APP_NO IS NOT NULL*/
              );
    EXCEPTION
      WHEN OTHERS THEN
        NULL;
    END;
    RETURN v_App_No;
  END Find_App_No;
  ------------------------------------------------------------------------------------------------
  FUNCTION Find_App_Date(v_Prt_No IN VARCHAR2, v_Date IN DATE) RETURN DATE IS
    v_App_Date Bnd_Bom_App.App_Date%TYPE;
  BEGIN
    BEGIN
      SELECT a.App_Date
        INTO v_App_Date
        FROM Bnd_Bom_App a, Bnd_Bom_List b
       WHERE a.App_Id = b.App_Id
         AND (a.App_Id) IN
             (SELECT MAX(d.App_Id)
                FROM Bnd_Bom_List c, Bnd_Bom_App d
               WHERE c.App_Id = (SELECT MAX(e.App_Id)
                                   FROM Bnd_Bom_App e, Bnd_Bom_List f
                                  WHERE e.App_Id = f.App_Id
                                    AND f.Prt_No = c.Prt_No
                                    AND e.App_Date <= v_Date)
                 AND c.App_Id = d.App_Id
                 AND c.Prt_No = v_Prt_No
              /*AND APP_NO IS NOT NULL*/
              );
    EXCEPTION
      WHEN OTHERS THEN
        NULL;
    END;
    RETURN v_App_Date;
  END Find_App_Date;
  ----------------------------------------------------------------------------------------------
  PROCEDURE Bnd_Sfoption_Fgc_Tmp(v_End_Id IN NUMBER, v_Type IN VARCHAR2) IS
    CURSOR d IS
      SELECT Line
            ,Fg_Prt_No
            ,Prt_No
            ,Lev
            ,Exp_Qty
            ,Exp_Qty_Per
            ,Exp_Qty_Loss
            ,App_Id
            ,Group_Prt
            ,Bg_Prt_No
            ,Seq
            ,Qty_Per
            ,Qty_Loss
            ,0 option_line--JTEMP ,Option_Line
           , ''PRT_TYPE--JTEMP,Prt_Type_o Prt_Type
        FROM Bnd_Fgc_Temp
       WHERE Group_Prt IS NOT NULL
       ;---JTEMP  AND Prt_Type_o <> 'FG';
  BEGIN
    FOR D1 IN d LOOP
      ---半成品替代
      ----分攤到群組中各料號
      DECLARE
        CURSOR e IS
          SELECT Group_Prt, Prt_No, Group_Rate, Final_Flag
            FROM Bnd_Group_Rate
           WHERE Group_Prt = D1.Group_Prt
           ORDER BY Final_Flag;
        v_Option_Line NUMBER;
        v_Group_Sum   NUMBER;
        v_Prt_Type    Bnd_Prtmst.Prt_Type%TYPE;
        v_Prt_Type_o  Bnd_Prtmst.Prt_Type%TYPE;
        v_Bnd_Ctrl    Bnd_Prtmst.Bnd_Ctrl%TYPE;
        v_Ini_Qty     NUMBER;
        v_Bal_Qty     NUMBER;
        v_Group_Qty   NUMBER;
        v_Final_Flag  VARCHAR2(2);
        v_Group_Rate  NUMBER;
        v_p_Prt       VARCHAR2(50);
        v_Option_Qty  NUMBER;
        a_Use         NUMBER;
        a_Use_Option  NUMBER;
        v_Base_Qty    NUMBER;
        v_Phy_No      VARCHAR2(30);
        v_Rm_Flag     VARCHAR2(2) := 'xx';
        v_Pcnt        NUMBER;
      BEGIN
        v_Pcnt := 0;
        BEGIN
          SELECT COUNT(1)
            INTO v_Pcnt
            FROM Bnd_Prtmst
           WHERE Bg_Group_Prt = D1.Group_Prt
             AND Prt_No LIKE '%-P';
        EXCEPTION
          WHEN OTHERS THEN
            v_Pcnt := 0;
        END;
        IF (v_Pcnt > 1 OR v_Pcnt = 1) AND Substrb(D1.Prt_No, -2) = '-P' THEN
          NULL;
        ELSIF (v_Pcnt = 1 OR v_Pcnt = 0) AND Substrb(D1.Prt_No, -2) <> '-P' THEN
          FOR E1 IN e LOOP
            v_p_Prt      := '';
            v_Option_Qty := 0;
            a_Use        := 0;
            a_Use_Option := 0;
            v_Base_Qty   := 0;
            BEGIN
              SELECT No INTO v_Phy_No FROM Bnd_Phy WHERE End_Id = v_End_Id;
            EXCEPTION
              WHEN OTHERS THEN
                v_Phy_No := v_End_Id;
            END;
            BEGIN
              SELECT Nvl(SUM(Exp_Qty), 0)
                INTO v_Group_Sum
                FROM Bnd_Fgc_Temp
               WHERE Group_Prt = D1.Group_Prt;
            EXCEPTION
              WHEN No_Data_Found THEN
                v_Group_Sum := 0;
            END;
            --只折主用料
            IF D1.Prt_No = E1.Prt_No OR Nvl(E1.Final_Flag, 'N') = 'Y' THEN
              v_Final_Flag := 'Y';
              v_Group_Rate := 100;
            ELSE
              v_Final_Flag := E1.Final_Flag;
              v_Group_Rate := E1.Group_Rate;
            END IF;
            IF v_Final_Flag = 'N' THEN
              --非群組最後一顆料
              v_Group_Qty := Trunc(D1.Exp_Qty * v_Group_Rate / 100);
            ELSE
              --群組最後一顆料
              v_Group_Qty := D1.Exp_Qty - Nvl(v_Group_Sum, 0);
            END IF;
            v_Option_Line := Nvl(v_Option_Line, 0) + 1;
            IF E1.Prt_No = D1.Prt_No OR D1.Prt_Type = 'RM' THEN
              v_Group_Qty := v_Group_Sum;
            END IF;
            v_Rm_Flag := 'xx';
            --判斷是否原料(-P)與半成品互為替代，如果是，則先扣原料，再扣半成品
            BEGIN
              SELECT Prt_No
                INTO v_p_Prt
                FROM Bnd_Prtmst
               WHERE Bg_Group_Prt = D1.Group_Prt
                 AND Prt_No LIKE '%-P'
                 AND Rownum = 1;
            EXCEPTION
              WHEN OTHERS THEN
                v_p_Prt := 'xx';
            END;
            IF Nvl(v_p_Prt, 'xx') <> 'xx' THEN
              BEGIN
                SELECT Nvl(Fgc_Bal_Qty, 0)
                  INTO v_Option_Qty --當年度剩餘可折合數
                  FROM Bnd_Phy_Analysis
                 WHERE Phy_No = v_Phy_No
                   AND Prt_No = v_p_Prt;
              EXCEPTION
                WHEN No_Data_Found THEN
                  v_Option_Qty := 0;
              END;
              a_Use := D1.Exp_Qty_Per + D1.Exp_Qty_Loss;
              IF v_Option_Qty > 0 THEN
                IF v_Option_Qty >= v_Group_Qty THEN
                  v_Base_Qty := Trunc(v_Group_Qty / a_Use); --算出符合的用量,剔除不整除的狀況
                ELSE
                  v_Base_Qty := Trunc(v_Option_Qty / a_Use);
                END IF;
                a_Use_Option := v_Base_Qty * a_Use;
                IF v_Base_Qty > 0 THEN
                  v_Group_Qty := v_Group_Qty - a_Use_Option; ---剩餘分下去的tran_qty
                  v_Rm_Flag   := 'Y';
                  INSERT INTO Bnd_Fgc_Temp
                    (Fg_Prt_No
                    ,Lev
                    ,Group_Prt
                    ,Bg_Prt_No
                    ,Prt_No
                    ,Line
                    ,Seq
                    ,Qty_Per
                    ,Qty_Loss
                    ,Exp_Qty_Per
                    ,Exp_Qty_Loss
                    ,Exp_Qty
                    ,App_Id
                    ,Bnd_Ctrl
                    ,Prt_Type)
                    --,Prt_Type_o)
                   --JTEMP ,Option_Line)
                  VALUES
                    (D1.Fg_Prt_No
                    ,D1.Lev
                    ,D1.Group_Prt
                    ,D1.Bg_Prt_No
                    ,v_p_Prt
                    ,D1.Line
                    ,D1.Seq
                    ,D1.Qty_Per
                    ,D1.Qty_Loss
                    ,D1.Exp_Qty_Per
                    ,D1.Exp_Qty_Loss
                    ,a_Use_Option
                    ,D1.App_Id
                    ,Bnd_Lookup.Prt_Ctrl(v_p_Prt)
                    ,Bnd_Lookup.Prt_Type(v_p_Prt)
                    );
                    --,v_Prt_Type);
                    --JTEMP,v_Option_Line);
                
                END IF;
              END IF;
            END IF;
            IF v_Group_Qty > 0 AND v_Rm_Flag = 'xx' THEN
              IF E1.Prt_No = D1.Prt_No AND Nvl(v_p_Prt, 'xx') = 'xx' THEN
                v_Group_Qty := v_Group_Sum;
                UPDATE Bnd_Fgc_Temp
                   SET Exp_Qty = v_Group_Qty
                 WHERE Line = D1.Line;
              ELSIF E1.Prt_No = D1.Prt_No AND Nvl(v_p_Prt, 'xx') <> 'xx' THEN
                UPDATE Bnd_Fgc_Temp
                   SET Exp_Qty = v_Group_Qty
                 WHERE Line = D1.Line
                   AND Prt_No = D1.Prt_No;
              ELSE
                IF Nvl(E1.Final_Flag, 'N') = 'Y' AND (D1.Prt_Type = 'RM') AND
                   Nvl(v_p_Prt, 'xx') = 'xx' THEN
                  v_Group_Qty := v_Group_Sum;
                END IF;
                SELECT Prt_Type
                      ,Decode(Prt_Type, 'SF', 'FG', 'MA', 'RM', Prt_Type)
                      ,Bnd_Ctrl
                  INTO v_Prt_Type_o, v_Prt_Type, v_Bnd_Ctrl
                  FROM Bnd_Prtmst
                 WHERE Prt_No = E1.Prt_No;
                INSERT INTO Bnd_Fgc_Temp
                  (Fg_Prt_No
                  ,Lev
                  ,Group_Prt
                  ,Bg_Prt_No
                  ,Prt_No
                  ,Line
                  ,Seq
                  ,Qty_Per
                  ,Qty_Loss
                  ,Exp_Qty_Per
                  ,Exp_Qty_Loss
                  ,Exp_Qty
                  ,App_Id
                  ,Bnd_Ctrl
                  ,Prt_Type)
                  --JTEMP ,Prt_Type_o)
                  --JTEMP,Option_Line)
                VALUES
                  (D1.Fg_Prt_No
                  ,D1.Lev
                  ,D1.Group_Prt
                  ,D1.Bg_Prt_No
                  ,E1.Prt_No
                  ,D1.Line
                  ,D1.Seq
                  ,D1.Qty_Per
                  ,D1.Qty_Loss
                  ,D1.Exp_Qty_Per
                  ,D1.Exp_Qty_Loss
                  ,v_Group_Qty
                  ,D1.App_Id
                  ,v_Bnd_Ctrl
                  ,v_Prt_Type);
                  --JTEMP ,v_Prt_Type);
                  --JTEMP ,v_Option_Line);
              END IF;
              IF v_Type = 'TXN' THEN
                ---交易折合減去群組中所有進口數才是真正往下折合的數量
                SELECT SUM(Nvl(a.In_Yttl, 0) + Nvl(a.Ni_Yttl, 0))
                  INTO v_Ini_Qty
                  FROM Bnd_Prtmst_Flow a
                 WHERE a.Period_Id = v_End_Id
                   AND a.Bp_Prt_No = E1.Prt_No;
                v_Bal_Qty := v_Group_Qty - Nvl(v_Ini_Qty, 0);
              ELSE
                --盤點折合不需減
                v_Bal_Qty := v_Group_Qty;
              END IF;
              Bnd_Fgc_Tmp(D1.Fg_Prt_No
                         ,E1.Prt_No
                         ,v_Bal_Qty
                         ,NULL
                         ,D1.Lev
                         ,D1.Line
                         ,D1.Exp_Qty_Per
                         ,D1.Exp_Qty_Loss
                         ,D1.App_Id
                         ,'S'
                         ,v_Option_Line);
            END IF;
          END LOOP;
        END IF;
      END;
    END LOOP;
  END Bnd_Sfoption_Fgc_Tmp;
  ----------------------------------------------------------------------------------------------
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
                         ,v_Qty_Loss_n IN NUMBER) IS
    CURSOR c IS
      SELECT Line
            ,a.Bg_Prt_No
            ,a.Prt_No
            ,Nvl(Qty_Per, 0) Qty_Per
            ,Nvl(Qty_Loss, 0) Qty_Loss
            ,(Nvl(Qty_Per, 0) + Nvl(Qty_Loss, 0)) Qty_Use
            ,Order_Line
            ,Seq
            ,b.Bg_Group_Prt
            ,a.Bnd_Ctrl
            ,Decode(b.Prt_Type, 'SF', 'FG', 'MA', 'RM', b.Prt_Type) Prt_Type
            ,a.Sub_Yes_No
            ,Decode(a.Bnd_Ctrl, 'Y', 'B', '**') ||
             Decode(a.Sub_Yes_No, 'Y', 'ALT', NULL) Note2
            ,Nt_Price
            ,a.Beg_Date
            ,a.End_Date
        FROM Bnd_Bom_d a, Bnd_Prtmst b
       WHERE a.Bg_Prt_No = v_Prt
         AND Nvl(Seq, -1) <= Nvl(v_Seq, 100000)
         AND a.Prt_No = b.Prt_No(+)
         AND a.App_Id IS NOT NULL --(列入考慮)              
         AND EXISTS
       (SELECT 'X'
                FROM Bnd_Bom_App c
               WHERE App_Id = v_App_Id
                 AND Nvl(c.App_Date, c.Beg_Date) BETWEEN
                     Nvl(a.Beg_Date, Nvl(c.App_Date, c.Beg_Date)) AND
                     Nvl(a.End_Date, Nvl(c.App_Date, c.Beg_Date)))
       ORDER BY Order_Line;
    a_Qty_Per   NUMBER;
    a_Qty_Loss  NUMBER;
    a_Qty_Use   NUMBER;
    a_Print_Seq Bnd_Bom_List.Bom_No%TYPE;
  BEGIN
    FOR C1 IN c LOOP
      v_Id        := Nvl(v_Id, 0) + 1;
      a_Qty_Per   := Fgc_Qty(v_Qty_Per + v_Qty_Loss
                            ,C1.Qty_Per
                            ,v_Prt
                            ,v_App_Id
                            ,'P');
      a_Qty_Loss  := Fgc_Qty(v_Qty_Per + v_Qty_Loss
                            ,C1.Qty_Loss
                            ,v_Prt
                            ,v_App_Id
                            ,'P');
      a_Qty_Use   := Fgc_Qty(v_Qty, C1.Qty_Use, v_Fg_Prt, v_App_Id, 'P');
      a_Print_Seq := Find_Bom_No(v_Fg_Prt, v_App_Id);
      BEGIN
        INSERT INTO Bnd_Fgc_Temp
          (Fg_Prt_No
          ,Lev
          ,Group_Prt
          ,Bg_Prt_No
          ,Prt_No
          ,Line
          ,Seq
          ,Qty_Per
          ,Qty_Loss
          ,Exp_Qty_Per
          ,Exp_Qty_Loss
          ,Exp_Qty
          ,App_Id
          ,Bnd_Ctrl
          ,Prt_Type
          ,Id
          ,Note1
          ,Note2
          ,Qty1
          ,Qty2
          ,Qty3
          ,Bom_No
          ,Option_Flag)
        VALUES
          (v_Fg_Prt
          ,v_Level + 1
          ,C1.Bg_Group_Prt
          ,C1.Bg_Prt_No
          ,C1.Prt_No
          ,v_Id
          ,C1.Seq
          ,C1.Qty_Per
          ,C1.Qty_Loss
          ,a_Qty_Per
          ,a_Qty_Loss
          ,a_Qty_Use
          ,v_App_Id
          ,C1.Bnd_Ctrl
          ,C1.Prt_Type
          ,v_Key_Id
          ,C1.Sub_Yes_No
          ,C1.Note2
          ,C1.Nt_Price
          ,Nvl(v_Qty_Per_n, 0) * Nvl(C1.Qty_Per, 0)
          ,Nvl(v_Qty_Loss_n, 0) * Nvl(C1.Qty_Loss, 0)
          ,Nvl(a_Print_Seq, 0)
          ,
           --原料呈現R (擇一使用合併結算) 成半品呈現Y (擇一使用)
           Decode(C1.Bg_Group_Prt
                 ,NULL
                 ,'N'
                 ,Decode(C1.Prt_Type, 'RM', 'R', 'Y')));
        Bnd_Fgc_Tmp01(v_Fg_Prt
                     ,C1.Prt_No
                     ,a_Qty_Use
                     ,NULL
                     ,v_Level + 1
                     ,v_Id
                     ,a_Qty_Per
                     ,a_Qty_Loss
                     ,v_App_Id
                     ,v_Key_Id
                     ,v_Qty_Per_n * Nvl(C1.Qty_Per, 0)
                     ,v_Qty_Loss_n * Nvl(C1.Qty_Loss, 0));
      END;
    END LOOP;
  END Bnd_Fgc_Tmp01;
  ------------------------------------------------------------------------------------------------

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
                         ,v_Qty_Loss_n IN NUMBER) IS
    CURSOR c IS
      SELECT Line
            ,a.Bg_Prt_No
            ,a.Prt_No
            ,Nvl(Qty_Per, 0) Qty_Per
            ,Nvl(Qty_Loss, 0) Qty_Loss
            ,(Nvl(Qty_Per, 0) + Nvl(Qty_Loss, 0)) Qty_Use
            ,Order_Line
            ,Seq
            ,b.Bg_Group_Prt
            ,a.Bnd_Ctrl
            ,Decode(b.Prt_Type, 'SF', 'FG', 'MA', 'RM', b.Prt_Type) Prt_Type
            ,a.Sub_Yes_No
            ,Decode(a.Bnd_Ctrl, 'Y', 'B', '**') ||
             Decode(a.Sub_Yes_No, 'Y', 'ALT', NULL) Note2
            ,Nt_Price
        FROM Bnd_Bom_d a, Bnd_Prtmst b
       WHERE a.Bg_Prt_No = v_Prt
         AND Nvl(Seq, -1) <= Nvl(v_Seq, 100000)
         AND a.Prt_No = b.Prt_No(+)
         AND Nvl(a.End_Date, Nvl(v_q_Date, SYSDATE + 1)) >=
             Nvl(v_q_Date, SYSDATE)
       ORDER BY Order_Line;
  
    /*   AND A.APP_ID IS NOT NULL  --(列入考慮)
      AND NVL(A.CHANGE_TYPE,'NEW') = 'CLOSE'
      and EXISTS (SELECT 'X' FROM BND_BOM_APP C
                   WHERE APP_ID = v_app_id
                     AND NVL(C.APP_DATE,C.BEG_DATE) BETWEEN NVL(A.BEG_DATE,NVL(C.APP_DATE,C.BEG_DATE)) AND NVL(A.END_DATE,NVL(C.APP_DATE,C.BEG_DATE)))
    order by order_line;*/
    a_Qty_Per  NUMBER;
    a_Qty_Loss NUMBER;
    a_Qty_Use  NUMBER;
  BEGIN
    FOR C1 IN c LOOP
      v_Id       := Nvl(v_Id, 0) + 1;
      a_Qty_Per  := Fgc_Qty(v_Qty_Per + v_Qty_Loss
                           ,C1.Qty_Per
                           ,v_Prt
                           ,NULL
                           ,'P');
      a_Qty_Loss := Fgc_Qty(v_Qty_Per + v_Qty_Loss
                           ,C1.Qty_Loss
                           ,v_Prt
                           ,NULL
                           ,'P');
      a_Qty_Use  := Fgc_Qty(v_Qty, C1.Qty_Use, v_Fg_Prt, NULL, 'P');
      BEGIN
        INSERT INTO Bnd_Fgc_Temp
          (Fg_Prt_No
          ,Lev
          ,Group_Prt
          ,Bg_Prt_No
          ,Prt_No
          ,Line
          ,Seq
          ,Qty_Per
          ,Qty_Loss
          ,Exp_Qty_Per
          ,Exp_Qty_Loss
          ,Exp_Qty
          ,App_Id
          ,Bnd_Ctrl
          ,Prt_Type
          ,Id
          ,Note1
          ,Note2
          ,Qty1
          ,Qty2
          ,Qty3
          ,Option_Flag)
        VALUES
          (v_Fg_Prt
          ,v_Level + 1
          ,C1.Bg_Group_Prt
          ,C1.Bg_Prt_No
          ,C1.Prt_No
          ,v_Id
          ,C1.Seq
          ,C1.Qty_Per
          ,C1.Qty_Loss
          ,a_Qty_Per
          ,a_Qty_Loss
          ,a_Qty_Use
          ,''
          ,C1.Bnd_Ctrl
          ,C1.Prt_Type
          ,v_Key_Id
          ,C1.Sub_Yes_No
          ,C1.Note2
          ,C1.Nt_Price
          ,Nvl(v_Qty_Per_n, 0) * Nvl(C1.Qty_Per, 0)
          ,Nvl(v_Qty_Loss_n, 0) * Nvl(C1.Qty_Loss, 0)
          ,
           --原料呈現R (擇一使用合併結算) 成半品呈現Y (擇一使用)
           Decode(C1.Bg_Group_Prt
                 ,NULL
                 ,'N'
                 ,Decode(C1.Prt_Type, 'RM', 'R', 'Y')));
        Bnd_Fgc_Tmp02(v_Fg_Prt
                     ,C1.Prt_No
                     ,a_Qty_Use
                     ,NULL
                     ,v_Level + 1
                     ,v_Id
                     ,a_Qty_Per
                     ,a_Qty_Loss
                     ,v_q_Date
                     ,v_Key_Id
                     ,v_Qty_Per_n * Nvl(C1.Qty_Per, 0)
                     ,v_Qty_Loss_n * Nvl(C1.Qty_Loss, 0));
      END;
    END LOOP;
  END Bnd_Fgc_Tmp02;
  ------------------------------------------------------------------------------------------------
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
                                      ,v_Id_d       NUMBER) IS
    TYPE Cur_t IS REF CURSOR;
    CURSOR c IS
      SELECT Line
            ,a.Bg_Prt_No
            ,a.Prt_No
            ,b.Prt_Edesc
            ,Nvl(Qty_Per, 0) Qty_Per
            ,Nvl(Qty_Loss, 0) Qty_Loss
            ,(Nvl(Qty_Per, 0) + Nvl(Qty_Loss, 0)) Qty_Use
            ,Order_Line
            ,Seq
            ,b.Bg_Group_Prt
            ,a.Bnd_Ctrl
            ,Decode(b.Prt_Type, 'SF', 'FG', 'MA', 'RM', b.Prt_Type) Prt_Type
            ,a.Sub_Yes_No
            ,Decode(b.Bnd_Ctrl, 'Y', 'B', '**') ||
             Decode(a.Sub_Yes_No, 'Y', 'ALT', NULL) Note2
            ,Nt_Price
            ,a.Beg_Date
            ,a.End_Date
        FROM Bnd_Bom_d a, Bnd_Prtmst b
       WHERE a.Prt_No = b.Prt_No(+)
         AND a.Bg_Prt_No = v_Prt
         AND a.End_Date IS NULL;
    a_Qty_Per  NUMBER;
    a_Qty_Loss NUMBER;
    a_Qty_Use  NUMBER;
    v_Lev      NUMBER;
    Cur        Cur_t;
  
  BEGIN
    FOR C1 IN c LOOP
      v_Lev      := v_Level + 1;
      v_Id       := Nvl(v_Id, 0) + 1;
      a_Qty_Per  := Fgc_Qty(v_Qty_Per + v_Qty_Loss
                           ,C1.Qty_Per
                           ,C1.Bg_Prt_No
                           ,v_Lev
                           ,v_App_Id);
      a_Qty_Loss := Fgc_Qty(v_Qty_Per + v_Qty_Loss
                           ,C1.Qty_Loss
                           ,C1.Bg_Prt_No
                           ,v_Lev
                           ,v_App_Id);
      a_Qty_Use  := Fgc_Qty(v_Qty
                           ,C1.Qty_Use
                           ,C1.Bg_Prt_No
                           ,v_Lev
                           ,v_App_Id);
      BEGIN
        INSERT INTO Bnd_Wo_Docu_Bom
          (Id_d
          ,Fg_Prt_No
          ,Lev
          ,Group_Prt
          ,Bg_Prt_No
          ,Prt_No
          ,Line
          ,Seq
          ,Qty_Per
          ,Qty_Loss
          ,Exp_Qty_Per
          ,Exp_Qty_Loss
          ,Exp_Qty
          ,App_Id
          ,Bnd_Ctrl
          ,Prt_Type
          ,Id
          ,Note1
          ,Note2
          ,Qty1
          ,Qty2
          ,Qty3)
        VALUES
          (v_Id_d
          ,v_Fg_Prt
          ,v_Level + 1
          ,C1.Bg_Group_Prt
          ,C1.Bg_Prt_No
          ,C1.Prt_No
          ,v_Id
          ,C1.Seq
          ,C1.Qty_Per
          ,C1.Qty_Loss
          ,a_Qty_Per
          ,a_Qty_Loss
          ,a_Qty_Use
          ,v_App_Id
          ,C1.Bnd_Ctrl
          ,C1.Prt_Type
          ,v_Key_Id
          ,C1.Sub_Yes_No
          ,C1.Note2
          ,Nvl(C1.Nt_Price, 1)
          ,Nvl(v_Qty_Per_n, 0) * Nvl(C1.Qty_Per, 0)
          ,Nvl(v_Qty_Loss_n, 0) * Nvl(C1.Qty_Loss, 0));
      
        Exp_Bom_To_Bnd_Wo_Docu_Bom(v_Fg_Prt
                                  ,C1.Prt_No
                                  ,a_Qty_Use
                                  ,NULL
                                  ,v_Level + 1
                                  ,v_Id
                                  ,a_Qty_Per
                                  ,a_Qty_Loss
                                  ,v_App_Id
                                  ,v_Key_Id
                                  ,v_Qty_Per_n * Nvl(C1.Qty_Per, 0)
                                  ,v_Qty_Loss_n * Nvl(C1.Qty_Loss, 0)
                                  ,v_Id_d);
      END;
    
    END LOOP;
    COMMIT;
  END Exp_Bom_To_Bnd_Wo_Docu_Bom;
END;
/
