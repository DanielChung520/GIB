CREATE OR REPLACE PROCEDURE Group_Prt_Change
(p_Bg_Group_Prt Bnd_Prtmst.Bg_Group_Prt%TYPE
,p_User_Id      Sc_Users.Userid%TYPE
 ) AS
  Rec_Bom_d           Bnd_Bom_d%ROWTYPE;
  v_User_Id           Sc_Users.Userid%TYPE := Nvl(p_User_Id
                                                 ,USER);
  v_Sysdate           DATE := SYSDATE;
  v_Change_Notice     Bnd_Bom_d.Change_Notice%TYPE := 'GROUP_PRT_CHANGE';
  v_Old_Change_Type   Bnd_Bom_d.Change_Type%TYPE := 'OLD_DIF_UPDATE_TIME';
  v_New_Change_Type   Bnd_Bom_d.Change_Type%TYPE := 'DIF_UPDATE_TIME';
  v_Close_Change_Type Bnd_Bom_d.Change_Type%TYPE := 'CLOSE';

  CURSOR Cur_Bom_d IS
    SELECT *
      FROM Bnd_Bom_d d
     WHERE d.App_Id IS NOT NULL
       AND d.Beg_Date IS NOT NULL
       AND d.End_Date IS NULL
       AND d.Change_Type = v_Close_Change_Type
       AND EXISTS (SELECT 1
              FROM Bnd_Prtmst p
             WHERE p.Prt_No = d.Prt_No
               AND p.Bg_Group_Prt = p_Bg_Group_Prt);
BEGIN
  FOR T1 IN Cur_Bom_d LOOP
    SELECT Bnd_Bom_d_Seq.Nextval INTO Rec_Bom_d.History_Id FROM Dual;
  
    Rec_Bom_d.Create_User      := v_User_Id;
    Rec_Bom_d.Create_Date      := v_Sysdate;
    Rec_Bom_d.Maint_User       := v_User_Id;
    Rec_Bom_d.Maint_Date       := v_Sysdate;
    Rec_Bom_d.Change_Type      := v_New_Change_Type;
    Rec_Bom_d.Last_Update_Date := v_Sysdate;
    Rec_Bom_d.Change_Notice    := v_Change_Notice;
  
    Rec_Bom_d.Beg_Date := NULL;
    Rec_Bom_d.End_Date := NULL;
    Rec_Bom_d.App_Id   := NULL;
  
    Rec_Bom_d.Bg_Prt_No        := T1.Bg_Prt_No;
    Rec_Bom_d.Line             := T1.Line;
    Rec_Bom_d.Prt_No           := T1.Prt_No;
    Rec_Bom_d.Order_Line       := T1.Order_Line;
    Rec_Bom_d.Seq              := T1.Seq;
    Rec_Bom_d.Qty_Per          := T1.Qty_Per;
    Rec_Bom_d.Qty_Loss         := T1.Qty_Loss;
    Rec_Bom_d.Bnd_Ctrl         := T1.Bnd_Ctrl;
    Rec_Bom_d.Out_Flag         := T1.Out_Flag;
    Rec_Bom_d.Flag1            := T1.Flag1;
    Rec_Bom_d.Flag2            := T1.Flag2;
    Rec_Bom_d.Flag3            := T1.Flag3;
    Rec_Bom_d.Flag4            := T1.Flag4;
    Rec_Bom_d.Flag5            := T1.Flag5;
    Rec_Bom_d.Note1            := T1.Note1;
    Rec_Bom_d.Note2            := T1.Note2;
    Rec_Bom_d.Note3            := T1.Note3;
    Rec_Bom_d.Note4            := T1.Note4;
    Rec_Bom_d.Note5            := T1.Note5;
    Rec_Bom_d.User_Flag        := T1.User_Flag;
    Rec_Bom_d.User_Keyin       := T1.User_Keyin;
    Rec_Bom_d.Effectivity_Date := T1.Effectivity_Date;
    Rec_Bom_d.Disable_Date     := T1.Disable_Date;
  
    Rec_Bom_d.Eco                   := T1.Eco;
    Rec_Bom_d.Sub_Yes_No            := T1.Sub_Yes_No;
    Rec_Bom_d.Com_Seq_Id            := T1.Com_Seq_Id;
    Rec_Bom_d.Old_Com_Seq_Id        := T1.Old_Com_Seq_Id;
    Rec_Bom_d.Bill_Sequence_Id      := T1.Bill_Sequence_Id;
    Rec_Bom_d.Component_Sequence_Id := T1.Component_Sequence_Id;
    Rec_Bom_d.Oracle_Change_Type    := T1.Oracle_Change_Type;
    Rec_Bom_d.Remark                := T1.Remark;
  
    UPDATE Bnd_Bom_d d --
       SET d.Change_Type   = v_Old_Change_Type --
          ,d.Change_Notice = v_Change_Notice
     WHERE d.History_Id = T1.History_Id;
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
       --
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
       --
       );
    COMMIT;
  END LOOP;
END;
/
