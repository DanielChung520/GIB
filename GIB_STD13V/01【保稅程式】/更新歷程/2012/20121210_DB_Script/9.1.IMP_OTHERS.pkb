CREATE OR REPLACE PACKAGE BODY Imp_Others IS
  PROCEDURE Imp_Vendor --
  (p_Imp_Num OUT NUMBER --匯入筆數
   ) IS
    CURSOR C1 IS
      SELECT Org_Id -- N  VARCHAR2(20)  N      監管編號
            ,Vendor_Code      Code -- N  VARCHAR2(50)  N      廠商代碼
            ,Vendor_Name      NAME -- N  VARCHAR2(160)  Y      廠商名稱
            ,Vendor_Site_Code Vendor_Code -- N  VARCHAR2(50)  Y     廠商廠別代碼
            ,Vendor_Site_Name Vendor_Name -- N  VARCHAR2(250) Y     廠商廠別名稱
            ,Address_Line1 -- N  VARCHAR2(80)  Y     廠商地址 
            ,NULL             Address_Line2
            ,NULL             Address_Line3
            ,NULL             Vendor_Id
            ,NULL             Country
            ,NULL             Phone
            ,NULL             Area_Code
            ,NULL             City
            ,NULL             Vat_Code
            ,NULL             Vat_Registration_Num
            ,NULL             County
            ,NULL             Vendor_Type
        FROM Itfc_Vendor_v v --GIB_VENDOR_V@STD
       WHERE Vendor_Code NOT IN
             (SELECT Nvl(Vendor_Code, '*') Vendor_Code FROM Bnd_Vendor_d)
         AND v.Org_Id = Bnd_Lookup.Para(1, 0);
    --V_KEY_ID  PLS_INTEGER;
    v_Flag    VARCHAR2(1);
    v_Counter NUMBER := 0;
  BEGIN
    FOR T1 IN C1 LOOP
      BEGIN
        SELECT 'Y' INTO v_Flag FROM Bnd_Vendor WHERE Code = T1.Vendor_Code;
      EXCEPTION
        WHEN OTHERS THEN
          v_Flag := 'N';
      END;
      IF v_Flag = 'N' THEN
        BEGIN
          INSERT INTO Bnd_Vendor
            (Code
            ,NAME
            ,Vendor_Type
            ,County
            ,Vat_Registration_Num
            ,Vat_Code
            ,City
            ,Area_Code
            ,Phone
            ,Country
            ,Address_Line1
            ,Address_Line2
            ,Address_Line3
            ,Pre_Id
            ,Vendor_Id)
          VALUES
            (T1.Vendor_Code
            ,T1.Vendor_Name
            ,T1.Vendor_Type
            ,T1.County
            ,T1.Vat_Registration_Num
            ,T1.Vat_Code
            ,T1.City
            ,T1.Area_Code
            ,T1.Phone
            ,T1.Country
            ,T1.Address_Line1
            ,T1.Address_Line2
            ,T1.Address_Line3
            ,T1.Vendor_Id
            ,T1.Vendor_Id);
        
        END;
      END IF;
      BEGIN
        SELECT 'Y'
          INTO v_Flag
          FROM Bnd_Vendor_d
         WHERE Vendor_Code = T1.Vendor_Code;
      EXCEPTION
        WHEN OTHERS THEN
          v_Flag := 'N';
      END;
      IF v_Flag = 'N' THEN
        BEGIN
          INSERT INTO Bnd_Vendor_d
            (Code
            ,Vendor_Code
            ,Vendor_Name
            ,County
            ,Vat_Registration_Num
            ,Vat_Code
            ,City
            ,Area_Code
            ,Phone
            ,Country
            ,Address_Line1
            ,Address_Line2
            ,Address_Line3)
          VALUES
            (T1.Code
            ,T1.Vendor_Code
            ,T1.Vendor_Name
            ,T1.County
            ,T1.Vat_Registration_Num
            ,T1.Vat_Code
            ,T1.City
            ,T1.Area_Code
            ,T1.Phone
            ,T1.Country
            ,T1.Address_Line1
            ,T1.Address_Line2
            ,T1.Address_Line3);
          Bnd_Imp_Log('VENDOR', 1, T1.Vendor_Code);
          v_Counter := v_Counter + 1;
        END;
      END IF;
    END LOOP;
    COMMIT;
    p_Imp_Num := v_Counter;
  END;

  PROCEDURE Imp_Customer --
  (p_Imp_Num OUT NUMBER --匯入筆數
   ) AS
    CURSOR r_Cust IS
      SELECT v.Cust_Code
            ,v.Cust_Name
            ,v.Short_Name
            ,v.Cust_Id
            ,v.Ship_To_Id
            ,v. Ship_Code
            ,v.Ship_To_Use_Id
            ,v.Ship_To_Name
            ,v.Address
        FROM itfc_Customer_v v
       WHERE NOT EXISTS
       (SELECT 'a' FROM Bnd_Custs d WHERE d.Code = v.Ship_Code)
         AND v.Cust_Code IS NOT NULL
         AND v.Org_Id = Bnd_Lookup.Para(1, 0);
    v_Flag  VARCHAR2(1);
    v_Count NUMBER := 0;
  BEGIN
    FOR a IN r_Cust LOOP
    
      BEGIN
        BEGIN
          SELECT 'Y'
            INTO v_Flag
            FROM Bnd_Custs_m m
           WHERE m.Cust_Code = a.Cust_Code;
        EXCEPTION
          WHEN No_Data_Found THEN
            INSERT INTO Bnd_Custs_m
              (Cust_Code
              ,NAME
              ,Short_Name
              ,Export_Type
              ,Addr
              ,Oracle_Cust_Id
              ,Create_User --VARCHAR2(50) Y     建立資料使用者
              ,Create_Date --DATE Y     建立資料日期
              ,Maint_User --VARCHAR2(50)  Y     維護使用者
              ,Maint_Date --DATE  Y     維護日期
               )
            VALUES
              (a.Cust_Code
              ,a.Cust_Name
              ,a.Short_Name
              ,NULL
              ,a.Address
              ,a.Cust_Id
              ,Nvl(Userenv('CLIENT_INFO'), USER)
              ,SYSDATE
              ,Nvl(Userenv('CLIENT_INFO'), USER)
              ,SYSDATE
               --
               );
          
        END;
        BEGIN
          SELECT 'Y'
            INTO v_Flag
            FROM Bnd_Custs m
           WHERE m.Code = a.Ship_Code;
        EXCEPTION
          WHEN No_Data_Found THEN
            INSERT INTO Bnd_Custs
              (Head_Custs_Code
              ,Code
              ,NAME
              ,TYPE
              ,App_Type
              ,Turnkey_Flag
              ,Collective_Flag
              ,Ship_Center_Flag
              ,Tax_Flag
              ,Export_Type --
              ,Create_User --VARCHAR2(50) Y     建立資料使用者
              ,Create_Date --DATE Y     建立資料日期
              ,Maint_User --VARCHAR2(50)  Y     維護使用者
              ,Maint_Date --DATE  Y     維護日期            
               )
            VALUES
              (a.Cust_Code
              ,a.Ship_Code
              ,Nvl(a.Ship_To_Name, a.Cust_Name)
              ,'A'
              ,'N'
              ,'N'
              ,'N'
              ,'N'
              ,'N'
              ,'I'
              ,Nvl(Userenv('CLIENT_INFO'), USER)
              ,SYSDATE
              ,Nvl(Userenv('CLIENT_INFO'), USER)
              ,SYSDATE
               --
               );
            v_Count := v_Count + 1;
        END;
        Bnd_Imp_Log('CUST', a.Cust_Id, a.Cust_Code);
      END;
    END LOOP;
    COMMIT;
    p_Imp_Num := v_Count;
  END;
END;
/