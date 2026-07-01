CREATE OR REPLACE PACKAGE Gib_Tax IS

  -- Author  : Kyle
  -- Created : 2013/10/17 下午 06:33:16
  -- Purpose : 盤虧補稅明細維護作業
  PROCEDURE Gen_Bnd_Tax(p_Phy_No Bnd_Phy_Tax.Phy_No%TYPE
                       ,p_Userid Bnd_Phy_Tax.Create_User%TYPE);

  PROCEDURE Del_Bnd_Tax(p_Phy_No Bnd_Phy_Tax.Phy_No%TYPE
                       ,p_Userid Bnd_Phy_Tax.Create_User%TYPE);

END Gib_Tax;
/
CREATE OR REPLACE PACKAGE BODY Gib_Tax IS

  PROCEDURE Insert_Phy_Tax(Rec_Phy_Tax Bnd_Phy_Tax%ROWTYPE) IS
  BEGIN
    INSERT INTO Bnd_Phy_Tax
      (Phy_No
      ,YEAR
      ,Line_No
      ,Bg_Group_Prt
      ,Prt_No
      ,b_Beg_Qty
      ,b_Ttl_In
      ,To_Tax_Qty
      ,Tax_Qty
      ,Tax_App_No
      ,Tax_Unit_Price
      ,Tax_Amount
      ,Remark
      ,Create_User
      ,Create_Date
      ,Maint_User
      ,Maint_Date
      ,Line_Seq
      ,Tax_Rule
      ,Tax_Rate)
    VALUES
      (Rec_Phy_Tax.Phy_No
      ,Rec_Phy_Tax.Year
      ,Rec_Phy_Tax.Line_No
      ,Rec_Phy_Tax.Bg_Group_Prt
      ,Rec_Phy_Tax.Prt_No
      ,Rec_Phy_Tax.b_Beg_Qty
      ,Rec_Phy_Tax.b_Ttl_In
      ,Rec_Phy_Tax.To_Tax_Qty
      ,Rec_Phy_Tax.Tax_Qty
      ,Rec_Phy_Tax.Tax_App_No
      ,Rec_Phy_Tax.Tax_Unit_Price
      ,Rec_Phy_Tax.Tax_Amount
      ,Rec_Phy_Tax.Remark
      ,Rec_Phy_Tax.Create_User
      ,Rec_Phy_Tax.Create_Date
      ,Rec_Phy_Tax.Maint_User
      ,Rec_Phy_Tax.Maint_Date
      ,Rec_Phy_Tax.Line_Seq
      ,Rec_Phy_Tax.Tax_Rule
      ,Rec_Phy_Tax.Tax_Rate);
  END;

  --彙整盤虧補稅資料至盤虧補稅明細檔
  PROCEDURE Gen_Bnd_Tax(p_Phy_No Bnd_Phy_Tax.Phy_No%TYPE
                       ,p_Userid Bnd_Phy_Tax.Create_User%TYPE) IS
    v_Line_Num NUMBER := 0;
    v_Sysdate  DATE := SYSDATE;
  BEGIN
    --擷取盤虧非群組料
    DECLARE
      CURSOR Cur_Phy_Analysis_Not_Group_Prt IS
        SELECT p.Year
              ,a.Bg_Group_Prt
              ,a.Prt_No
              ,a.b_Beg_Qty
              ,a.b_Ttl_In
              ,a.Tax_Qty
          FROM Bnd_Phy_Analysis a, Bnd_Phy p
         WHERE p.No = a.Phy_No
           AND a.Tax_Qty > 0
           AND a.Phy_No = p_Phy_No
           AND a.Bg_Group_Prt IS NULL
         ORDER BY a.Bg_Group_Prt, a.Prt_No;
    BEGIN
      FOR T1 IN Cur_Phy_Analysis_Not_Group_Prt LOOP
        DECLARE
          Rec_Phy_Tax Bnd_Phy_Tax%ROWTYPE;
        BEGIN
          Rec_Phy_Tax.Phy_No       := p_Phy_No;
          Rec_Phy_Tax.Year         := T1.Year;
          Rec_Phy_Tax.Bg_Group_Prt := T1.Bg_Group_Prt;
          Rec_Phy_Tax.Prt_No       := T1.Prt_No;
          Rec_Phy_Tax.b_Beg_Qty    := T1.b_Beg_Qty;
          Rec_Phy_Tax.b_Ttl_In     := T1.b_Ttl_In;
          BEGIN
            SELECT p.App_No
                  ,p.Tax_Rule
                  ,Nvl(p.Tax_Rate
                      ,0)
                  ,Nvl(p.Nt_Price
                      ,0)
              INTO Rec_Phy_Tax.Tax_App_No
                  ,Rec_Phy_Tax.Tax_Rule
                  ,Rec_Phy_Tax.Tax_Rate
                  ,Rec_Phy_Tax.Tax_Unit_Price
              FROM Bnd_Prtmst p
             WHERE p.Prt_No = T1.Prt_No;
          EXCEPTION
            WHEN OTHERS THEN
              Rec_Phy_Tax.Tax_App_No     := '';
              Rec_Phy_Tax.Tax_Unit_Price := 0;
          END;
          DECLARE
            v_Qty NUMBER;
            v_Amt NUMBER;
          BEGIN
            IF T1.Tax_Qty < 1 AND T1.Tax_Qty > 0 THEN
              v_Qty := 1;
            ELSIF T1.Tax_Qty >= 1 THEN
              v_Qty := Round(T1.Tax_Qty
                            ,0);
            ELSE
              v_Qty := 0;
            END IF;
            IF v_Qty > 0 THEN
              Rec_Phy_Tax.To_Tax_Qty := v_Qty;
              Rec_Phy_Tax.Tax_Qty    := v_Qty;
              IF Rec_Phy_Tax.Tax_Unit_Price IS NOT NULL THEN
                v_Amt := Nvl(v_Qty
                            ,0) * Nvl(Rec_Phy_Tax.Tax_Unit_Price
                                     ,0);
              ELSE
                v_Amt := 0;
              END IF;
              Rec_Phy_Tax.Tax_Amount  := v_Amt;
              Rec_Phy_Tax.Create_User := p_Userid;
              Rec_Phy_Tax.Create_Date := v_Sysdate;
              v_Line_Num              := v_Line_Num + 1;
              Rec_Phy_Tax.Line_Seq    := v_Line_Num;
              Rec_Phy_Tax.Line_No     := v_Line_Num;
              Insert_Phy_Tax(Rec_Phy_Tax);
            END IF;
          END;
        END;
      END LOOP;
    END;
    --擷取盤虧群組料
    DECLARE
      CURSOR Cur_Phy_Analysis_Group_Prt IS
        SELECT p.Year
              ,a.Phy_No
              ,a.Bg_Group_Prt
               --,SUM(a.Di_Qty) Di_Qty
               --,SUM(a.Ai_Qty) Ai_Qty
               --,SUM(a.Pi_Qty) Pi_Qty
              ,SUM(a.Di_Qty) - SUM(a.Ai_Qty) - SUM(a.Pi_Qty) Tax_Qty
              ,MAX(a.b_Beg_Qty + a.b_Ttl_In) b_Year_Qty
          FROM Bnd_Phy_Analysis a, Bnd_Phy p
         WHERE p.No = a.Phy_No
           AND a.Phy_No = p_Phy_No
           AND a.Bg_Group_Prt IS NOT NULL --
         HAVING SUM(a.Di_Qty) - SUM(a.Ai_Qty) - SUM(a.Pi_Qty) > 0
         GROUP BY p.Year, a.Phy_No, a.Bg_Group_Prt
         ORDER BY p.Year, a.Phy_No, a.Bg_Group_Prt;
    BEGIN
      FOR T1 IN Cur_Phy_Analysis_Group_Prt LOOP
        DECLARE
          Rec_Phy_Tax Bnd_Phy_Tax%ROWTYPE;
        BEGIN
          v_Line_Num               := v_Line_Num + 1;
          Rec_Phy_Tax.Phy_No       := p_Phy_No;
          Rec_Phy_Tax.Year         := T1.Year;
          Rec_Phy_Tax.Bg_Group_Prt := T1.Bg_Group_Prt;
          BEGIN
            SELECT a.Prt_No, a.b_Beg_Qty, a.b_Ttl_In
              INTO Rec_Phy_Tax.Prt_No
                  ,Rec_Phy_Tax.b_Beg_Qty
                  ,Rec_Phy_Tax.b_Ttl_In
              FROM Bnd_Phy_Analysis a
             WHERE a.Bg_Group_Prt = T1.Bg_Group_Prt
               AND a.Phy_No = p_Phy_No
               AND (a.b_Beg_Qty + a.b_Ttl_In) = T1.b_Year_Qty --優先用保稅數量最多的料號補稅
               AND Rownum = 1
             ORDER BY a.Prt_No;
          END;
          BEGIN
            SELECT p.App_No
                  ,p.Tax_Rule
                  ,Nvl(p.Tax_Rate
                      ,0)
                  ,Nvl(p.Nt_Price
                      ,0)
              INTO Rec_Phy_Tax.Tax_App_No
                  ,Rec_Phy_Tax.Tax_Rule
                  ,Rec_Phy_Tax.Tax_Rate
                  ,Rec_Phy_Tax.Tax_Unit_Price
              FROM Bnd_Prtmst p
             WHERE p.Prt_No = Rec_Phy_Tax.Prt_No;
          EXCEPTION
            WHEN OTHERS THEN
              Rec_Phy_Tax.Tax_App_No     := '';
              Rec_Phy_Tax.Tax_Unit_Price := 0;
          END;
          DECLARE
            v_Qty NUMBER;
            v_Amt NUMBER;
          BEGIN
            v_Qty := Round(T1.Tax_Qty
                          ,0);
            IF v_Qty > 0 THEN
              Rec_Phy_Tax.To_Tax_Qty := v_Qty;
              Rec_Phy_Tax.Tax_Qty    := v_Qty;
              IF Rec_Phy_Tax.Tax_Unit_Price IS NOT NULL THEN
                v_Amt := Nvl(v_Qty
                            ,0) * Nvl(Rec_Phy_Tax.Tax_Unit_Price
                                     ,0);
              ELSE
                v_Amt := 0;
              END IF;
              Rec_Phy_Tax.Tax_Amount  := v_Amt;
              Rec_Phy_Tax.Create_User := p_Userid;
              Rec_Phy_Tax.Create_Date := v_Sysdate;
              v_Line_Num              := v_Line_Num + 1;
              Rec_Phy_Tax.Line_Seq    := v_Line_Num;
              Rec_Phy_Tax.Line_No     := v_Line_Num;
              Insert_Phy_Tax(Rec_Phy_Tax);
            END IF;
          END;
        END;
      END LOOP;
    END;
    COMMIT;
  END Gen_Bnd_Tax;
  --刪除盤虧補稅資料
  PROCEDURE Del_Bnd_Tax(p_Phy_No Bnd_Phy_Tax.Phy_No%TYPE
                       ,p_Userid Bnd_Phy_Tax.Create_User%TYPE) IS
  BEGIN
    DELETE Bnd_Phy_Tax t WHERE t.Phy_No = p_Phy_No;
    COMMIT;
  END Del_Bnd_Tax;

END Gib_Tax;
/
