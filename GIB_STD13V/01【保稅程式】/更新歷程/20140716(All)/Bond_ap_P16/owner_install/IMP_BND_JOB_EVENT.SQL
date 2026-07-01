INSERT INTO BND_JOB_EVENT ( JOB_EVENT_ID, JOB_EVENT_CODE, JOB_EVENT_DESC, JOB_JOB_ID,
JOB_EVENT_TEXT, JOB_EVENT_LOG, JOB_EVENT_LOG_YES, JOB_REMARK ) VALUES ( 
1, 'GIB_MESSAGE', '自動更新系統提示訊息資料工作排程(系統一般資料提示)', 1, 'JOB_PROCEDRE.GIB_MESSAGE;'
, NULL, 'N', NULL); 
INSERT INTO BND_JOB_EVENT ( JOB_EVENT_ID, JOB_EVENT_CODE, JOB_EVENT_DESC, JOB_JOB_ID,
JOB_EVENT_TEXT, JOB_EVENT_LOG, JOB_EVENT_LOG_YES, JOB_REMARK ) VALUES ( 
2, 'IMP_INV', '介面存出倉資料自動匯入保稅系統(交易擷取匯入作業)', NULL, 'JOB_PROCEDRE.IMP_INV;'
, 'INSERT INTO BND_JOB_LOG (JOB_EVENT_ID,JO_LOG_TEXT01,JO_LOG_TEXT02,JO_LOG_TEXT03,JO_LOG_TEXT04,
JO_LOG_TEXT05,JO_LOG_TEXT06,JO_LOG_TEXT07,
JO_LOG_TEXT08,JO_LOG_TEXT09,JO_LOG_TEXT10,JO_LOG_TEXT11,JO_LOG_TEXT12,JO_LOG_TEXT13,JO_LOG_TEXT14,
JO_LOG_TEXT15,JO_LOG_TEXT16,JO_LOG_TEXT17,JO_LOG_TEXT18,JO_LOG_TEXT19,JO_LOG_TEXT20)
 SELECT C.JOB_EVENT_ID,''前端交易序碼''
        ,''單據號碼''    ,''交易代碼''
        ,''料號''        ,''交易日期''
        ,''交易數量''    ,''交易型態說明''
        ,''原因代碼''    ,''來源資料名稱''
        ,''來源資料序號'',''倉庫代碼''
        ,''原倉庫是否為保稅倉庫''      ,''保稅帳冊管理倉庫說明''
        ,''交易倉庫''      ,''交易倉庫是否為保稅倉庫''
        ,''交易倉庫說明'' ,''幣別''
        ,''匯率''      ,''過保稅帳否''
        ,''狀態'' FROM DUAL ,(SELECT JOB_EVENT_ID,JOB_JOB_ID,LAST_DATE,NEXT_DATE
                                                    FROM BND_JOB_EVENT_VIEW
                                                      WHERE JOB_JOB_ID IN (SELECT JOB FROM DBA_JOBS_RUNNING)
                                                        AND JOB_EVENT_ID = 2) C
