CREATE OR REPLACE PROCEDURE Gib_Purge_Data --
(p_Date IN DATE --資料清除基準日
 ) IS
  v_Date          DATE := Nvl(p_Date
                             ,SYSDATE); --當為空值時, 預設為系統日期
  v_Bonded_Years  NUMBER := 5; --保留五年以內保稅資料
  v_Itfc_Years    NUMBER := 1; --保留一年以內介面資料
  v_Table_Name    VARCHAR2(100);
  v_Rebuild_Index VARCHAR2(1) := 'N'; --因為效能關係, 所以先停用
  --取得index更新的script
  CURSOR Cur_Index IS
    SELECT 'ALTER INDEX ' || t.Index_Name || ' REBUILD' Alter_Sql
      FROM User_Indexes t
     WHERE t.Table_Owner = USER
       AND t.Table_Name = v_Table_Name;

BEGIN
  --交易介面檔
  DELETE Bnd_Trans_Txn t WHERE t.Tran_Date < (v_Date - 365 * v_Itfc_Years);
  COMMIT;
  v_Table_Name := 'BND_TRANS_TXN';
  IF v_Rebuild_Index = 'Y' THEN
    FOR T1 IN Cur_Index LOOP
      EXECUTE IMMEDIATE T1.Alter_Sql;
    END LOOP;
  END IF;
  --交易檔
  DELETE Bnd_Trans t WHERE t.Tran_Date < (v_Date - 365 * v_Bonded_Years);
  COMMIT;
  v_Table_Name := 'BND_TRANS';
  IF v_Rebuild_Index = 'Y' THEN
    FOR T1 IN Cur_Index LOOP
      EXECUTE IMMEDIATE T1.Alter_Sql;
    END LOOP;
  END IF;
  --月結檔
  DELETE Bnd_Prtmst_Flow Bpf
   WHERE NOT EXISTS
   (SELECT 1
            FROM Bnd_Period Bp
           WHERE Bpf.Period_Id = Bp.Id
             AND EXISTS
           (SELECT 1
                    FROM Bnd_Phy Bp2
                   WHERE Bp2.Beg_Date > (v_Date - 365 * v_Bonded_Years)
                     AND Bp2.Year = Bp.Year));
  --月帳(庫存)開帳檔
  DELETE Bnd_Prtmst_Beg Beg
   WHERE NOT EXISTS
   (SELECT 1
            FROM Bnd_Period Bp
           WHERE Beg.Period_Id = Bp.Id
             AND EXISTS
           (SELECT 1
                    FROM Bnd_Phy Bp2
                   WHERE Bp2.Beg_Date > (v_Date - 365 * v_Bonded_Years)
                     AND Bp2.Year = Bp.Year));
  --委外交易檔
  DELETE Bnd_Wo_Tran Bwt
   WHERE Bwt.Tran_Date < (v_Date - 365 * v_Bonded_Years);
  COMMIT;
  v_Table_Name := 'BND_WO_TRAN';
  IF v_Rebuild_Index = 'Y' THEN
    FOR T1 IN Cur_Index LOOP
      EXECUTE IMMEDIATE T1.Alter_Sql;
    END LOOP;
  END IF;
  --盤存折合檔
  DELETE Bnd_Stock_Fgc Bsf
   WHERE NOT EXISTS (SELECT Bp.No
            FROM Bnd_Phy Bp
           WHERE Bp.Beg_Date >= (v_Date - 365 * v_Bonded_Years)
             AND Bp.No = Bsf.Phy_No);
  COMMIT;
  v_Table_Name := 'BND_STOCK_FGC';
  IF v_Rebuild_Index = 'Y' THEN
    FOR T1 IN Cur_Index LOOP
      EXECUTE IMMEDIATE T1.Alter_Sql;
    END LOOP;
  END IF;
  --盤存明細檔
  DELETE Bnd_Stock Bs
   WHERE NOT EXISTS (SELECT Bp.No
            FROM Bnd_Phy Bp
           WHERE Bp.Beg_Date >= (v_Date - 365 * v_Bonded_Years)
             AND Bp.No = Bs.Phy_No);
  COMMIT;
  v_Table_Name := 'BND_STOCK';
  IF v_Rebuild_Index = 'Y' THEN
    FOR T1 IN Cur_Index LOOP
      EXECUTE IMMEDIATE T1.Alter_Sql;
    END LOOP;
  END IF;
  COMMIT;
  --交易折合明細檔
  DELETE Bnd_Fgc_d Bfd
   WHERE EXISTS (SELECT *
            FROM Bnd_Fgc_m Bfm
           WHERE NOT EXISTS (SELECT Bp.No
                    FROM Bnd_Phy Bp
                   WHERE Bfm.Phy_No = Bp.No
                     AND Bp.Beg_Date >=
                         (v_Date - 365 * v_Bonded_Years))
             AND Bfd.Bfgm_Id = Bfm.Id);
  COMMIT;
  --交易折合主檔
  DELETE Bnd_Fgc_m Bfm
   WHERE NOT EXISTS
   (SELECT Bp.No
            FROM Bnd_Phy Bp
           WHERE Bp.No = Bfm.Phy_No
             AND Bp.Beg_Date >= (v_Date - 365 * v_Bonded_Years));
  COMMIT;
  --年度結算開帳檔
  DELETE Bnd_Group_Beg Bgb
   WHERE Bgb.Year <
         (To_Number(To_Char(v_Date
                           ,'yyyy')) - 1911 - v_Bonded_Years);
  COMMIT;
  --報表記錄檔
  DELETE Seq_Id Si WHERE Si.Maint_Date < (v_Date - 365 * v_Itfc_Years);
  --報表參數記錄檔
  DELETE Seq_Param Sp WHERE Sp.Maint_Date < (v_Date - 365 * v_Itfc_Years);

  COMMIT;
END Gib_Purge_Data;
/
