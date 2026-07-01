CREATE OR REPLACE Package BND_BOM is

PROCEDURE TRUNCATE_BOM_FGC_TEMP; -- ADD in 2013.3.4 NEKO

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
                   ,v_Order_Group  IN VARCHAR2
                   ,v_phy_qty in number
                   ,v_ctrl in varchar2);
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
  /*展委外BOM DETAIL*/
  Procedure Exp_Bom_To_Bnd_Wo_Docu_Bom(v_Fg_Prt     IN VARCHAR2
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
CREATE OR REPLACE PACKAGE BODY BND_BOM is

PROCEDURE TRUNCATE_BOM_FGC_TEMP IS -- ADD in 2013.3.4 NEKO
BEGIN
   Execute immediate('TRUNCATE TABLE BND_FGC_TEMP');
END;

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
            ,a.beg_date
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
    v_Site_Per    Bnd_Decimal.Site%TYPE;
    v_Site_Ttl    Bnd_Decimal.Site%TYPE;
    v_Sfrm_Flag   VARCHAR2(1);
    v_group_prt     varchar2(100);
    v_Option_Prt  Bnd_Prtmst.Prt_No%TYPE;
    v_Option_Type Bnd_Prtmst.Prt_Type%TYPE;
    v_Option_Ctrl Bnd_Prtmst.Bnd_Ctrl%TYPE;
  BEGIN
    SELECT Site INTO v_Site_Per FROM Bnd_Decimal WHERE Code = 3;
    SELECT Site INTO v_Site_Ttl FROM Bnd_Decimal WHERE Code = 4;
    FOR C1 IN c LOOP
      v_Id       := Nvl(v_Id, 0) + 1;
      a_Qty_Per  := Fgc_Qty(v_Qty_Per + v_Qty_Loss,C1.Qty_Per,v_Prt,v_App_Id,'P');
      a_Qty_Loss := Fgc_Qty(v_Qty_Per + v_Qty_Loss,C1.Qty_Loss,v_Prt,v_App_Id,'P');
      IF C1.Prt_Type IN ('RM', 'MA') THEN
        a_Qty_Per  := Round((a_Qty_Per + a_Qty_Loss), v_Site_Per);
        a_Qty_Loss := 0;
        a_Qty_Use  := Fgc_Qty(v_Qty, a_Qty_Per, v_Prt, v_App_Id, 'A');
        a_Qty_Use  := Round(a_Qty_Use, v_Site_Ttl);      
      ELSE
        a_Qty_Use := Fgc_Qty(v_Qty,(a_Qty_Per + a_Qty_Loss),v_Prt,v_App_Id,'A');
      END IF;
      v_Option_Prt  := C1.Prt_No;
      v_Option_Type := C1.Prt_Type;
      v_Option_Ctrl := C1.Bnd_Ctrl;
      v_Sfrm_Flag   := 'N';
      
      IF C1.Bg_Group_Prt IS NOT NULL THEN        ---判斷是否為原料/半成品替代
        BEGIN
          SELECT 'Y' INTO v_Sfrm_Flag FROM Bnd_Sfrm_Group_v
           WHERE Bg_Group_Prt = C1.Bg_Group_Prt;
        EXCEPTION WHEN No_Data_Found THEN
            v_Sfrm_Flag := 'N';
        END;
        
        IF v_Sfrm_Flag = 'Y' THEN      ----原料/半成品替代
          DECLARE
            CURSOR d IS
              select prt_no,prt_type,nvl(bnd_ctrl,'N')bnd_ctrl from bnd_prtmst
                           where bg_group_prt = c1.bg_group_prt
                             and prt_type in ('RM','FG')
                           order by decode(prt_type,'RM',1,2),decode(bnd_ctrl,'Y',1,2),prt_no;
          BEGIN
            FOR D1 IN d LOOP
              v_Option_Prt  := D1.Prt_No; ---以第一顆料號帶到bnd_fgc_temp
              v_Option_Type := D1.Prt_Type;
              v_Option_Ctrl := D1.Bnd_Ctrl;
              EXIT;
            END LOOP;
          END;
          a_qty_per  := round((a_qty_per+a_qty_loss),v_site_per);
          a_qty_loss := 0;
          a_qty_use  := round(a_qty_use,v_site_ttl);
        END IF;
      END IF;
      
      --判斷是否為群組料
       begin
         select distinct bg_group_prt into v_group_prt
           from bnd_bom_option_v
          where bg_prt_no = c1.bg_prt_no
            and prt_no = c1.prt_no
            and beg_date = c1.beg_date;
       exception when others then
         v_group_prt := null;
       end;
      insert into bnd_fgc_temp(fg_prt_no,lev,GROUP_PRT,BG_PRT_NO,
                               PRT_NO,line,seq,
                               pre_qty_per,pre_qty_loss, --mark半成品階
                               qty_per,qty_loss,
                               EXP_QTY_PER,EXP_QTY_LOSS,EXP_QTY,
                               APP_ID,BND_CTRL,prt_type,sfrm_flag,
                               beg_date,tran_qty)
                        values(v_fg_prt,v_level+1,v_group_prt,c1.bg_prt_no,
                               v_option_prt,/*c1.PRT_NO*/v_id,c1.seq,
                               round(v_Qty_Per,v_Site_Per),round(v_Qty_loss,v_Site_ttl),
                               round(c1.qty_per,v_Site_Per),round(c1.qty_loss,v_Site_ttl),a_qty_per,
                               a_qty_loss,a_qty_use,
                               v_app_id,v_option_ctrl,v_option_type/*C1.BND_CTRL,c1.prt_type*/,v_sfrm_flag,
                               c1.beg_date,v_Qty);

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
                   ,v_Order_Group  IN VARCHAR2
                   ,v_phy_qty in number
                   ,v_ctrl in varchar2) IS
   V_LINE NUMBER := 0;
   BEGIN
      BEGIN
        SELECT MAX(NVL(LINE,0)) + 1INTO V_LINE
          FROM BND_FGC_D 
         WHERE BFGM_ID = V_ID;
      EXCEPTION WHEN OTHERS THEN 
        V_LINE := 1;
      END;

        insert into bnd_fgc_d(bfgm_id,prt_no,qty_requ,exp_qty,bg_group_prt,priority,prt_type,sfrm_flag,
                              otran_qty,sf_option_prt,order_group,bnd_ctrl,line)
                   values(v_id,v_prt,v_qty,v_exp_qty,v_group_prt,v_priority,v_prt_type,v_sfrm_flag,
                              v_otran_qty,v_sfoption_prt,v_order_group,v_ctrl,v_line);
  END Fgc_Ttl;
  -----------------------------------------------------------------------------------------------
  /*成品折合數量(多階)*/
  PROCEDURE Bom_Fgc(v_Phy_No    IN VARCHAR2
                   ,v_Bg_Prt_No IN VARCHAR2
                   ,v_App_Id    IN NUMBER
                   ,v_Type      IN VARCHAR2
                   ,v_Phy_Qty   IN NUMBER
                   ,v_Bfgm_Id   IN NUMBER) IS
    CURSOR c IS
       SELECT a.bg_prt_no
            ,a.Prt_No
            ,a.Group_Prt
            ,a.Priority
            ,a.pre_qty_per
            ,a.pre_qty_loss
            ,a.Qty_Per    Unin_Per
            ,a.qty_loss   Unin_loss
            ,Exp_Qty_Per  Qty_Per
            ,Exp_Qty_Loss Qty_Loss
            ,Seq ,tran_qty
            ,Exp_Qty
            ,b.Prt_Type,sfsf_flag
            ,Sfrm_Flag,a.bnd_ctrl -- sum(exp_qty)exp_qty
            ,a.beg_date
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
    v_site_ttl     bnd_decimal.site%type;
  BEGIN
    v_Value := Bnd_Lookup.Para(14, 1);
    select site into v_site_ttl from bnd_decimal where code = 4;
    BEGIN
      SELECT YEAR INTO v_Year FROM Bnd_Phy WHERE No = v_Phy_No;
    EXCEPTION WHEN No_Data_Found THEN
        NULL;
    END;
    BEGIN
      SELECT Beg_Date INTO v_Beg_Date  FROM Bnd_Bom_App
       WHERE App_Id = v_App_Id;
    EXCEPTION WHEN No_Data_Found THEN
        v_Beg_Date := SYSDATE;
    END;
    IF v_Bfgm_Id IS NULL THEN  ---非半成品原料替代
      v_Option_Prt  := NULL;
      v_Order_Group := NULL;
      BEGIN
        SELECT Bnd_Fgc_m_Seq.Nextval INTO v_Fgc_Id FROM Dual;
        INSERT INTO Bnd_Fgc_m (Id, Bg_Prt_No, App_Id, TYPE, Phy_Qty, YEAR, Phy_No)
        VALUES (v_Fgc_Id ,v_Bg_Prt_No ,v_App_Id ,v_Type ,v_Phy_Qty ,v_Year ,v_Phy_No);
      END;
    ELSE
      ---半成品原料替代折合
      v_Fgc_Id     := v_Bfgm_Id;
      v_Option_Prt := v_Bg_Prt_No;
      BEGIN         ---order_group 放半成品的群組
        SELECT Bg_Group_Prt INTO v_Order_Group FROM Bnd_Prtmst
         WHERE Prt_No = v_Bg_Prt_No;
      EXCEPTION WHEN No_Data_Found THEN   v_Order_Group := NULL;
      END;
    END IF;
    FOR C1 IN c LOOP
        v_fgc_prt := null;
        v_fgc_ptype := null;
        v_fgc_priority := null;
      IF v_Bfgm_Id IS NULL THEN         ---非半成品原料替代
        v_Order_Group := c1.group_prt;
      END IF;
      IF C1.Group_Prt IS NULL THEN --非擇一使用
        Fgc_Ttl(v_Fgc_Id ,C1.Prt_No ,C1.Exp_Qty,C1.Qty_Per + C1.Qty_Loss
               ,C1.Group_Prt ,NULL,C1.Prt_Type,C1.Sfrm_Flag,v_Phy_Qty ,v_Option_Prt
               ,v_Order_Group,v_phy_qty,C1.BND_CTRL);
      ELSIF C1.Group_Prt IS NOT NULL THEN --------------擇一使用