UNION ALL
 select     C.JOB_EVENT_ID,TO_CHAR(TXN_ID) TXN_ID
            ,NO                 ,TXN_CODE
            ,ITEM_NO            ,TO_CHAR(TXN_DATE,''YYYYMMDD HH24:MI:SS'') TXN_DATE
            ,TO_CHAR(TXN_QTY) TXN_QTY            ,TXN_TYPE_DESC
            ,TO_CHAR(REASON_CODE)        ,SOURCE_NAME
            ,TO_CHAR(SOURCE_ID) SOURCE_ID          ,WAREHOUSE
            ,WAREHOUSE_GIB      ,WAREHOUSE_DESC
            ,WAREHOUSE_TXN      ,WAREHOUSE_TXN_GIB
            ,WAREHOUSE_TXN_DESC ,CURRENCY_CODE
            ,TO_CHAR(EXCHANGE_RATE) EXCHANGE_RATE      ,PASS_GIB
            ,STAUTS
        from GIB_TRANSACTION_V@ORA a,BND_PRTMST B,(SELECT JOB_EVENT_ID,JOB_JOB_ID,LAST_DATE,NEXT_DATE
                                                    FROM BND_JOB_EVENT_VIEW
                                                      WHERE JOB_JOB_ID IN (SELECT JOB FROM DBA_JOBS_RUNNING)
                                                        AND JOB_EVENT_ID = 2) C
       where trunc(TXN_DATE) between trunc(C.LAST_DATE)
	                             and trunc(C.NEXT_DATE)
	     and a.item_no = b.prt_no
	     and (b.bnd_ctrl = ''Y'' or b.bg_group_prt is not null)
	     and PASS_GIB=''N''
	     AND RTRIM(LTRIM(WAREHOUSE)) <> ''FB'''
, 'Y', NULL); 
INSERT INTO BND_JOB_EVENT ( JOB_EVENT_ID, JOB_EVENT_CODE, JOB_EVENT_DESC, JOB_JOB_ID,
JOB_EVENT_TEXT, JOB_EVENT_LOG, JOB_EVENT_LOG_YES, JOB_REMARK ) VALUES ( 
3, 'IMP_RCV', '介面收退貨資料自動匯入保稅系統(交易擷取匯入作業)', NULL, 'JOB_PROCEDRE.IMP_RCV;'
, 'INSERT INTO BND_JOB_LOG (JOB_EVENT_ID,JO_LOG_TEXT01,JO_LOG_TEXT02,JO_LOG_TEXT03,JO_LOG_TEXT04,
JO_LOG_TEXT05,JO_LOG_TEXT06,JO_LOG_TEXT07,
JO_LOG_TEXT08,JO_LOG_TEXT09,JO_LOG_TEXT10,JO_LOG_TEXT11,JO_LOG_TEXT12,JO_LOG_TEXT13,JO_LOG_TEXT14,
JO_LOG_TEXT15,JO_LOG_TEXT16,JO_LOG_TEXT17,JO_LOG_TEXT18,JO_LOG_TEXT19,JO_LOG_TEXT20)
 SELECT C.JOB_EVENT_ID,''前端交易序碼''
        ,''單據號碼''    ,''交易代碼''
        ,''料號''        ,''交易日期''
        ,''交易數量''    ,''交易型態說明''
        ,''原因代碼''    ,''來源資料名稱''
        ,''來源資料序號'',''倉庫代碼''
        ,''原倉庫是否為保稅倉庫''      ,''保稅帳冊管理倉庫說明''
        ,''交易倉庫''      ,''交易倉庫是否為保稅倉庫''
        ,''交易倉庫說明'' ,''幣別''
        ,''匯率''      ,''過保稅帳否''
        ,''狀態'' FROM DUAL ,(SELECT JOB_EVENT_ID,JOB_JOB_ID,LAST_DATE,NEXT_DATE
                                                    FROM BND_JOB_EVENT_VIEW
                                                      WHERE JOB_JOB_ID IN (SELECT JOB FROM DBA_JOBS_RUNNING)
                                                        AND JOB_EVENT_ID = 3) C
UNION ALL
      select C.JOB_EVENT_ID
            ,TO_CHAR(TXN_ID)
            ,RCV_NO         ,TO_CHAR(RCV_LINE)
            ,TXN_CODE       ,a.PRT_NO
            ,TO_CHAR(UNIT_PRICE)     ,TO_CHAR(TXN_DATE,''YYYYMMDD HH24:MI:SS'')
            ,TO_CHAR(TXN_QTY)        ,DEPT_CODE
            ,GIB_TYPE       ,VENDOR_NAME
            ,CURRENCY_CODE  ,TO_CHAR(EXCH_RATE)
            ,TO_CHAR(a.NT_PRICE)       ,TO_CHAR(NT_AMOUNT)
            ,PASS_GIB       ,PASS_FLAG
            ,STAUTS         ,RECORD_TYPE,NULL
        from GIB_RCV_TXN_V@ORA a,bnd_prtmst b,(SELECT JOB_EVENT_ID,JOB_JOB_ID,LAST_DATE,NEXT_DATE
                                                    FROM BND_JOB_EVENT_VIEW
                                                      WHERE JOB_JOB_ID IN (SELECT JOB FROM DBA_JOBS_RUNNING)
                                                        AND JOB_EVENT_ID = 3) C
       where trunc(TXN_DATE) between trunc(C.LAST_DATE)
	                             and trunc(C.NEXT_DATE)
	     and a.prt_no = b.prt_no
	     and (b.bnd_ctrl = ''Y'' or b.bg_group_prt is not null)
	     and PASS_GIB=''N'''
