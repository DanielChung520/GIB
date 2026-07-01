CREATE OR REPLACE PACKAGE Bnd_Bom_Data IS

  -- Author  : Kyle
  -- Created : 2012/12/13 下午 04:03:33
  -- Purpose : create bom data

  -- Public type declarations

  -- Public function and procedure declarations
  PROCEDURE Insert_Bom_d(Rec_Bom_d IN Bnd_Bom_d%ROWTYPE);

END Bnd_Bom_Data;
/
CREATE OR REPLACE PACKAGE BODY Bnd_Bom_Data IS
  v_Message VARCHAR2(4000);
  -- Function and procedure implementations
  PROCEDURE Insert_Bom_d(Rec_Bom_d IN Bnd_Bom_d%ROWTYPE) IS
  BEGIN
    INSERT INTO Bnd_Bom_d
      (Bg_Prt_No
      ,Line
      ,Prt_No
      ,Order_Line
      ,Seq
      ,Qty_Per
      ,Qty_Loss
      ,Beg_Date
      ,End_Date
      ,Bnd_Ctrl
      ,Out_Flag
      ,Flag1
      ,Flag2
      ,Flag3
      ,Flag4
      ,Flag5
      ,Note1
      ,Note2
      ,Note3
      ,Note4
      ,Note5
      ,Create_User
      ,Create_Date
      ,Maint_User
      ,Maint_Date
      ,App_Id
      ,Last_Update_Date
      ,Change_Type
      ,User_Flag
      ,History_Id
      ,User_Keyin
      ,Effectivity_Date
      ,Disable_Date
      ,Change_Notice
      ,Eco
      ,Sub_Yes_No
      ,Com_Seq_Id
      ,Old_Com_Seq_Id
      ,Bill_Sequence_Id
      ,Component_Sequence_Id
      ,Oracle_Change_Type
      ,Remark
      ,End_App_Id
      ,Beg_Change_Type
      ,End_Change_Type --
       )
    VALUES
      (Rec_Bom_d.Bg_Prt_No
      ,Rec_Bom_d.Line
      ,Rec_Bom_d.Prt_No
      ,Rec_Bom_d.Order_Line
      ,Rec_Bom_d.Seq
      ,Rec_Bom_d.Qty_Per
      ,Rec_Bom_d.Qty_Loss
      ,Rec_Bom_d.Beg_Date
      ,Rec_Bom_d.End_Date
      ,Rec_Bom_d.Bnd_Ctrl
      ,Rec_Bom_d.Out_Flag
      ,Rec_Bom_d.Flag1
      ,Rec_Bom_d.Flag2
      ,Rec_Bom_d.Flag3
      ,Rec_Bom_d.Flag4
      ,Rec_Bom_d.Flag5
      ,Rec_Bom_d.Note1
      ,Rec_Bom_d.Note2
      ,Rec_Bom_d.Note3
      ,Rec_Bom_d.Note4
      ,Rec_Bom_d.Note5
      ,Rec_Bom_d.Create_User
      ,Rec_Bom_d.Create_Date
      ,Rec_Bom_d.Maint_User
      ,Rec_Bom_d.Maint_Date
      ,Rec_Bom_d.App_Id
      ,Rec_Bom_d.Last_Update_Date
      ,Rec_Bom_d.Change_Type
      ,Rec_Bom_d.User_Flag
      ,Rec_Bom_d.History_Id
      ,Rec_Bom_d.User_Keyin
      ,Rec_Bom_d.Effectivity_Date
      ,Rec_Bom_d.Disable_Date
      ,Rec_Bom_d.Change_Notice
      ,Rec_Bom_d.Eco
      ,Rec_Bom_d.Sub_Yes_No
      ,Rec_Bom_d.Com_Seq_Id
      ,Rec_Bom_d.Old_Com_Seq_Id
      ,Rec_Bom_d.Bill_Sequence_Id
      ,Rec_Bom_d.Component_Sequence_Id
      ,Rec_Bom_d.Oracle_Change_Type
      ,Rec_Bom_d.Remark
      ,Rec_Bom_d.End_App_Id
      ,Rec_Bom_d.Beg_Change_Type
      ,Rec_Bom_d.End_Change_Type --
       );
  EXCEPTION
    WHEN OTHERS THEN
      v_Message := '上階料號:' || Rec_Bom_d.Bg_Prt_No --
                   || ',子階料號:' || Rec_Bom_d.Prt_No --
                   || ',新增用料清表明細資料發生不明錯誤, 請洽系統管理員';
      Raise_Application_Error(-20000, v_Message);
  END;
END Bnd_Bom_Data;
/