--------------------
          if c1.sfsf_flag = 'Y' and c1.prt_type = 'SF' then v_cnt := 0;--半成品與半成品替代
          else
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
---------------------
           if v_value = 'B' then--採單一料號折合制
           FGC_TTL(v_fgc_id,nvl(v_fgc_prt,c1.prt_no),c1.exp_qty,c1.qty_per+c1.qty_loss,c1.group_prt,null,
                    c1.prt_type,c1.sfrm_flag,v_phy_qty,v_option_prt,v_order_group,v_phy_qty,c1.bnd_ctrl);
         else 
           declare         
               cursor bnd_option is 
                    SELECT A.OPT_PRT PRT_NO,NVL(A.OPT_SEQ,'99') PRIORITY,NVL(B.BND_CTRL,'N') BND_CTRL,
                           NVL(FGC_BAL_QTY,0) FGC_BAL_QTY,A.QTY_PER,A.QTY_LOSS,'RM' PRT_TYPE,
                           A.BG_PRT_NO||'-'||A.PRT_NO GROUP_PRT
                    FROM BND_BOM_OPTION_V a,BND_PHY_ANALYSIS B
                    WHERE A.BG_PRT_NO = c1.bg_prt_no AND A.PRT_NO = C1.PRT_NO AND A.BEG_DATE=C1.BEG_DATE
                      AND A.OPT_PRT = B.PRT_NO 
                      --AND FGC_BAL_QTY > 0
                    ORDER BY NVL(A.OPT_SEQ,'99'),A.PRT_NO;   
               v_cnt        number:=0;
               v_cnt1       number:=0;
               v_qty        number;
               v_option_qty number;
               v_exp_qty    number;-------當階展開數量
               a_use_option number;
               v_base_qty   number;
               v_dphy_qty   number;
               v_Site_Per   number;
               
               begin
               SELECT Site INTO v_Site_Per FROM Bnd_Decimal WHERE Code = 3;
               v_dphy_qty := c1.tran_qty;               
               --v_qty := c1.exp_qty;-----計算當階使用量
               select count(1) into v_cnt
                 from bnd_bom_option_v
                where bg_group_prt = c1.group_prt;
               for q1 in bnd_option loop
                 v_exp_qty := round((q1.qty_per+q1.qty_loss) * (c1.pre_qty_per + c1.pre_qty_loss),v_Site_Per);-------當階展開數量
                 --v_qty := c1.exp_qty / (c1.qty_per+c1.qty_loss);-----計算當階使用量
                 v_qty := v_dphy_qty * v_exp_qty;
                 
                 v_cnt1 := nvl(v_cnt1,0) + 1;
                   a_use_option := 0;
                   v_base_qty := 0;
                   if v_qty <> 0 then--(3)
                     if nvl(v_cnt1,0) <> nvl(v_cnt,0)  then
                     -----------------------------------------------------------------------------
                     v_option_qty := q1.fgc_bal_qty; --當年度剩餘可折合數
                     -----------------------------------------------------------------------------
                        if v_option_qty > 0 then-----尚有餘數可折
                           if v_qty > v_option_qty then
                              v_base_qty  := trunc(v_option_qty/v_exp_qty);--算出符合的用量,剔除不整除的狀況
                           else
                             v_base_qty  := trunc(v_qty/v_exp_qty);--算出符合的用量,剔除不整除的狀況
                           end if;
                           if v_base_qty <> 0 then
                              a_use_option := round(v_base_qty * v_exp_qty,v_site_ttl);
                           else
                             a_use_option := 0;
                           end if;
                           --v_qty := v_qty - a_use_option;
                           v_dphy_qty := v_dphy_qty - v_base_qty;
                        end if;
                      else------最後一顆料 or 半成品
                        --a_use_option := round(v_dphy_qty * v_exp_qty,v_site_ttl);
                        --v_base_qty := v_dphy_qty;--v_qty / v_exp_qty;
                        a_use_option := round(v_dphy_qty * v_exp_qty,v_site_ttl);
                        v_base_qty := v_dphy_qty ;
                        --v_qty := 0;
                      end if;
                   end if;---(3)
                   if a_use_option <> 0 then
                      FGC_TTL (v_fgc_id,q1.prt_no,a_use_option,v_exp_qty,c1.group_prt,v_cnt1,--q1.priority,
                               q1.prt_type,c1.sfrm_flag,v_base_qty,v_option_prt,v_order_group,v_phy_qty,q1.bnd_ctrl);
                      if v_type in ('RI','RF') then---複運進口可折合數餘量要加回
                         update bnd_phy_analysis set ri_bal_qty = ri_bal_qty + abs(a_use_option)
                          where phy_no = v_phy_no
                            and prt_no = q1.prt_no;
                      else
                        a_use_option := abs(a_use_option) * -1;---非複運進口可折合數餘量要扣減
                      end if;
                      update bnd_phy_analysis set fgc_bal_qty = fgc_bal_qty + a_use_option
                       where phy_no = v_phy_no
                         and prt_no = q1.prt_no;
                   end if;----a_use_option > 0
               end loop;--q1
             end;
         end if;--採單一料號折合制
      end if;--------------擇一使用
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
      SELECT a.bg_prt_no
            ,a.Prt_No
            ,a.Group_Prt
            ,a.Priority
            ,a.pre_qty_per
            ,a.pre_qty_loss
            ,Exp_Qty_Per  Qty_Per
            ,Exp_Qty_Loss Qty_Loss
            ,Seq
            ,Exp_Qty
            ,(Qty_Per + Qty_Loss) Bom_Qty --單階用量
            ,b.Prt_Type,sfsf_flag
            ,Sfrm_Flag,a.bnd_ctrl ---sum(exp_qty) exp_qty
            ,a.beg_date
            ,a.tran_qty
        FROM Bnd_Fgc_Temp a, bnd_prtmst b---Bnd_Rma_Analysis_v b
       WHERE a.Prt_No = b.Prt_No
         AND B.PRT_tYPE IN ('RM','MA');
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
    v_site_ttl     bnd_decimal.site%type;   
  BEGIN
    select site into v_site_ttl from bnd_decimal where code = 4;
    IF v_Option_Flag = 'Y' THEN       ---半成品替代往下展的
      v_Option_Prt := v_Prt_No;
      BEGIN         ---order_group 放半成品的群組
        SELECT Bg_Group_Prt INTO v_Order_Group FROM Bnd_Prtmst WHERE Prt_No = v_Prt_No;
      EXCEPTION WHEN No_Data_Found THEN  v_Order_Group := NULL; 
      END;
    ELSE
      v_Option_Prt  := NULL;
      v_Order_Group := NULL;
    END IF;
    SELECT YEAR INTO v_Year FROM Bnd_Phy WHERE No = v_Phy_No;
    v_Value := Bnd_Lookup.Para(14, 1);
    v_Area  := Bnd_Lookup.Para(12, 1);
    BEGIN
      SELECT Beg_Date INTO v_Beg_Date FROM Bnd_Bom_App WHERE App_Id = v_App_Id;
    EXCEPTION WHEN No_Data_Found THEN  v_Beg_Date := SYSDATE;
    END;
    FOR C1 IN c LOOP
        v_fgc_prt := null;
        v_fgc_ptype := null;
        v_fgc_priority := null;
      IF v_Option_Flag <> 'Y' THEN ---非半成品替代往下展的
        v_Order_Group := C1.Group_Prt;
      END IF;