, 'Y', NULL); 
INSERT INTO BND_JOB_EVENT ( JOB_EVENT_ID, JOB_EVENT_CODE, JOB_EVENT_DESC, JOB_JOB_ID,
JOB_EVENT_TEXT, JOB_EVENT_LOG, JOB_EVENT_LOG_YES, JOB_REMARK ) VALUES ( 
4, 'IMP_SHP', '介面出貨資料自動匯入保稅系統(交易擷取匯入作業)', NULL, 'JOB_PROCEDRE.IMP_SHP;'
, 'INSERT INTO BND_JOB_LOG (JOB_EVENT_ID,JO_LOG_TEXT01,JO_LOG_TEXT02,JO_LOG_TEXT03,JO_LOG_TEXT04,
JO_LOG_TEXT05,JO_LOG_TEXT06,JO_LOG_TEXT07,
JO_LOG_TEXT08,JO_LOG_TEXT09,JO_LOG_TEXT10,JO_LOG_TEXT11,JO_LOG_TEXT12,JO_LOG_TEXT13,JO_LOG_TEXT14,
JO_LOG_TEXT15,JO_LOG_TEXT16,JO_LOG_TEXT17,JO_LOG_TEXT18,JO_LOG_TEXT19,JO_LOG_TEXT20)
 SELECT C.JOB_EVENT_ID,''前端交易序碼''
        ,''單據號碼''    ,''交易代碼''
        ,''料號''        ,''交易日期''
        ,''交易數量''    ,''交易型態說明''
        ,''原因代碼''    ,''來源資料名稱''
        ,''來源資料序號'',''倉庫代碼''
        ,''原倉庫是否為保稅倉庫''      ,''保稅帳冊管理倉庫說明''
        ,''交易倉庫''      ,''交易倉庫是否為保稅倉庫''
        ,''交易倉庫說明'' ,''幣別''
        ,''匯率''      ,''過保稅帳否''
        ,''狀態'' FROM DUAL ,(SELECT JOB_EVENT_ID,JOB_JOB_ID,LAST_DATE,NEXT_DATE
                                                    FROM BND_JOB_EVENT_VIEW
                                                      WHERE JOB_JOB_ID IN (SELECT JOB FROM DBA_JOBS_RUNNING)
                                                        AND JOB_EVENT_ID = 4) C
