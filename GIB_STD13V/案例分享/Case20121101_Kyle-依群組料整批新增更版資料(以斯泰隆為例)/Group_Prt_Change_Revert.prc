CREATE OR REPLACE PROCEDURE Group_Prt_Change_Revert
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
     WHERE EXISTS (SELECT 1
              FROM Bnd_Prtmst p
             WHERE p.Prt_No = d.Prt_No
               AND p.Bg_Group_Prt = p_Bg_Group_Prt)
       AND d.Change_Notice = v_Change_Notice
       AND d.Change_Type <> v_Close_Change_Type;
  --
BEGIN
  FOR T1 IN Cur_Bom_d LOOP
  
    UPDATE Bnd_Bom_d d --
       SET d.Change_Type   = v_Close_Change_Type --
          ,d.Change_Notice = NULL
     WHERE d.History_Id = T1.History_Id
       AND d.Change_Type = v_Old_Change_Type;
  
    DELETE Bnd_Bom_d d
     WHERE d.History_Id = T1.History_Id
       AND d.Change_Type = v_New_Change_Type;
    COMMIT;
  END LOOP;
END;
/