--------------------
      if c1.group_prt is not null and c1.sfsf_flag = 'Y' and c1.prt_type = 'SF' then---半成品與半成品替代
           v_cnt := 0;
      else         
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
--------------------
      if c1.group_prt is null or v_value = 'B' then
        begin
              insert into bnd_stock_fgc(phy_no,stk_id,prt_no,qty_requ,exp_qty,otran_qty,
                                        sfrm_flag,sf_option_prt,group_prt,order_group,prt_type)
                                 values (v_phy_no,v_stk_id,nvl(v_fgc_prt,c1.prt_no),c1.exp_qty,c1.qty_per+c1.qty_loss,v_phy_qty,
                                         c1.sfrm_flag,v_option_prt,c1.group_prt,v_order_group,c1.prt_type);
         end;
         if v_seq is null then
            BOM_STOCK_TYPE (v_phy_no,nvl(v_fgc_prt,c1.prt_no),v_prt_type,v_stk_type,c1.exp_qty,v_stk_id,v_stk_no,c1.group_prt);
         else
            BOM_STOCK_TYPE (v_phy_no,nvl(v_fgc_prt,c1.prt_no),'SF',v_stk_type,c1.exp_qty,v_stk_id,v_stk_no,c1.group_prt);
         end if;
      elsif c1.group_prt is not null and v_value = 'A' then---群組下有沒有可折合數>0的原物料,或有半成品替代
        declare
          cursor bnd_option is  
                    SELECT A.OPT_PRT PRT_NO,NVL(A.OPT_SEQ,'99') PRIORITY,NVL(B.BND_CTRL,'N') BND_CTRL,
                           NVL(STK_BAL_QTY,0) STK_BAL_QTY,A.QTY_PER,A.QTY_LOSS,'RM' PRT_TYPE,
                           A.BG_PRT_NO||'-'||A.PRT_NO GROUP_PRT
                     FROM BND_BOM_OPTION_V a,BND_PHY_ANALYSIS B
                    WHERE A.BG_PRT_NO = C1.BG_PRT_NO AND A.PRT_NO = C1.PRT_NO AND A.BEG_DATE = C1.BEG_DATE
                      AND A.OPT_PRT = B.PRT_NO
                    ORDER BY NVL(A.OPT_SEQ,'99'),A.PRT_NO;
               v_cnt        number:=0;
               v_cnt1       number:=0;
               v_qty        number;
               v_option_qty number;
               v_exp_qty    number;-------當階展開數量
               a_use_option number;
               v_base_qty   number;
               v_dphy_qty   number;
               v_Site_Per   number;
          begin
               v_dphy_qty := v_phy_qty;
               SELECT Site INTO v_Site_Per FROM Bnd_Decimal WHERE Code = 3;
               select count(1) into v_cnt
                 from bnd_bom_option_v
                where BG_GROUP_PRT = c1.group_prt;
               for q1 in bnd_option loop
                   v_cnt1 := nvl(v_cnt1,0) + 1;
                   v_exp_qty := round((q1.qty_per+q1.qty_loss) * (c1.pre_qty_per + c1.pre_qty_loss),v_Site_Per);-------當階展開數量
                   v_qty := v_dphy_qty * v_exp_qty; --計算當階使用量
                   a_use_option := 0;
                   v_base_qty := 0;
                   if v_qty > 0 then
                      if nvl(v_cnt1,0) <> nvl(v_cnt,0) and q1.prt_type <> 'FG' then
                         -----------------------------------------------------------------------------
                         if v_area in ('B','D') then
                            begin
                              select nvl(book_qty,0)+nvl(n_beg_qty,0)+nvl(n_ttl_in,0)-nvl(phy_qty,0)-nvl(stk_bal_qty,0)
                               into v_option_qty
                               from bnd_phy_analysis
                              where phy_no = v_phy_no
                                and prt_no = q1.prt_no;
                            exception when no_data_found then v_option_qty := 0;
                            end;
                         else
                           begin
                             select nvl(book_qty,0)-nvl(phy_qty,0)-nvl(stk_bal_qty,0)
                               into v_option_qty
                               from bnd_phy_analysis
                              where phy_no = v_phy_no
                                and prt_no = q1.prt_no;
                           exception when no_data_found then v_option_qty := 0;
                           end;
                         end if;
                     -----------------------------------------------------------------------------
                        if v_option_qty > 0 then-----尚有餘數可折
                           if v_qty > v_option_qty then
                              v_base_qty  := trunc(v_option_qty/v_exp_qty);--算出符合的用量,剔除不整除的狀況
                           else
                             v_base_qty  := trunc(v_qty/v_exp_qty);--算出符合的用量,剔除不整除的狀況
                           end if;
                           if v_base_qty > 0 then
                              a_use_option := round(v_base_qty * v_exp_qty,v_site_ttl);--v_base_qty * v_exp_qty;
                           else
                             a_use_option := 0;
                           end if;
 
                           v_dphy_qty := v_dphy_qty - v_base_qty;
                        end if;
                      else------最後一顆料 or 半成品
                        --a_use_option := round(v_dphy_qty * v_exp_qty,v_site_ttl);
                        --v_base_qty := v_dphy_qty;
                        a_use_option := round(v_dphy_qty * v_exp_qty,v_site_ttl);
                        v_base_qty := v_dphy_qty;                        

                     end if;
                   end if;
                   if a_use_option > 0 then
                      if v_phy_qty = v_base_qty then
                         begin
                              insert into bnd_stock_fgc(phy_no,stk_id,prt_no,qty_requ,exp_qty,prt_type,otran_qty,
                                                        sfrm_flag,sf_option_prt,group_prt,order_group,bnd_ctrl)
                                                 values(v_phy_no,v_stk_id,q1.prt_no,a_use_option,v_exp_qty,q1.prt_type,v_base_qty,
                                                        c1.sfrm_flag,v_option_prt,c1.group_prt,v_order_group,q1.bnd_ctrl);
                         end;
                      else
                        insert into bnd_stock_fgc(phy_no,stk_id,prt_no,qty_requ,exp_qty,prt_type,otran_qty,
                                                  sfrm_flag,sf_option_prt,group_prt,order_group,bnd_ctrl)
                                           values(v_phy_no,v_stk_id,q1.prt_no,a_use_option,v_exp_qty,q1.prt_type,v_base_qty,
                                                  c1.sfrm_flag,v_option_prt,c1.group_prt,v_order_group,q1.bnd_ctrl);
                      end if;
                      if q1.prt_type in ('RM','MA') then
                         if v_seq is null then
                            BOM_STOCK_TYPE (v_phy_no,q1.prt_no,v_prt_type,v_stk_type,a_use_option,v_stk_id,v_stk_no,c1.group_prt);
                         else
                           BOM_STOCK_TYPE (v_phy_no,q1.prt_no,'SF',v_stk_type,a_use_option,v_stk_id,v_stk_no,c1.group_prt);
                         end if;
                         update bnd_phy_analysis set stk_bal_qty = nvl(stk_bal_qty,0) + a_use_option
                          where phy_no = v_phy_no
                            and prt_no = q1.prt_no;
                      end if;
                   end if;
               end loop;
          end;
      end if;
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
            ,Option_Line
            ,Prt_Type_o Prt_Type
        FROM Bnd_Fgc_Temp
       WHERE Group_Prt IS NOT NULL
         AND Prt_Type_o <> 'FG';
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
                    ,Prt_Type
                    ,Prt_Type_o
                    ,Option_Line)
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
                    ,v_Prt_Type
                    ,v_Option_Line);
                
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
                  ,Prt_Type
                  ,Prt_Type_o
                  ,Option_Line)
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
                  ,v_Prt_Type
                  ,v_Prt_Type
                  ,v_Option_Line);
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
  Procedure  BND_FGC_TMP01 (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                        v_seq in number,v_level in number,v_id in out number,
                        v_qty_per in number,v_qty_loss in number,v_app_id in number,V_KEY_ID IN NUMBER,
                        V_QTY_PER_N IN NUMBER,V_QTY_LOSS_N IN NUMBER) IS
  cursor c is select line,a.bg_prt_no,a.prt_no,
                     nvl(qty_per,0)qty_per,nvl(qty_loss,0) qty_loss,
                     (nvl(qty_per,0)+nvl(qty_loss,0)) qty_use,
                     order_line,seq,
                     b.bg_group_prt,a.bnd_ctrl,decode(b.prt_type,'SF','FG','MA','RM',B.prt_type)prt_type,
                     A.SUB_YES_NO,
                     DECODE(B.BND_CTRL,'Y','B','**')||DECODE(A.SUB_YES_NO,'Y','ALT',NULL) NOTE2,
                     NT_PRICE,
                     A.BEG_DATE,A.END_DATE
                from bnd_bom_d a,bnd_prtmst b
               where A.BG_PRT_NO = v_prt
                 and nvl(seq,-1) <= nvl(v_seq,100000)
                 and a.prt_no = b.prt_no(+)
                 AND A.APP_ID IS NOT NULL  --(列入考慮)
                 --AND NVL(A.CHANGE_TYPE,'NEW') = 'CLOSE'
                 and EXISTS (SELECT 'X' FROM BND_BOM_APP C
                              WHERE APP_ID = v_app_id
                                AND NVL(C.APP_DATE,C.BEG_DATE) BETWEEN NVL(A.BEG_DATE,NVL(C.APP_DATE,C.BEG_DATE)) AND NVL(A.END_DATE,NVL(C.APP_DATE,C.BEG_DATE)))
               order by order_line;
  a_qty_per        number;
  a_qty_loss       number;
  a_qty_use        number;
  a_print_seq      bnd_bom_list.bom_no%type;