UNION ALL
select C.JOB_EVENT_ID,
       TO_CHAR(ORG_ID)  ,
       TO_CHAR(ID)                  ,
       PACKING_NO           ,
       SO_NO                 ,
       TO_CHAR(PACKING_LINE)           ,
       TR_TYPE                ,
       TR_CODE                ,
       ORDER_ITEM             ,
       TO_CHAR(UNIT_PRICE)             ,
       CURR_VAL               ,
       SUB_LOT                ,
       TO_CHAR(SHIPMENT_DATE,''YYYYMMDD HH24:MI:SS'')          ,
       SEQ                    ,
       TO_CHAR(SHIP_QTY)              ,
       B.BND_CTRL BND_FLAG    ,
       TO_CHAR(CUST_NO)             ,
       TO_CHAR(SHIPTO_CUSTOMER_ID),
       LINE_SHIP_TO       ,
       LOCATION            ,
       TO_CHAR(CONVERSION_RATE)
       from GIB_SHIPMENT1_V@ORA a,bnd_prtmst b,(SELECT JOB_EVENT_ID,JOB_JOB_ID,LAST_DATE,NEXT_DATE
                                                    FROM BND_JOB_EVENT_VIEW
                                                      WHERE JOB_JOB_ID IN (SELECT JOB FROM DBA_JOBS_RUNNING)
                                                        AND JOB_EVENT_ID = 4) C
       where trunc(SHIPMENT_DATE) between trunc(C.LAST_DATE)
	                             and trunc(C.NEXT_DATE)
	     and a.order_item = b.prt_no
	     and (b.bnd_ctrl = ''Y'' or b.bg_group_prt is not null)
	     and PASS_GIB=''N'''
, 'Y', NULL); 
INSERT INTO BND_JOB_EVENT ( JOB_EVENT_ID, JOB_EVENT_CODE, JOB_EVENT_DESC, JOB_JOB_ID,
JOB_EVENT_TEXT, JOB_EVENT_LOG, JOB_EVENT_LOG_YES, JOB_REMARK ) VALUES ( 
5, 'IMP_CUS', '保稅系統有交易資料沒有客戶資料,匯入客戶資料入保稅系統(客戶/廠商資本資料維護作業)'
, NULL, 'JOB_PROCEDRE.IMP_CUS;', 'INSERT INTO BND_JOB_LOG (JOB_EVENT_ID,JO_LOG_TEXT01,JO_LOG_TEXT02,JO_LOG_TEXT03,JO_LOG_TEXT04,
JO_LOG_TEXT05,JO_LOG_TEXT06,JO_LOG_TEXT07,
JO_LOG_TEXT08)
 SELECT C.JOB_EVENT_ID,''客戶代碼''
,''客戶名稱'',''客戶簡稱''
,''客戶ID'',''出貨客戶代碼''
,''出貨地點代碼'',''出貨地點客戶代碼'',
        ''地點說明''
        FROM DUAL ,(SELECT JOB_EVENT_ID,JOB_JOB_ID,LAST_DATE,NEXT_DATE
                                                    FROM BND_JOB_EVENT_VIEW
                                                      WHERE JOB_JOB_ID IN (SELECT JOB FROM DBA_JOBS_RUNNING)
                                                        AND JOB_EVENT_ID = 5) C
UNION ALL
(select D.JOB_EVENT_ID,
             TO_CHAR(cust_code),
             cust_name,
             short_name,
             TO_CHAR(cust_id),
             TO_CHAR(ship_to_id),
             TO_CHAR(ship_code),
             TO_CHAR(ship_to_use_id),
             ship_to_name
        from Gib_customer_v@ORA C,(SELECT JOB_EVENT_ID,JOB_JOB_ID,LAST_DATE,NEXT_DATE
                                                    FROM BND_JOB_EVENT_VIEW
                                                      WHERE JOB_JOB_ID IN (SELECT JOB FROM DBA_JOBS_RUNNING)
                                                        AND JOB_EVENT_ID = 5) D
       where not exists(
             select ''a'' from bnd_custs where code=to_char(ship_to_use_id))
         and ship_to_use_id is not null
         AND EXISTS (SELECT ''X'' FROM BND_SHIP_TXN
                       WHERE CUST_NO = C.CUST_CODE
                         AND LINE_SHIP_TO = TO_CHAR(C.SHIP_TO_USE_ID))
      UNION
      select D.JOB_EVENT_ID,
             TO_CHAR(cust_code),cust_name,short_name,TO_CHAR(cust_id),TO_CHAR(ship_to_id),TO_CHAR(ship_code),
             TO_CHAR(ship_to_use_id),ship_to_name
        from Gib_customer_v@ORA B,(SELECT JOB_EVENT_ID,JOB_JOB_ID,LAST_DATE,NEXT_DATE
                                                    FROM BND_JOB_EVENT_VIEW
                                                      WHERE JOB_JOB_ID IN (SELECT JOB FROM DBA_JOBS_RUNNING)
                                                        AND JOB_EVENT_ID = 5) D
       WHERE NOT EXISTS (SELECT ''X'' FROM BND_CUSTS_M
                           WHERE CUST_CODE = B.CUST_CODE)
         AND EXISTS (SELECT ''X'' FROM BND_SHIP_TXN
                        WHERE CUST_NO = B.CUST_CODE))'
, 'Y', NULL); 
INSERT INTO BND_JOB_EVENT ( JOB_EVENT_ID, JOB_EVENT_CODE, JOB_EVENT_DESC, JOB_JOB_ID,
JOB_EVENT_TEXT, JOB_EVENT_LOG, JOB_EVENT_LOG_YES, JOB_REMARK ) VALUES ( 
7, 'GIB_PRT', '自動匯入介面為保稅料號的料號基本資料(料號基本資料維護)', NULL, 'JOB_PROCEDRE.GIB_PRT;'
, 'INSERT INTO BND_JOB_LOG (JOB_EVENT_ID,JO_LOG_TEXT01,JO_LOG_TEXT02,JO_LOG_TEXT03,JO_LOG_TEXT04,
JO_LOG_TEXT05,JO_LOG_TEXT06,JO_LOG_TEXT07,
JO_LOG_TEXT08)
 SELECT C.JOB_EVENT_ID,''料號''
,''保稅旗標'',''帳冊分類''
,''中文說明'',''名稱/規格''
,''單位'',''BOM除帳型態'',
        ''淨重''
        FROM DUAL ,(SELECT JOB_EVENT_ID,JOB_JOB_ID,LAST_DATE,NEXT_DATE
                                                    FROM BND_JOB_EVENT_VIEW
                                                      WHERE JOB_JOB_ID IN (SELECT JOB FROM DBA_JOBS_RUNNING)
                                                        AND JOB_EVENT_ID = 7) C
UNION ALL
SELECT D.JOB_EVENT_ID,
       PRT                ,
       BND_FLAG           ,
       P_TYPE             ,
       P_SPEC             ,
       DESCRIPT           ,
       UOM                ,
       DECODE(P_TYPE,''FG'',''P'',''MA'',''P'',''S''),
       TO_CHAR(NET_WT)
  FROM GIB_ITEM_V@ORA ,(SELECT JOB_EVENT_ID,JOB_JOB_ID,LAST_DATE,NEXT_DATE
                                                    FROM BND_JOB_EVENT_VIEW
                                                      WHERE JOB_JOB_ID IN (SELECT JOB FROM DBA_JOBS_RUNNING)
                                                        AND JOB_EVENT_ID = 7) D
   WHERE NOT EXISTS(SELECT ''1'' FROM BND_PRTMST WHERE PRT_NO=PRT)
     AND NVL(BND_FLAG,''N'') = ''Y'''
, 'Y', NULL); 
INSERT INTO BND_JOB_EVENT ( JOB_EVENT_ID, JOB_EVENT_CODE, JOB_EVENT_DESC, JOB_JOB_ID,
JOB_EVENT_TEXT, JOB_EVENT_LOG, JOB_EVENT_LOG_YES, JOB_REMARK ) VALUES ( 
6, NULL, '自動刪除工作排程LOG資料', NULL, 'JOB_PROCEDRE.GIB_LOG;', NULL, 'N'
, NULL); 
commit;
 
