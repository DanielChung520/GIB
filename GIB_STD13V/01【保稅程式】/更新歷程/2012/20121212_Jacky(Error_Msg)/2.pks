CREATE OR REPLACE PACKAGE MANAGER_STD11V.Bnd_Lookup IS
  --History Begin ---------------------------
  --20120801: Kyle New Get_Uom_Rate
  --History End   ---------------------------
  /*BASIC DATA*/
  /* 群組中文名稱 Get group desc */
  FUNCTION Group_Desc(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN VARCHAR2;
  PRAGMA RESTRICT_REFERENCES(Group_Desc, WNDS);
  /* 群組單位 Get group uom */
  FUNCTION Group_Uom(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN VARCHAR2;
  PRAGMA RESTRICT_REFERENCES(Group_Uom, WNDS);
  /* 料號中文名稱 part chinese name */
  FUNCTION Prt_Cdesc(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN VARCHAR2;
  PRAGMA RESTRICT_REFERENCES(Prt_Cdesc, WNDS);
  /* 料號英文名稱 part english name */
  FUNCTION Prt_Edesc(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN VARCHAR2;
  PRAGMA RESTRICT_REFERENCES(Prt_Edesc, WNDS);
  /* 料號規格 part spec */
  FUNCTION Prt_Spec(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN VARCHAR2;
  PRAGMA RESTRICT_REFERENCES(Prt_Spec, WNDS);
  /* 料號單位 part uom */
  FUNCTION Prt_Uom(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN VARCHAR2;
  PRAGMA RESTRICT_REFERENCES(Prt_Uom, WNDS);
  /* 料號單位轉換率 uom rate */
  FUNCTION Uom_Rate(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN NUMBER;
  PRAGMA RESTRICT_REFERENCES(Uom_Rate, WNDS);
  /* 料號的隸屬群組 group part */
  FUNCTION Bg_Group_Prt(Pk1 IN VARCHAR2, Except_Type IN NUMBER)
    RETURN VARCHAR2;
  PRAGMA RESTRICT_REFERENCES(Bg_Group_Prt, WNDS);
  /* BOM 的核准文號 docu no* /
  function DOCU_NO(pk1 in VARCHAR2, pk2 in VARCHAR2, except_type in number) return VARCHAR2;
  Pragma Restrict_References(DOCU_NO,WNDS);
     /* BOM 的核准日期 app date */
  -- function APP_DATE(pk1 in VARCHAR2, pk2 in NUMBER, except_type in number) return DATE;
  -- Pragma Restrict_References(APP_DATE,WNDS);
  /* 料號型態 part type */
  FUNCTION Prt_Type(a_Prt_No IN VARCHAR2) RETURN VARCHAR2;
  PRAGMA RESTRICT_REFERENCES(Prt_Type, WNDS);
  /* 料號保稅/非保稅 prt ctrl */
  FUNCTION Prt_Ctrl(a_Prt_No IN VARCHAR2) RETURN VARCHAR2;
  PRAGMA RESTRICT_REFERENCES(Prt_Ctrl, WNDS);
  /* 交易加減數 a or d */
  FUNCTION a_Or_d(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN NUMBER;
  PRAGMA RESTRICT_REFERENCES(a_Or_d, WNDS);
  /* 群組型態 group type */
  FUNCTION Group_Type(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN VARCHAR2;
  PRAGMA RESTRICT_REFERENCES(Group_Type, WNDS);
  /* 組合代碼Get assembly code*/
  --function Get_Assembly(pK1 in VARCHAR2, except_type in number)return VARCHAR2;
  -- Pragma Restrict_References(GET_ASSEMBLY,WNDS);
  /* 交易代碼說明 tran code */
  FUNCTION Tr_Desc(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN VARCHAR2;
  PRAGMA RESTRICT_REFERENCES(Tr_Desc, WNDS);
  /*Get dis amt*/
  FUNCTION Get_Dis_Amt RETURN NUMBER;
  PRAGMA RESTRICT_REFERENCES(Get_Dis_Amt, WNDS);
  /*Get lot price*/
  FUNCTION Get_Lot_Price(v_Device IN VARCHAR2, v_Declation IN VARCHAR2)
    RETURN NUMBER;
  PRAGMA RESTRICT_REFERENCES(Get_Lot_Price, WNDS);
  /* PARA 查詢參數值 */
  FUNCTION Para(v_Id IN NUMBER, Except_Type IN NUMBER) RETURN VARCHAR;
  PRAGMA RESTRICT_REFERENCES(Para, WNDS);
  /*查詢稅率 --11-03-1999 by Allen*/
  -- function Tax_Rate(v_prt_no in varchar2) return NUMBER;
  -- Pragma Restrict_References(PARA,WNDS);
  /*查詢客戶名稱 --12-23-1999 by Allen*/
  FUNCTION Cust_Name(v_Code IN VARCHAR2) RETURN VARCHAR2;
  PRAGMA RESTRICT_REFERENCES(Para, WNDS);
  /*查詢客戶是否具按月彙報資格 --12-28-1999 by Allen*/
  FUNCTION Cust_Collective(v_Code IN VARCHAR2) RETURN VARCHAR2;
  PRAGMA RESTRICT_REFERENCES(Para, WNDS);
  FUNCTION Job RETURN NUMBER;
  PRAGMA RESTRICT_REFERENCES(Job, WNDS);
  /* 營業稅率VAT_RATE by 料號*/
  FUNCTION Gui_Tax(p_Prt IN VARCHAR2) RETURN NUMBER;
  PRAGMA RESTRICT_REFERENCES(Gui_Tax, WNDS);
  /* 內銷預估稅額 by 料號*/
  FUNCTION Est_Tax(p_Prt IN VARCHAR2, p_Id IN NUMBER) RETURN NUMBER;
  PRAGMA RESTRICT_REFERENCES(Est_Tax, WNDS);
  -- 料號淨重 --20120528
  FUNCTION Prt_Net_Wt(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN NUMBER;
  PRAGMA RESTRICT_REFERENCES(Prt_Net_Wt, WNDS);
      --FIND _ERROR_MSG
  FUNCTION Error_code(v_code  IN NUMBER, Except_Type IN NUMBER) RETURN VARCHAR2;
  PRAGMA RESTRICT_REFERENCES(Error_code, WNDS);
END;
/