BEGIN
  for c1 in c loop
      v_id := nvl(v_id,0) + 1;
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
      /*a_qty_per  := fgc_qty(v_qty_per+v_qty_loss,c1.qty_per);
      a_qty_loss := fgc_qty(v_qty_per+v_qty_loss,c1.qty_loss);
      a_qty_use  := fgc_qty(v_qty,c1.qty_use);*/
    a_print_seq  := find_bom_no (v_fg_prt,v_app_id);
    BEGIN
      insert into bnd_fgc_temp(fg_prt_no,lev,GROUP_PRT,BG_PRT_NO,
                               PRT_NO,line,seq,
                               qty_per,qty_loss,
                               EXP_QTY_PER,EXP_QTY_LOSS,EXP_QTY,
                               APP_ID,BND_CTRL,prt_type,
                               ID,
                               NOTE1,
                               NOTE2,
                               QTY1,
                               QTY2,
                               QTY3,
                 bom_no)
                        values(v_fg_prt,v_level+1,C1.BG_GROUP_PRT,c1.bg_prt_no,
                               c1.PRT_NO,v_id,c1.seq,
                               c1.qty_per,c1.qty_loss,a_qty_per,
                               a_qty_loss,a_qty_use,
                               v_app_id,C1.BND_CTRL,c1.prt_type,
                               V_KEY_ID,
                               C1.SUB_YES_NO,
                               C1.NOTE2,
                               C1.NT_PRICE,
                               NVL(V_QTY_PER_N,0)*NVL(C1.QTY_PER,0),
                               NVL(V_QTY_LOSS_N,0)*NVL(C1.QTY_LOSS,0),
                 nvl(a_print_seq,0));
      bnd_fgc_tmp01(v_fg_prt,c1.prt_no,a_qty_use,null,
                  v_level+1,v_id,a_qty_per,a_qty_loss,v_app_id,V_KEY_ID,
                  V_QTY_PER_N*NVL(C1.QTY_PER,0),
                  V_QTY_LOSS_N*NVL(C1.QTY_LOSS,0));
    end;
  end loop;
