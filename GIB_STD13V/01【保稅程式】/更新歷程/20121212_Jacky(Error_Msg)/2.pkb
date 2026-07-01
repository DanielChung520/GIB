CREATE OR REPLACE PACKAGE BODY MANAGER_STD11V.Bnd_Lookup IS
  /* look for description and others */
  ------------------------------------------------------------------------------------------------
  /* 群組名稱 (bnd_group.group_desc) */
  FUNCTION Group_Desc(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN VARCHAR2 IS
    v_Desc Bnd_Group.Group_Desc%TYPE;
  BEGIN
    SELECT Group_Desc INTO v_Desc FROM Bnd_Group WHERE Group_Prt = Pk1;
    RETURN v_Desc;
  EXCEPTION
    WHEN OTHERS THEN
      IF Except_Type = 0 THEN
        RETURN NULL;
      ELSE
        Raise_Application_Error(-20800, '查無群組品名 !');
      END IF;
  END Group_Desc;
  ------------------------------------------------------------------------------------------------
  /* 群組單位 (bnd_group.group_uom) */
  FUNCTION Group_Uom(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN VARCHAR2 IS
    v_Desc Bnd_Prtmst.Prt_Uom%TYPE;
  BEGIN
    SELECT Prt_Uom INTO v_Desc FROM Bnd_Prtmst WHERE Prt_No = Pk1;
    RETURN v_Desc;
  EXCEPTION
    WHEN OTHERS THEN
      IF Except_Type = 0 THEN
        RETURN NULL;
      ELSE
        Raise_Application_Error(-20801, '查無群組單位 !! ');
      END IF;
  END Group_Uom;
  ------------------------------------------------------------------------------------------------
  /* 料號中文名稱 Material description at Chinese */
  FUNCTION Prt_Cdesc(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN VARCHAR2 IS
    v_Desc Bnd_Prtmst.Prt_Cdesc%TYPE;
  BEGIN
    SELECT Prt_Cdesc INTO v_Desc FROM Bnd_Prtmst WHERE Prt_No = Pk1;
    RETURN v_Desc;
  EXCEPTION
    WHEN OTHERS THEN
      IF Except_Type = 0 THEN
        RETURN NULL;
      ELSE
        Raise_Application_Error(-20802, '查無料號中文品名!');
      END IF;
  END Prt_Cdesc;
  ------------------------------------------------------------------------------------------------
  /* 料號英文名稱 Material description at English  */
  FUNCTION Prt_Edesc(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN VARCHAR2 IS
    v_Desc Bnd_Prtmst.Prt_Edesc%TYPE;
  BEGIN
    SELECT Prt_Edesc INTO v_Desc FROM Bnd_Prtmst WHERE Prt_No = Pk1;
    RETURN v_Desc;
  EXCEPTION
    WHEN OTHERS THEN
      IF Except_Type = 0 THEN
        RETURN NULL;
      ELSE
        Raise_Application_Error(-20803, '查無料號英文品名 !');
      END IF;
  END Prt_Edesc;
  ------------------------------------------------------------------------------------------------
  /* 料號中文說明 Material Specifications */
  FUNCTION Prt_Spec(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN VARCHAR2 IS
    v_Desc Bnd_Prtmst.Prt_Cdesc%TYPE;
  BEGIN
    SELECT Prt_Cdesc INTO v_Desc FROM Bnd_Prtmst WHERE Prt_No = Pk1;
    RETURN v_Desc;
  EXCEPTION
    WHEN OTHERS THEN
      IF Except_Type = 0 THEN
        RETURN NULL;
      ELSE
        Raise_Application_Error(-20804, '查無料號規格!! ');
      END IF;
  END Prt_Spec;
  ------------------------------------------------------------------------------------------------
  /* 料號單位 Material Unit */
  FUNCTION Prt_Uom(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN VARCHAR2 IS
    v_Desc Bnd_Prtmst.Prt_Uom%TYPE;
  BEGIN
    SELECT Prt_Uom INTO v_Desc FROM Bnd_Prtmst WHERE Prt_No = Pk1;
    RETURN v_Desc;
  EXCEPTION
    WHEN OTHERS THEN
      IF Except_Type = 0 THEN
        RETURN NULL;
      ELSE
        Raise_Application_Error(-20805, '查無料號單位!');
      END IF;
  END Prt_Uom;
  ------------------------------------------------------------------------------------------------
  /* 料號單位轉換率 Material Unit Rate */
  FUNCTION Uom_Rate(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN NUMBER IS
    v_Desc Bnd_Prtmst.Uom_Rate%TYPE;
  BEGIN
    SELECT Uom_Rate INTO v_Desc FROM Bnd_Prtmst WHERE Prt_No = Pk1;
    RETURN v_Desc;
  EXCEPTION
    WHEN OTHERS THEN
      IF Except_Type = 0 THEN
        RETURN NULL;
      ELSE
        Raise_Application_Error(-20806, '查無料號單位轉換率!');
      END IF;
  END Uom_Rate;
  ------------------------------------------------------------------------------------------------
  /* 料號的隸屬群組 group by Material */
  FUNCTION Bg_Group_Prt(Pk1 IN VARCHAR2, Except_Type IN NUMBER)
    RETURN VARCHAR2 IS
    v_Group Bnd_Prtmst.Bg_Group_Prt%TYPE;
  BEGIN
    SELECT Bg_Group_Prt INTO v_Group FROM Bnd_Prtmst WHERE Prt_No = Pk1;
    RETURN v_Group;
  EXCEPTION
    WHEN OTHERS THEN
      IF Except_Type = 0 THEN
        RETURN NULL;
      ELSE
        Raise_Application_Error(-20807, '查無料號隸屬之群組!');
      END IF;
  END Bg_Group_Prt;
  ------------------------------------------------------------------------------------------------
  /* 料號型態 bnd_prtmst.prt_type */
  FUNCTION Prt_Type(a_Prt_No IN VARCHAR2) RETURN VARCHAR2 IS
    v_Type Bnd_Prtmst.Prt_Type%TYPE;
  BEGIN
    SELECT Prt_Type INTO v_Type FROM Bnd_Prtmst WHERE Prt_No = a_Prt_No;
    RETURN v_Type;
  END Prt_Type;
  ------------------------------------------------------------------------------------------------
  /* 料號保稅/非保稅 bnd_prtmst.prt_ctrl */
  FUNCTION Prt_Ctrl(a_Prt_No IN VARCHAR2) RETURN VARCHAR2 IS
    v_Ctrl Bnd_Prtmst.Bnd_Ctrl%TYPE;
  BEGIN
    SELECT Bnd_Ctrl INTO v_Ctrl FROM Bnd_Prtmst WHERE Prt_No = a_Prt_No;
    RETURN v_Ctrl;
  END Prt_Ctrl;
  ------------------------------------------------------------------------------------------------
  /* 交易加減數 add or deduct bill */
  FUNCTION a_Or_d(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN NUMBER IS
    v_Desc Bnd_Tran_Type.a_Or_d%TYPE;
  BEGIN
    SELECT a_Or_d INTO v_Desc FROM Bnd_Tran_Type WHERE Code = Pk1;
    RETURN v_Desc;
  EXCEPTION
    WHEN OTHERS THEN
      IF Except_Type = 0 THEN
        RETURN NULL;
      ELSE
        Raise_Application_Error(-20810, '查無交易類別!');
      END IF;
  END a_Or_d;
  ------------------------------------------------------------------------------------------------
  /* 群組型態 group type */
  FUNCTION Group_Type(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN VARCHAR2 IS
    v_Desc Bnd_Group.Group_Type%TYPE;
  BEGIN
    SELECT Group_Type INTO v_Desc FROM Bnd_Group WHERE Group_Prt = Pk1;
    RETURN v_Desc;
  EXCEPTION
    WHEN OTHERS THEN
      IF Except_Type = 0 THEN
        RETURN NULL;
      ELSE
        Raise_Application_Error(-20812, '查無群組型態!');
      END IF;
  END Group_Type;
  ------------------------------------------------------------------------------------------------
  /* 交易代碼說明 Transaction description */
  FUNCTION Tr_Desc(Pk1 IN VARCHAR2, Except_Type IN NUMBER) RETURN VARCHAR2 IS
    v_Desc Bnd_Tran_Type.Tran_Desc%TYPE;
  BEGIN
    SELECT Tran_Desc INTO v_Desc FROM Bnd_Tran_Type WHERE Code = Pk1;
    RETURN v_Desc;
  EXCEPTION
    WHEN OTHERS THEN
      IF Except_Type = 0 THEN
        RETURN NULL;
      ELSE
        Raise_Application_Error(-20813, '查無交易代碼說明!');
      END IF;
  END Tr_Desc;
  ------------------------------------------------------------------------------------------------
  /*Get_Dis_Amt*/
  FUNCTION Get_Dis_Amt RETURN NUMBER IS
    v_Desc Bnd_Deposit_App.Deposit_Amt%TYPE;
  BEGIN
    SELECT SUM(Deposit_Amt)
      INTO v_Desc
      FROM Bnd_Deposit_App
     WHERE Flag = 'Y';
    RETURN v_Desc;
  END Get_Dis_Amt;
  ------------------------------------------------------------------------------------------------
  /*Get_Lot_Price*/
  FUNCTION Get_Lot_Price(v_Device IN VARCHAR2, v_Declation IN VARCHAR2)
    RETURN NUMBER IS
    v_Desc Bnd_Device_Lots.Nt_Price%TYPE;
  BEGIN
    SELECT Nt_Price
      INTO v_Desc
      FROM Bnd_Device_Lots
     WHERE Bd_Device_No = v_Device
       AND Declation = v_Declation;
    RETURN v_Desc;
  END Get_Lot_Price;
  ------------------------------------------------------------------------------------------
  /* PARA 查詢參數值 */
  FUNCTION Para(v_Id IN NUMBER, Except_Type IN NUMBER) RETURN VARCHAR IS
    v_Value Bnd_Parameter.Value%TYPE;
  BEGIN
    SELECT VALUE INTO v_Value FROM Bnd_Parameter WHERE Id = v_Id;
    RETURN v_Value;
  EXCEPTION
    WHEN OTHERS THEN
      IF Except_Type = 0 THEN
        RETURN NULL;
      ELSE
        Raise_Application_Error(-20815, '無此參數值!');
      END IF;
  END Para;
  -------------------------------------------------------------------------------------------
  /*查詢客戶名稱 --12-23-1999 by Allen*/
  FUNCTION Cust_Name(v_Code IN VARCHAR2) RETURN VARCHAR2 IS
    v_Name Bnd_Custs.Name%TYPE;
  BEGIN
    SELECT NAME INTO v_Name FROM Bnd_Custs WHERE Code = v_Code;
    RETURN v_Name;
  EXCEPTION
    WHEN OTHERS THEN
      RETURN NULL;
  END Cust_Name;
  -------------------------------------------------------------------------------------------
  /*查詢客戶是否具按月彙報資格 --12-28-1999 by Allen*/
  FUNCTION Cust_Collective(v_Code IN VARCHAR2) RETURN VARCHAR2 IS
    v_Flag Bnd_Custs.Collective_Flag%TYPE;
  BEGIN
    SELECT Collective_Flag INTO v_Flag FROM Bnd_Custs WHERE Code = v_Code;
    RETURN v_Flag;
  EXCEPTION
    WHEN No_Data_Found THEN
      RETURN NULL;
  END Cust_Collective;
  -------------------------------------------------------------------------------------------
  FUNCTION Job RETURN NUMBER IS
    v_Seq NUMBER;
  BEGIN
    SELECT Nvl(MAX(Job), 0) + 1 INTO v_Seq FROM User_Jobs;
    RETURN v_Seq;
  END Job;
  -------------------------------------------------------------------------------------------
  /* 營業稅率VAT_RATE */
  FUNCTION Gui_Tax(p_Prt IN VARCHAR2) RETURN NUMBER IS
    v_Type VARCHAR2(50);
    v_Tax  NUMBER(20, 6);
  BEGIN
    BEGIN
      SELECT Gui_Type INTO v_Type FROM Bnd_Prtmst WHERE Prt_No = p_Prt;
    EXCEPTION
      WHEN OTHERS THEN
        BEGIN
          SELECT Gui_Type
            INTO v_Type
            FROM Bnd_Gui_Tax
           WHERE Default_Ues = 'Y';
        EXCEPTION
          WHEN OTHERS THEN
            v_Type := '1';
        END;
    END;
    SELECT Vat_Rate INTO v_Tax FROM Bnd_Gui_Tax WHERE Gui_Type = v_Type;
    RETURN v_Tax;
  EXCEPTION
    WHEN OTHERS THEN
      RETURN NULL;
  END Gui_Tax;
  -------------------------------------------------------------------------------------------
  /* 內銷預估稅額*/
  FUNCTION Est_Tax(p_Prt IN VARCHAR2, p_Id IN NUMBER) RETURN NUMBER IS
    v_Tax_Rate NUMBER(30, 10); --關稅率
    v_Nt_Amt   NUMBER(30, 10); --內銷金額
    v_Gui_Tax  NUMBER(30, 10); --營業稅率
    v_Para_Tax NUMBER(30, 10); --貿推稅率
    v_Est_Tax  NUMBER(30, 10);
  BEGIN
    BEGIN
      SELECT Nvl(Tax_Rate, 0), Nvl(Nt_Amt, 0)
        INTO v_Tax_Rate, v_Nt_Amt
        FROM Bnd_Trans
       WHERE Id = p_Id
         AND Prt_No = p_Prt;
    EXCEPTION
      WHEN OTHERS THEN
        v_Tax_Rate := 0;
        v_Nt_Amt   := 0;
    END;
    BEGIN
      SELECT VALUE INTO v_Para_Tax FROM Bnd_Parameter WHERE Id = 17;
    EXCEPTION
      WHEN OTHERS THEN
        RETURN NULL;
    END;
    v_Gui_Tax := Gui_Tax(p_Prt);
    -- 預估稅額= 關稅 + 營業稅
    --         = 內銷金額*(貿推稅率+關稅率) + 內銷金額*(貿推稅率+關稅率)*營業稅率
    v_Est_Tax := (v_Nt_Amt * (v_Para_Tax + v_Tax_Rate)) *
                 (1 + Nvl(v_Gui_Tax, 0));
    RETURN v_Est_Tax;
  EXCEPTION
    WHEN OTHERS THEN
      RETURN NULL;
  END Est_Tax;

  ------------------------------------------------------------------------------------------------
  FUNCTION Prt_Net_Wt -- 料號淨重 
  (Pk1         IN VARCHAR2
  ,Except_Type IN NUMBER --
   ) RETURN NUMBER --
   IS
    v_Desc Bnd_Prtmst.Net_Wt%TYPE;
  BEGIN
    SELECT p.Net_Wt INTO v_Desc FROM Bnd_Prtmst p WHERE Prt_No = Pk1;
    RETURN v_Desc;
  EXCEPTION
    WHEN OTHERS THEN
      IF Except_Type = 0 THEN
        RETURN NULL;
      ELSE
        Raise_Application_Error(-20805, '查無料號淨重!');
      END IF;
  END Prt_Net_Wt;
  ------------------------------------------------------------------------------------------------
  FUNCTION Prt_Gro_Wt -- 料號毛重 
  (Pk1         IN VARCHAR2
  ,Except_Type IN NUMBER --
   ) RETURN NUMBER --
   IS
    v_Desc Bnd_Prtmst.Gro_Wt%TYPE;
  BEGIN
    SELECT p.Gro_Wt INTO v_Desc FROM Bnd_Prtmst p WHERE Prt_No = Pk1;
    RETURN v_Desc;
  EXCEPTION
    WHEN OTHERS THEN
      IF Except_Type = 0 THEN
        RETURN NULL;
      ELSE
        Raise_Application_Error(-20805, '查無料號毛重!');
      END IF;
  END Prt_Gro_Wt;
  
  ------------------------------------------------------------------------------------------------
  FUNCTION Error_code   --FIND _ERROR_MSG  Jacky 20121212
  (v_code         IN NUMBER
  ,Except_Type IN NUMBER --
   ) RETURN VARCHAR2 --
   IS
    v_msg  Errors.msg%TYPE;
  BEGIN
    SELECT msg INTO v_msg FROM errors  WHERE code = v_code;
    RETURN v_msg;
  EXCEPTION
    WHEN OTHERS THEN
      IF Except_Type = 0 THEN
        RETURN NULL;
      ELSE
        Raise_Application_Error(-20000, '無定義系統錯誤碼!');
      END IF;
  END Error_code;
END;
/

