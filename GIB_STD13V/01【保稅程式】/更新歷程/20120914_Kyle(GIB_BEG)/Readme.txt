[Bug FiX]無法依點選BLOCK匯出EXCEL檔問題
[trigger]TOOLS.EXCEL
DECLARE
  v_File  VARCHAR2(500);
  v_Block VARCHAR2(500) := :System.Current_Block; --Add By         
BEGIN
  v_File := Get_File_Name(''
                         ,''
                         ,'Html File(*.html)|*.html| Excel File(*.xls)|*.xls|'
                         ,'請選擇儲存檔案及類型!!'
                         ,2
                         ,TRUE);
  IF v_File IS NOT NULL THEN
    F60write.Exp_Excel( --:Parameter.Block$ --Remark By      
                       v_Block --Add By     
                      ,v_File);
  END IF;
END;