END BND_FGC_TMP01;
------------------------------------------------------------------------------------------------

Procedure  BND_FGC_TMP02 (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                        v_seq in number,v_level in number,v_id in out number,
                        v_qty_per in number,v_qty_loss in number,V_Q_DATE in DATE,V_KEY_ID IN NUMBER,
                        V_QTY_PER_N IN NUMBER,V_QTY_LOSS_N IN NUMBER) IS
  cursor c is select line,a.bg_prt_no,a.prt_no,
                     nvl(qty_per,0)qty_per,nvl(qty_loss,0) qty_loss,
                     (nvl(qty_per,0)+nvl(qty_loss,0)) qty_use,
                     order_line,seq,
                     b.bg_group_prt,a.bnd_ctrl,decode(b.prt_type,'SF','FG','MA','RM',B.prt_type)prt_type,
                     A.SUB_YES_NO,
                     DECODE(B.BND_CTRL,'Y','B','**')||DECODE(A.SUB_YES_NO,'Y','ALT',NULL) NOTE2,
                     NT_PRICE
                from bnd_bom_d a,bnd_prtmst b
               where A.BG_PRT_NO = v_prt
                 and nvl(seq,-1) <= nvl(v_seq,100000)
                 and a.prt_no = b.prt_no(+)
                 AND NVL(A.END_DATE,NVL(V_Q_DATE,SYSDATE+1)) >= NVL(V_Q_DATE,SYSDATE)
                 ORDER BY ORDER_LINE;

              /*   AND A.APP_ID IS NOT NULL  --(列入考慮)
                 AND NVL(A.CHANGE_TYPE,'NEW') = 'CLOSE'
                 and EXISTS (SELECT 'X' FROM BND_BOM_APP C
                              WHERE APP_ID = v_app_id
                                AND NVL(C.APP_DATE,C.BEG_DATE) BETWEEN NVL(A.BEG_DATE,NVL(C.APP_DATE,C.BEG_DATE)) AND NVL(A.END_DATE,NVL(C.APP_DATE,C.BEG_DATE)))
               order by order_line;*/
  a_qty_per        number;
  a_qty_loss       number;
  a_qty_use        number;
