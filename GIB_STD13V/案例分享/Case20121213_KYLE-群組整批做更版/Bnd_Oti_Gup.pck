CREATE OR REPLACE PACKAGE Bnd_Oti_Gup IS

  -- Author  : Kyle
  -- Created : 2012/12/13 下午 04:30:49
  -- Purpose : FOR GIB_GUP FUNCTION

  -- Public type declarations

  -- Public function and procedure declarations

  PROCEDURE Up_Change_Bom_By_Group --群組料件整批做BOM更版資料
  (p_Group_Prt VARCHAR --
  ,p_Userid    VARCHAR --
   );
  PROCEDURE Revert_Change_Bom_By_Group --回轉群組料件整批做BOM更版資料
  (p_Group_Prt VARCHAR --
  ,p_Userid    VARCHAR --
   );
END Bnd_Oti_Gup;
/
CREATE OR REPLACE PACKAGE BODY Bnd_Oti_Gup IS

  -- Private type declarations
  v_Message             VARCHAR2(4000);
  v_Close               Bnd_Bom_d.Change_Type%TYPE := 'CLOSE';
  v_Old_Dif_Update_Time Bnd_Bom_d.Change_Type%TYPE := 'OLD_DIF_UPDATE_TIME';
  v_Dif_Update_Time     Bnd_Bom_d.Change_Type%TYPE := 'DIF_UPDATE_TIME';
  v_Note_Up             Bnd_Bom_d.Note1%TYPE := 'UP BY GP : ';
  v_Note_Revert         Bnd_Bom_d.Note1%TYPE := 'REVERT BY GP : ';

  PROCEDURE Up_Change_Bom_By_Group --
  (p_Group_Prt VARCHAR --
  ,p_Userid    VARCHAR --
   ) IS
  
    CURSOR Cur_Group_Prt IS --找出全部屬於該群組料的有效BOM明細資料
      SELECT d.*
        FROM Bnd_Prtmst p, Bnd_Bom_d d, Bnd_Prtmst P2 --Add BY KYLE 2012.12.17 --保稅成品才做申請
       WHERE d.Prt_No = p.Prt_No
         AND d.Bg_Prt_No = P2.Prt_No --Add BY KYLE 2012.12.17 --保稅成品才做申請
         AND d.App_Id IS NOT NULL -- 已申請
         AND d.Beg_Date IS NOT NULL --有生效日
         AND d.End_Date IS NULL --尚未失效
         AND p.Bg_Group_Prt = p_Group_Prt
         AND P2.Bnd_Ctrl = 'Y' --Add BY KYLE 2012.12.17 --保稅成品才做申請
      ;
    v_Userid  Sc_Users.Userid%TYPE := p_Userid;
    v_Sysdate DATE := SYSDATE;
    v_Note1   Bnd_Bom_d.Note1%TYPE := v_Note_Up || p_Group_Prt;
  BEGIN
    FOR T1 IN Cur_Group_Prt LOOP
      DECLARE
        Rec_Bom_d Bnd_Bom_d%ROWTYPE;
        v_Line    NUMBER;
      BEGIN
        --取得當階BOM的下一個流水號
        BEGIN
          SELECT Nvl(MAX(Line), 0) + 1
            INTO v_Line
            FROM Bnd_Bom_d d
           WHERE d.Bg_Prt_No = T1.Bg_Prt_No;
        EXCEPTION
          WHEN OTHERS THEN
            v_Message := '上階料號:' || T1.Bg_Prt_No --
                         || ',查詢明細資料發生不明錯誤, 請洽系統管理員';
            Raise_Application_Error(-20000, v_Message);
        END;
        --取得要更版的BOM 明細資料
        BEGIN
          Rec_Bom_d.Bg_Prt_No             := T1.Bg_Prt_No;
          Rec_Bom_d.Line                  := v_Line;
          Rec_Bom_d.Prt_No                := T1.Prt_No;
          Rec_Bom_d.Order_Line            := T1.Order_Line;
          Rec_Bom_d.Seq                   := T1.Seq;
          Rec_Bom_d.Qty_Per               := T1.Qty_Per;
          Rec_Bom_d.Qty_Loss              := T1.Qty_Loss;
          Rec_Bom_d.Beg_Date              := NULL; --未申請
          Rec_Bom_d.End_Date              := NULL; --未申請
          Rec_Bom_d.Bnd_Ctrl              := T1.Bnd_Ctrl;
          Rec_Bom_d.Out_Flag              := T1.Out_Flag;
          Rec_Bom_d.Flag1                 := T1.Flag1;
          Rec_Bom_d.Flag2                 := T1.Flag2;
          Rec_Bom_d.Flag3                 := T1.Flag3;
          Rec_Bom_d.Flag4                 := T1.Flag4;
          Rec_Bom_d.Flag5                 := T1.Flag5;
          Rec_Bom_d.Note1                 := v_Note1; --註記整批上傳群組料
          Rec_Bom_d.Note2                 := T1.Note2;
          Rec_Bom_d.Note3                 := T1.Note3;
          Rec_Bom_d.Note4                 := T1.Note4;
          Rec_Bom_d.Note5                 := T1.Note5;
          Rec_Bom_d.Create_User           := v_Userid;
          Rec_Bom_d.Create_Date           := v_Sysdate;
          Rec_Bom_d.Maint_User            := v_Userid;
          Rec_Bom_d.Maint_Date            := v_Sysdate;
          Rec_Bom_d.App_Id                := NULL; --未申請
          Rec_Bom_d.Last_Update_Date      := T1.Last_Update_Date;
          Rec_Bom_d.Change_Type           := v_Dif_Update_Time; --
          Rec_Bom_d.User_Flag             := T1.User_Flag;
          Rec_Bom_d.History_Id            := T1.History_Id;
          Rec_Bom_d.User_Keyin            := T1.User_Keyin;
          Rec_Bom_d.Effectivity_Date      := T1.Effectivity_Date;
          Rec_Bom_d.Disable_Date          := T1.Disable_Date;
          Rec_Bom_d.Change_Notice         := T1.Change_Notice;
          Rec_Bom_d.Eco                   := T1.Eco;
          Rec_Bom_d.Sub_Yes_No            := T1.Sub_Yes_No;
          Rec_Bom_d.Com_Seq_Id            := T1.Com_Seq_Id;
          Rec_Bom_d.Old_Com_Seq_Id        := T1.Old_Com_Seq_Id;
          Rec_Bom_d.Bill_Sequence_Id      := T1.Bill_Sequence_Id;
          Rec_Bom_d.Component_Sequence_Id := T1.Component_Sequence_Id;
          Rec_Bom_d.Oracle_Change_Type    := T1.Oracle_Change_Type;
          Rec_Bom_d.Remark                := T1.Remark;
          Rec_Bom_d.End_App_Id            := NULL; --
          Rec_Bom_d.Beg_Change_Type       := v_Dif_Update_Time; --
          Rec_Bom_d.End_Change_Type       := NULL; --
        END;
        BEGIN
          UPDATE Bnd_Bom_d d
             SET d.Change_Type = v_Old_Dif_Update_Time
                ,d.Maint_User  = v_Userid
                ,d.Maint_Date  = v_Sysdate
           WHERE d.Bg_Prt_No = T1.Bg_Prt_No
             AND d.Line = T1.Line
             AND d.App_Id IS NOT NULL
             AND d.Beg_Date IS NOT NULL
             AND d.End_Date IS NULL;
        EXCEPTION
          WHEN OTHERS THEN
            v_Message := '上階料號:' || Rec_Bom_d.Bg_Prt_No --
                         || ',子階料號:' || Rec_Bom_d.Prt_No --
                         || ',新增用料清表明細資料發生不明錯誤, 請洽系統管理員';
            Raise_Application_Error(-20000, v_Message);
        END;
        Bnd_Bom_Data.Insert_Bom_d(Rec_Bom_d);
      END;
    END LOOP;
    COMMIT;
  END;
  --
  PROCEDURE Revert_Change_Bom_By_Group --
  (p_Group_Prt VARCHAR --
  ,p_Userid    VARCHAR --
   ) IS
    v_Userid       Sc_Users.Userid%TYPE := p_Userid;
    v_Sysdate      DATE := SYSDATE;
    v_Up_Note1     Bnd_Bom_d.Note1%TYPE := v_Note_Up || p_Group_Prt;
    v_Revert_Note1 Bnd_Bom_d.Note1%TYPE := v_Note_Revert || p_Group_Prt;
    CURSOR Cur_Group_Prt IS
      SELECT d.*
        FROM Bnd_Prtmst p, Bnd_Bom_d d
       WHERE d.Prt_No = p.Prt_No
         AND d.App_Id IS NULL -- 已申請
         AND d.Beg_Date IS NULL --有生效日
         AND d.End_Date IS NULL --尚未失效
         AND p.Bg_Group_Prt = p_Group_Prt
         AND d.Note1 = v_Up_Note1 --
      ;
  
  BEGIN
    FOR T1 IN Cur_Group_Prt LOOP
      BEGIN
        DELETE Bnd_Bom_d d
         WHERE d.Bg_Prt_No = T1.Bg_Prt_No
           AND d.Line = T1.Line
           AND d.App_Id IS NULL
           AND d.Note1 = v_Up_Note1;
      EXCEPTION
        WHEN OTHERS THEN
          v_Message := '上階料號:' || T1.Bg_Prt_No --
                       || ',子階料號:' || T1.Prt_No --
                       || ',刪除用料清表明細資料發生不明錯誤, 請洽系統管理員';
          Raise_Application_Error(-20000, v_Message);
      END;
      BEGIN
        UPDATE Bnd_Bom_d d
           SET d.Change_Type = v_Close
              ,d.Maint_User  = v_Userid
              ,d.Maint_Date  = v_Sysdate
              ,d.Note1       = v_Revert_Note1
         WHERE d.Bg_Prt_No = T1.Bg_Prt_No
           AND d.Prt_No = T1.Prt_No
           AND d.App_Id IS NOT NULL
           AND d.Beg_Date IS NOT NULL
           AND d.End_Date IS NULL
           AND d.Note1 = v_Up_Note1;
      EXCEPTION
        WHEN OTHERS THEN
          v_Message := '上階料號:' || T1.Bg_Prt_No --
                       || ',子階料號:' || T1.Prt_No --
                       || ',更新用料清表明細資料發生不明錯誤, 請洽系統管理員';
          Raise_Application_Error(-20000, v_Message);
      END;
    END LOOP;
    COMMIT;
  END;

END Bnd_Oti_Gup;
/