BEGIN
  for c1 in c loop
      v_id := nvl(v_id,0) + 1;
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
      /*a_qty_per  := fgc_qty(v_qty_per+v_qty_loss,c1.qty_per);
      a_qty_loss := fgc_qty(v_qty_per+v_qty_loss,c1.qty_loss);
      a_qty_use  := fgc_qty(v_qty,c1.qty_use);*/
    BEGIN
      insert into bnd_fgc_temp(fg_prt_no,lev,GROUP_PRT,BG_PRT_NO,
                               PRT_NO,line,seq,
                               qty_per,qty_loss,
                               EXP_QTY_PER,EXP_QTY_LOSS,EXP_QTY,
                               APP_ID,BND_CTRL,prt_type,
                               ID,
                               NOTE1,
                               NOTE2,
                               QTY1,
                               QTY2,
                               QTY3)
                        values(v_fg_prt,v_level+1,C1.BG_GROUP_PRT,c1.bg_prt_no,
                               c1.PRT_NO,v_id,c1.seq,
                               c1.qty_per,c1.qty_loss,a_qty_per,
                               a_qty_loss,a_qty_use,
                               '',C1.BND_CTRL,c1.prt_type,
                               V_KEY_ID,
                               C1.SUB_YES_NO,
                               C1.NOTE2,
                               C1.NT_PRICE,
                               NVL(V_QTY_PER_N,0)*NVL(C1.QTY_PER,0),
                               NVL(V_QTY_LOSS_N,0)*NVL(C1.QTY_LOSS,0));
      bnd_fgc_tmp02(v_fg_prt,c1.prt_no,a_qty_use,null,
                  v_level+1,v_id,a_qty_per,a_qty_loss,V_Q_DATE,V_KEY_ID,
                  V_QTY_PER_N*NVL(C1.QTY_PER,0),
                  V_QTY_LOSS_N*NVL(C1.QTY_LOSS,0));
    end;
  end loop;
END BND_FGC_TMP02;
-----------------------------------------------------------------------------------------------------------------------------------------------------------------
Procedure  BND_FGC_TMP03 (v_fg_prt in varchar2,v_key_id in varchar2,v_qdate in date) IS
       v_chk varchar2(1);
         v_lev number;
       cursor c is select bg_prt_no,exp_qty
               from bnd_fgc_temp03 a
              where id = v_key_id
              and lev = v_lev-1
                and exists (select '1' from bnd_bom_d b where b.prt_no = a.bg_prt_no);
       cursor d is select bg_prt_no,max(b.app_id)app_id,max(b.bom_no) bom_no
                     from bnd_fgc_temp03 a,bnd_bom_list b
              where id = v_key_id
                and a.bg_prt_no = b.prt_no
              and fin_lev = 'Y'
                group by bg_Prt_no;
begin
  v_chk := 'Y';
  v_lev := 1;
  loop
    if v_lev = 1 then
       insert into bnd_fgc_temp03(id,fg_prt_no,lev,BG_PRT_NO,PRT_NO,exp_qty,fin_lev)
     select v_key_id,v_fg_prt,v_lev,bg_prt_no,v_fg_prt,nvl(qty_per,0)+nvl(qty_loss,0),'Y'
       from bnd_bom_d
      where prt_no =   v_fg_prt
        and nvl(v_qdate,beg_date) between beg_date and nvl(end_date,to_date('99991231','yyyymmdd'));
    else
    for c1 in c loop
        insert into bnd_fgc_temp03(id,fg_prt_no,lev,BG_PRT_NO,PRT_NO,exp_qty,fin_lev)
                        select v_key_id,v_fg_prt,v_lev,bg_prt_no,prt_no,((nvl(qty_per,0)+nvl(qty_loss,0))*c1.exp_qty),'Y'
                          from bnd_bom_d
                   where prt_no = c1.bg_prt_no
                           and nvl(v_qdate,beg_date) between beg_date and nvl(end_date,to_date('99991231','yyyymmdd'));
      end loop;
    end if ;
    begin
    select 'Y' into v_chk from bnd_bom_d a
     where exists (select '1' from bnd_fgc_temp03 where id = v_key_id and lev = v_lev and bg_prt_no = a.prt_no);
    exception when too_many_rows then v_chk := 'Y';
        when no_data_found then v_chk := 'N';
    end;
  exit when v_chk = 'N';
       v_lev := v_lev + 1;
  end loop;
  update bnd_fgc_temp03 a set fin_lev = 'N' where exists (select '1' from bnd_bom_d b where b.prt_no = a.bg_prt_no);
  for d1 in d loop
      update bnd_fgc_temp03 set app_id = d1.app_id,bom_no = d1.bom_no
     where bg_prt_no = d1.bg_prt_no
       and id = v_key_id;
    end loop;
END BND_FGC_TMP03;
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
     /* a_qty_per  := fgc_qty(v_qty_per+v_qty_loss,c1.qty_per);
      a_qty_loss := fgc_qty(v_qty_per+v_qty_loss,c1.qty_loss);
      a_qty_use  := fgc_qty(v_qty,c1.qty_use);*/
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
  ------------------------------------------------------------------------------------------------
End; 
/
