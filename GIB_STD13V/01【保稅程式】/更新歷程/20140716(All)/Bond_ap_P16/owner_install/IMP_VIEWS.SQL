CREATE OR REPLACE VIEW BND_ANALYSIS_PRT_V ( PRT_NO, 
BG_GROUP_PRT, PI_ALW, PRIORITY, CAL_FLAG
 ) AS 
select prt_no,bg_group_prt,nvl(pi_alw,0)pi_alw,priority,NVL(cal_flag,'N')
         from bnd_prtmst
         where bnd_ctrl = 'Y'
         and prt_type in ('RM','MA')
union
  select prt_no,bg_group_prt,nvl(pi_alw,0)pi_alw,priority,NVL(cal_flag,'N')
         from bnd_prtmst
         where bnd_ctrl = 'N'
         and prt_type in ('RM','MA')
         and bg_group_prt is not null
;
 /
CREATE OR REPLACE VIEW BND_APP_DIS_V ( APP_NO_TEMP, 
TRAN_QTY ) AS 
select app_no_temp,(sum(decode(type,'O',issue_qty,recv_qty)))tran_qty
from bnd_dis_transe
where app_flag = 'Y'
group by app_no_temp

;
 /
CREATE OR REPLACE VIEW BND_APP_VIEW ( PERIOD_ID, 
APP_NO, RLS_DATE, PRT_NO, PRT_EDESC, 
BND_CTRL, BOM_NO, TRAN_CODE, IN_QTY, 
SF_QTY, SI_QTY, SC_QTY, NT_PRICE, 
APRV_NO, APP_CODE, PRT_TYPE, APP_ID, 
NT_AMT ) AS 
SELECT a.period_id,a.app_no,a.rls_date,a.prt_no,b.prt_edesc,b.bnd_ctrl,'',
          a.tran_code,
       DECODE(a.tran_code,'IN',a.tran_qty,
                          'RI',a.tran_qty,
                          'RF',a.tran_qty,
                          'RS',a.tran_qty* -1, NULL),
       DECODE(a.tran_code,'SF',a.tran_qty,NULL),
       DECODE(a.tran_code,'SI',a.tran_qty,NULL),
       DECODE(a.tran_code,'SC',a.tran_qty,NULL),
          a.nt_price,A.SLIP_NO,A.APP_CODE,DECODE(B.PRT_TYPE,'SF','FG','MA','RM',B.PRT_TYPE) PRT_TYPE,
       A.APP_ID,A.NT_AMT
FROM BND_TRANS a,BND_PRTMST b
     WHERE a.prt_no=b.prt_no
       AND a.status='O'
       AND A.TRAN_CODE IN ('IN','RI','RF','RS','SF','SI')
UNION ALL
SELECT C.ID,
       A.APP_NO,
       A.SC_dATE,
       B.PRT_NO,
       D.PRT_EDESC,
       D.BND_CTRL,
       ' ',
       'SC',
       0,
       0,
       0,
       B.SC_QTY,
       B.SCR_AMT/DECODE(B.SC_qTY,0,1,B.SC_qTY),
       A.NO,
       A.APP_CODE,
       DECODE(D.PRT_TYPE,'SF','FG','MA','RM',D.PRT_TYPE) PRT_TYPE,
       B.APP_ID,
       B.SCR_AMT
  FROM BND_SCR_M A,BND_SCR_D B,BND_PRTMST D,BND_PERIOD C
    WHERE TRUNC(SC_dATE) BETWEEN TRUNC(C.START_DATE) AND TRUNC(C.END_DATE)
      AND A.STATUS = 'C'
      AND B.SC_qTY > 0
      AND A.NO = B.BSCRM_NO
      AND B.PRT_NO = D.PRT_NO

;
 /
CREATE OR REPLACE VIEW BND_APP_VIEW_V1 ( ID, 
TXN_CODE, APP_CODE, APP_NO, R_DATE, 
BOND_NO ) AS 
select txn_id           id 
       ,txn_code        txn_code 
       ,app_code        app_code 
	   ,app_no          app_no 
	   ,txn_date        r_date 
	   ,bond_no         bond_no 
      from bnd_rcv_txn 
      where txn_code in ('IN','RS') 
	  and nvl(pass_flag,'N') <>'Y' 
	  and bond_no is not null 
	  and app_no is null 
union 
select id               id 
       ,tr_code         txn_code 
       ,app_code        app_code 
	   ,app_no          app_no 
	   ,shipment_date   r_date 
	   ,bond_no         bond_no 
      from bnd_ship_txn 
      where tr_code in ('SF','RF','SI','RI') 
	    and nvl(pass_flag,'N') <>'Y' 
		and bond_no is not null 
		and app_no is null 
union 
select txn_id           id 
      ,txn_code         txn_code 
      ,app_code         app_code 
	  ,app_no           app_no 
	  ,txn_date         r_date 
	  ,bond_no               bond_no 
	   from bnd_inv_txn 
	  where txn_code in ('IN','NI','SF','SI') 
	   and nvl(pass_flag,'N') <>'Y' 
		and bond_no is not null 
		and app_no is null
;
 /
CREATE OR REPLACE VIEW BND_BOM_APP_V ( APP_ID, 
APP_REV, BOM_NO, PAGE_NO, RECEIPT_NO, 
RECEIPT_DATE, APP_NO, APP_DATE, DOCU_NO, 
DOCU_DATE, BEG_DATE, END_DATE, APP_TYPE, 
FLAG1, FLAG2, FLAG3, FLAG4, 
FLAG5, NOTE1, NOTE2, NOTE3, 
NOTE4, NOTE5, CREATE_DATE, CREATE_USER, 
MAINT_DATE, MAINT_USER, PRT_NO ) AS 
select bba.APP_ID
      ,bba.APP_REV
	  ,bba.BOM_NO
	  ,bba.PAGE_NO
	  ,bba.RECEIPT_NO
	  ,bba.RECEIPT_DATE
	  ,bba.APP_NO
	  ,bba.APP_DATE
	  ,bba.DOCU_NO
	  ,bba.DOCU_DATE
	  ,bba.BEG_DATE
	  ,bba.END_DATE
	  ,bba.APP_TYPE
	  ,bba.FLAG1
	  ,bba.FLAG2
	  ,bba.FLAG3
	  ,bba.FLAG4
	  ,bba.FLAG5
	  ,bba.NOTE1
	  ,bba.NOTE2
	  ,bba.NOTE3
	  ,bba.NOTE4
	  ,bba.NOTE5
	  ,bba.CREATE_DATE
	  ,bba.CREATE_USER
	  ,bba.MAINT_DATE
	  ,bba.MAINT_USER
	  ,bbl.PRT_NO
  from BND_BOM_APP bba,BND_BOM_LIST bbl
 where bbl.APP_ID=bba.APP_ID

;
 /
CREATE OR REPLACE VIEW BND_BOM_COMPARE_VIEW ( LINE, 
D_ID, COMPARE_KEY, D_BG_PRT_NO, D_PRT_NO, 
PRI_QTY, SEC_QTY, ADV_QTY, PRI_QTY_PER, 
SEC_QTY_PER, PRI_QTY_LOSS, SEC_QTY_LOSS ) AS 
SELECT A.LINE,
       A.D_ID,
       A.COMPARE_KEY,
       A.D_BG_PRT_NO,
       A.D_PRT_NO,
       NVL(B.D_TTL_QTY,0) PRI_QTY,
       NVL(C.D_TTL_QTY,0) SEC_QTY,
       ABS(NVL(B.D_TTL_QTY,0)-NVL(C.D_TTL_QTY,0)) ADV_QTY,
       NVL(B.D_QTY_PER,0) PRI_QTY_PER,
       NVL(C.D_QTY_PER,0) SEC_QTY_PER,
       NVL(B.D_QTY_LOSS,0) PRI_QTY_LOSS,
       NVL(C.D_QTY_LOSS,0) SEC_QTY_LOSS
 FROM
(SELECT DISTINCT LINE,D_ID ,COMPARE_KEY,D_BG_PRT_NO,D_PRT_NO
  FROM BND_BOM_COMPARE_TEMP_D) A,
(SELECT D_BG_PRT_NO,D_PRT_NO,D_TTL_QTY,COMPARE_KEY,D_QTY_PER,D_QTY_LOSS
   FROM BND_BOM_COMPARE_TEMP
     WHERE D_TYPE = 1) B,
(SELECT D_BG_PRT_NO,D_PRT_NO,D_TTL_QTY,COMPARE_KEY,D_QTY_PER,D_QTY_LOSS
   FROM BND_BOM_COMPARE_TEMP
     WHERE D_TYPE = 2) C
 WHERE A.COMPARE_KEY = B.COMPARE_KEY(+)
   AND A.COMPARE_KEY = C.COMPARE_KEY(+)
;
 /
CREATE OR REPLACE VIEW BND_BOM_CQ ( BG_PRT_NO, 
ORDER_LINE, SEQ, PRT_NO, QTY_PER, 
QTY_LOSS, BEG_DATE, END_DATE, CHANGE_TYPE, 
USER_FLAG, APP_ID, HISTORY_ID, TYPE_DESC, 
TYPE ) AS 
SELECT BG_PRT_NO,ORDER_LINE,SEQ,PRT_NO,QTY_PER,QTY_LOSS,BEG_DATE,END_DATE,CHANGE_TYPE,USER_FLAG,
       APP_ID,HISTORY_ID,DECODE(CHANGE_TYPE,'NEW','新版用料清表',
                                            'ADD_ITEM','增加用料清表',
                                            'DEL_ITEM','減少用料清表',
                                            'OLD_DIF_UPDATE_TIME','變更清表資料舊',
                                            'DIF_UPDATE_TIME','變更清表資料新',
                                            'CLOSE','完成申請') TYPE_DESC,1 TYPE
  FROM BND_BOM_D
    WHERE CHANGE_TYPE <> 'CLOSE'
UNION ALL
SELECT BG_PRT_NO,ORDER_LINE,SEQ,PRT_NO,QTY_PER,QTY_LOSS,BEG_DATE,END_DATE,CHANGE_TYPE,USER_FLAG,
       APP_ID,HISTORY_ID,'已申請,生效日期為空值' TYPE_DESC,2 TYPE
  FROM BND_BOM_D
    WHERE CHANGE_TYPE = 'CLOSE'
      AND BEG_DATE IS NULL
UNION ALL
SELECT BG_PRT_NO,ORDER_LINE,SEQ,PRT_NO,QTY_PER,QTY_LOSS,BEG_DATE,END_DATE,CHANGE_TYPE,USER_FLAG,
       APP_ID,HISTORY_ID,'單位用料/損耗皆為零' TYPE_DESC,3 TYPE
  FROM BND_BOM_D
    WHERE CHANGE_TYPE = 'CLOSE'
      AND NVL(QTY_PER,0) = 0
      AND NVL(QTY_LOSS,0) = 0
UNION ALL
SELECT DISTINCT BG_PRT_NO,TO_NUMBER(NULL),TO_NUMBER(NULL),NULL,TO_NUMBER(NULL),TO_NUMBER(NULL),TO_DATE(NULL,'YYYYMMDD'),TO_DATE(NULL,'YYYYMMDD'),NULL,NULL,
       TO_NUMBER(NULL),TO_NUMBER(NULL),'父件料號型態設定為原物料' TYPE_DESC,4 TYPE
  FROM BND_BOM_D
    WHERE CHANGE_TYPE = 'CLOSE'
      AND BG_PRT_NO IN (SELECT PRT_NO FROM BND_PRTMST WHERE PRT_TYPE IN ('MA','RM'))
;
 /
CREATE OR REPLACE VIEW BND_BOM_QUERY_VIEW ( USER_BOM_NO, 
PRT_NO, PRT_EDESC, PRT_UOM, BND_CTRL, 
APP_ID, DOCU_NO, DOCU_DATE, RECEIPT_NO, 
RECEIPT_DATE, APP_NO, APP_DATE ) AS 
SELECT C.USER_BOM_NO,
       A.PRT_NO,
       B.PRT_EDESC,
       B.PRT_UOM,
       B.BND_CTRL,
       C.APP_ID,
       D.DOCU_NO,
       D.DOCU_DATE,
       D.RECEIPT_NO,
       D.RECEIPT_DATE,
       D.APP_NO,
       D.APP_DATE
   FROM BND_BOM_M A,BND_PRTMST B,BND_BOM_LIST C,BND_BOM_APP D
     WHERE A.PRT_NO = B.PRT_NO
       AND B.PRT_TYPE IN ('FG')
       AND A.PRT_NO = C.PRT_NO
       AND C.APP_ID = D.APP_ID
       AND A.PRT_NO IN (SELECT BG_PRT_NO FROM BND_BOM_D
                          WHERE BG_PRT_NO IN (SELECT PRT_NO FROM BND_PRTMST WHERE PRT_TYPE = 'FG')
                           CONNECT BY PRIOR BG_PRT_NO = PRT_NO
                           START WITH PRT_NO IN (SELECT PRT_NO FROM BND_BOM_D_QUERY WHERE SESSION_ID = USERENV('SESSIONID'))
                             AND NVL(D.APP_DATE,BND_BOM_D.BEG_DATE) BETWEEN NVL(BND_BOM_D.BEG_DATE,NVL(D.APP_DATE,D.BEG_DATE)) AND NVL(BND_BOM_D.END_DATE,NVL(D.APP_DATE,D.BEG_DATE))
                        UNION ALL
                        SELECT PRT_NO FROM BND_BOM_LIST
                           WHERE PRT_NO IN (SELECT PRT_NO FROM BND_BOM_D_QUERY WHERE SESSION_ID = USERENV('SESSIONID')))
;
 /
CREATE OR REPLACE VIEW BND_BOM_QUERY_VIEW01 ( BG_PRT_NO, 
PRT_EDESC, PRT_UOM, BND_CTRL, QTY_PER, 
QTY_LOSS, QTY_TTL, APP_ID, BEG_DATE, 
END_DATE, PRT_NO ) AS 
SELECT /*+STAR*/ A.BG_PRT_NO,
       B.PRT_EDESC,
       B.PRT_UOM,
       B.BND_CTRL,
       A.QTY_PER,
       A.QTY_LOSS,
       NVL(A.QTY_PER,0) + NVL(A.QTY_LOSS,0) QTY_TTL,
       A.APP_ID,
       A.BEG_DATE,
       A.END_DATE,
       A.PRT_NO
   FROM BND_BOM_D A,BND_PRTMST B
      WHERE A.BG_PRT_NO = B.PRT_NO
        AND A.APP_ID IS NOT NULL
;
 /
CREATE OR REPLACE VIEW BND_CTRL_V ( CODE, 
CODE_DESC ) AS 
SELECT 'Y','保稅' FROM DUAL
UNION ALL
SELECT 'N','非保稅' FROM DUAL
UNION ALL
SELECT '%','全部' FROM DUAL

;
 /
CREATE OR REPLACE VIEW BND_CUSTS_M_VIEW ( CUST_CODE, 
NAME ) AS 
select a.cust_code,a.name from bnd_custs_m a,bnd_custs b 
   where a.cust_code=b.HEAD_CUSTS_CODE 
     and b.COLLECTIVE_FLAg='Y'
;
 /
CREATE OR REPLACE VIEW BND_DIS_ITFC_V ( ORG_ID, 
SO_NO, CUST_NO, SHIPMENT_DATE, SHIP_QTY, 
PROD_CODE, TRAN_CODE, PACKING_NO, PACKING_LINE, 
SHIP_TXN_ID, SHIP_TO, UNIT_PRICE, APPLICATION_NO_TEMP, 
APPLICATION_NO_WH, NET_WEIGHT, GROSS_WEIGHT, CUST_LOT
 ) AS 
select
gpfw.ORG_ID                org_id
,gpfw.SO_NO                 so_no
,gpfw.CUST_NO               cust_no
,gpfw.SHIPMENT_DATE         shipment_date
,gpfw.SHIP_QTY              ship_qty
,gpfw.ORDER_ITEM            prod_code
,tr_type                    tran_code
,gpfw.PACKING_NO            packing_no
,gpfw.PACKING_LINE          packing_line
,gpfw.ID                    ship_txn_id
,gpfw.LINE_SHIP_TO          ship_to
,gpfw.UNIT_PRICE            unit_price
,null                       application_no_temp
,null                       application_no_wh
,null
,null
,gpfw.SUB_LOT
from GIB_SHIPMENT_V@ora gpfw
WHERE PASS_WC = 'N'

;
 /
CREATE OR REPLACE VIEW BND_DIS_TRANS_V ( PERIOD_ID, 
DEVICE_NO, DECLATION, ISSUE_QTY ) AS 
select period_id,device_no,declation,sum(recv_qty)issue_qty
    from bnd_dis_transe
   group by period_id,device_no,declation

;
 /
CREATE OR REPLACE VIEW BND_DOM_VIEW ( ID, 
PERIOD_ID, APP_DATE, APP_NO, INIT_AMT, 
PK_NO, BND_AMT, PRT_NO, SI_QTY, 
SLIP_NO, IN_QTY, TAX_DATE, TAX_NO, 
TAX_AMT, TRAN_CODE, ORDER_ID, NO, 
FGC_RM_QTY, NT_PRICE, TOTAL_NT ) AS 
select 2                     id , 
       period_id      period_id, 
       sysdate         APP_DATE, 
       ' '               app_no, 
       (0)              nit_amt,         --5 
       decode(tran_code,'SI',slip_no)       pk_no, 
       sum(decode(tran_code,'SI',nt_amt,0))bnd_amt, 
       prt_no, 
       sum(decode(tran_code,'SI',tran_qty,0))tran_qty, 
       slip_no,--10 
       sum(tran_qty)                         IN_QTY, 
       tran_date, 
       ('')                                   tax_no, 
       (0)                                   tax_amt, 
       tran_code,--15 
       '3' order_id, 
       slip_NO  no, 
       sum(fgc_rm_qty) fgc_rm_qty , 
	   nt_price, 
	   sum(tran_qty)*nt_price total_nt 
  from bnd_trans 
 where substr(tran_code,1,2) in ('SI','MR','FI') 
   and status = 'O' 
   and prt_type in('SF','FG') 
 GROUP BY period_id,sysdate,Decode(tran_code,'SI',slip_no,null), 
          prt_no,slip_no,tran_date,tran_code,slip_NO,nt_price 
UNION ALL 
SELECT 
       1  id  , 
       period_id   period_id, 
       sales_date APP_DATE, 
       ' 'app_no, 
       (0)init_amt,--5 
       (' ')pk_no, 
       (0)bnd_amt, 
       ('') prt_no, 
       (0)tran_qty, 
       (' ')slip_no,--10 
       (0) IN_QTY, 
       sales_date    tran_date, 
       tax_bill_no    tax_no, 
       overdue_tax    tax_amt, 
       'SF'  tran_code,--15 
       '2'    order_id, 
       ' '  no, 
       0    fgc_rm_qty , 
	   0   nt_price, 
	   0   total_nt 
  FROM BND_DOMESTIC 
 WHERE tax_bill_no IS NOT NULL 
UNION ALL 
SELECT 
       3  id, 
       period_id   period_id, 
       sales_date  APP_DATE, 
       adjust_no   app_no, 
       NVL(adjust_disport,0)  init_amt,--5 
        (' ')pk_no, 
        (0)bnd_amt, 
       ('') prt_no, 
        (0)tran_qty, 
       (' ')slip_no,--10 
      (0) IN_QTY, 
       sales_date   tran_date, 
       tax_bill_no   tax_no, 
       overdue_tax   tax_amt, 
       'SF' tran_code,--15 
       '1' order_id, 
       ' '  no, 
       0    fgc_rm_qty , 
	   0 nt_price, 
	   0 total_nt 
  FROM BND_DOMESTIC 
 WHERE adjust_no IS NOT NULL 
UNION ALL 
SELECT 
       3 id, 
       period_id   period_id, 
       app_date  APP_DATE, 
       app_no     app_no, 
       NVL(init_amt,0) init_amt, 
        (' ')pk_no, 
        (0)bnd_amt, 
       ('') prt_no, 
        (0)tran_qty, 
       (' ')slip_no,--10 
      (0) IN_QTY, 
       app_date   tran_date, 
       (' ') tax_no, 
       0  tax_amt, 
       'SF'  tran_code,--15 
       '0'  order_id, 
       NULL, 
       0    fgc_rm_qty , 
	   0 nt_price, 
	   0 total_nt 
  FROM BND_DOM_DEPOSIT
;
 /
CREATE OR REPLACE VIEW BND_JOB_EVENT_VIEW ( JOB_EVENT_ID, 
JOB_EVENT_CODE, JOB_EVENT_DESC, JOB_JOB_ID, JOB_EVENT_TEXT, 
JOB_EVENT_LOG, JOB_EVENT_LOG_YES, LAST_DATE, LAST_SEC, 
NEXT_DATE, NEXT_SEC, TOTAL_TIME, INTERVAL, 
WHAT, NLS_ENV ) AS 
SELECT A.JOB_EVENT_ID,
       A.JOB_EVENT_CODE,
       A.JOB_EVENT_DESC,
       A.JOB_JOB_ID,
       A.JOB_EVENT_TEXT,
       A.JOB_EVENT_LOG,
       A.JOB_EVENT_LOG_YES,
       B.LAST_DATE,
       B.LAST_SEC,
       B.NEXT_DATE,
       B.NEXT_SEC,
       B.TOTAL_TIME,
       B.INTERVAL,
       B.WHAT,
       B.NLS_ENV
FROM BND_JOB_EVENT A,
     USER_JOBS B
 WHERE A.JOB_JOB_ID = B.JOB
   AND A.JOB_JOB_ID IS NOT NULL
;
 /
CREATE OR REPLACE VIEW BND_MACH_LOV_VIEW ( ID, 
MACH_NO, MACH_LINE, APP_NO, MTRAN_TYPE, 
PARENT_ID, TRAN_QTY, CHILD_ID, SUM_TRAN_QTY, 
DIS_QTY, ENDBOOK_DATE, SLIP_DATE, MACH_DESC, 
MACH_UOM, MACH_AMT, RLS_DATE ) AS 
SELECT A.ID,A.MACH_NO,MACH_LINE,APP_NO,A.MTRAN_TYPE,A.CHILD_ID PARENT_ID,NVL(A.TRAN_QTY,0) TRAN_qTY,B.CHILD_ID ,
        NVL(B.SUM_TRAN_QTY,0) SUM_TRAN_QTY,
        (NVL(A.TRAN_QTY,0)-NVL(B.SUM_TRAN_QTY,0)) DIS_QTY,
        A.ENDBOOK_DATE,A.SLIP_DATE,
        A.MACH_DESC,A.MACH_UOM,A.MACH_AMT,A.RLS_DATE
   FROM BND_MACH_SLIP A,(SELECT CHILD_ID,SUM(TRAN_qTY) SUM_TRAN_QTY
                           FROM BND_MACH_SLIP
                              WHERE CHILD_ID IS NOT NULL
                                AND MACH_TYPE = 'M'
                                GROUP BY CHILD_ID) B
   WHERE A.ID = B.CHILD_ID(+)
     AND A.MACH_TYPE = 'M'
;
 /
CREATE OR REPLACE VIEW BND_PRTMST_PRT_NO_VIEW ( PRT_NO, 
PRT_EDESC, PRT_TYPE, BND_CTRL ) AS 
select prt_no,PRT_EDESC,PRT_TYPE,BND_CTRL from bnd_prtmst
union ALL
SELECT '%','全部',NULL,NULL FROM DUAL

;
 /
CREATE OR REPLACE VIEW BND_PRT_TYPE ( PRT_TYPE, 
PRT_DESC ) AS 
SELECT PRT_TYPE,DECODE(PRT_TYPE,'RM','原料','MA','物料','FG','成品','SF','半成品')
  FROM BND_PRTMST
    WHERE PRT_TYPE IN ('RM','FG','MA','SF')
UNION ALL
SELECT '%','全部' FROM DUAL

;
 /
CREATE OR REPLACE VIEW BND_RLS_QUERY_VIEW ( ID, 
RLS_TYPE, RLS_TYPE_DESC, RLS_REASON, RLS_REASON_DESC, 
RLS_ADDR, RLS_PERIOD, BND_FLAG, BND_FLAG_DESC, 
RLS_NO, RLS_DATE, VOID_FLAG, EXP_DATE, 
REFERENCE_NO, COVERYANCE_NO, TAKER, OTHER_REASON, 
CUST_CODE, STATUS, STATUS_DESC, NUM_SUM, 
DEPT_CODE, APPLICATNT, RETURN_DATE, SHIPMENT_DATE, 
APPLICATION_DATE, CREATE_USER, CREATE_DATE, MAINT_USER, 
MAINT_DATE, APP_TYPE, NOPASS_FLAG, NOPASS_FLAG_DESC, 
RLS_ID, LINE_NO, PRT_NO, NUM, 
QTY, UOM, AMT, RLS_NO_D, 
RLS_DATE_D, RLS_CUST_D, RLS_INV, TSN_ID, 
BOM_NO, SERIAL_NO, DELIVERY ) AS 
SELECT  A.ID,
        A.RLS_TYPE,
        DECODE(A.RLS_TYPE,1,'一般物品',2,'機器設備',3,'出貨') RLS_TYPE_DESC,
  A.RLS_REASON,
                C.USER_DESC RLS_REASON_DESC,A.RLS_ADDR,A.RLS_PERIOD,
  A.BND_FLAG,
  DECODE(A.BND_FLAG,1,'保稅物品',2,'非保稅物品',3,'免稅物品') BND_FLAG_DESC
       ,A.RLS_NO,A.RLS_DATE,A.VOID_FLAG,A.EXP_DATE,A.REFERENCE_NO
       ,A.COVERYANCE_NO,A.TAKER,A.OTHER_REASON
    ,A.CUST_CODE,
    A.STATUS,
    DECODE(A.STATUS,'O','開立','S','送出','C','放行','X','作廢') STATUS_DESC
       ,A.NUM_SUM,A.DEPT_CODE,A.APPLICATNT,A.RETURN_DATE,A.SHIPMENT_DATE
       ,A.APPLICATION_DATE,A.CREATE_USER,A.CREATE_DATE,A.MAINT_USER
       ,A.MAINT_DATE,
    A.APP_TYPE,
    A.NOPASS_FLAG,
    DECODE(A.NOPASS_FLAG,'Y','經發貨中心出貨','一般出區放行') NOPASS_FLAG_DESC
    ,B.RLS_ID,B.LINE_NO
    ,B.PRT_NO,B.NUM,B.QTY,B.UOM,B.AMT,B.RLS_NO_D
       ,B.RLS_DATE_D,B.RLS_CUST_D,B.RLS_INV,B.TSN_ID,B.BOM_NO,B.SERIAL_NO,B.DELIVERY
FROM BND_RLS A,
     BND_RLS_D B,
     BND_REASON C
WHERE A.ID = B.RLS_ID
  AND A.RLS_REASON = C.CODE

;
 /
CREATE OR REPLACE VIEW BND_RLS_SHIPMENT_V ( ORG_ID, 
ID, PACKING_NO, SO_NO, PACKING_LINE, 
TR_TYPE, TR_CODE, ORDER_ITEM, GIB_PROD_CODE, 
UNIT_PRICE, CURR_VAL, SUB_LOT, SHIPMENT_DATE, 
SEQ, SHIP_QTY, DEPT, APP_NO, 
INV_NO, I_NO, CUSTOMER_NO, CUSTOMER_ID, 
SHIP_TO, LOCATION, CARRIER, CARRIER_NAME, 
PRT_TYPE, PRT_EDESC, PRT_UOM, BND_FLAG
 ) AS 
Select /*+first_rows*/
    rls.Org_id
   ,rls.Id
   ,rls.Packing_No
   ,rls.So_No
   ,rls.Packing_Line
   ,rls.Tr_Type
   ,rls.Tr_Code
   ,rls.Order_Item
   ,rls.Order_Item Gib_Prod_Code
   ,rls.Unit_Price
   ,rls.Curr_Val
   ,rls.Sub_Lot
   ,rls.Shipment_Date
   ,rls.Seq
   ,rls.Ship_Qty
   ,Dept
   ,rls.App_No
   ,rls.Inv_no
   ,rls.I_no
   ,rls.cust_no Customer_No
   ,rls.Shipto_Customer_Id Customer_Id
   ,rls.line_ship_to Ship_To
   ,rls.Location
   ,rls.Carrier
   ,rls.Carrier_Name
   ,prt.Prt_Type
   ,prt.Prt_Edesc
   ,prt.Prt_Uom
   ,prt.Bnd_Ctrl Bnd_Flag
  from Gib_Shipment_v@ORA rls
      ,Bnd_Prtmst              prt
 where Prt_No=Order_Item
   and nvl(Pass_rls,'N')='N'

;
 /
CREATE OR REPLACE VIEW BND_RLS_SHIPMENT_X_OUT_V ( DELIVERY_ID, 
X_OUT, SEGMENT1 ) AS 
SELECT A.DELIVERY_ID,A.X_OUT,B.SEGMENT1
  FROM KSWSH_PACKING_LIST@ORA A,
       MTL_SYSTEM_ITEMS_B@ORA B
    WHERE A.INVENTORY_ITEM_ID = B.INVENTORY_ITEM_ID
      AND B.organization_id= 3

;
 /
CREATE OR REPLACE VIEW BND_RLS_VIEW ( ID, 
RLS_TYPE, RLS_REASON, RLS_ADDR, RLS_PERIOD, 
BND_FLAG, RLS_NO, RLS_DATE, VOID_FLAG, 
EXP_DATE, REFERENCE_NO, COVERYANCE_NO, TAKER, 
OTHER_REASON, CUST_CODE, STATUS, NUM_SUM, 
LINE_NO, PRT_NO, NUM, QTY, 
UOM, AMT, RLS_NO_D, RLS_DATE_D, 
RLS_CUST_D, RLS_INV, TSN_ID, BOM_NO
 ) AS 
select id,rls_type,rls_reason,rls_addr,rls_period,bnd_flag,rls_no,rls_date,
       void_flag,exp_date,reference_no,coveryance_no,taker,
       other_reason,cust_code,status,num_sum,line_no,prt_no,num,qty,uom,
       amt,rls_no_d,rls_date_d,rls_cust_d,rls_inv,tsn_id,bom_no
  from bnd_rls,bnd_rls_d
 where id = rls_id
;
 /
CREATE OR REPLACE VIEW BND_RMUS_VIEW ( YEAR, 
ID, TYPE, PRT_NO, QTY_REQU, 
PRT_EDESC, PRT_UOM, BND_CTRL, SF_QTY, 
SI_QTY, RF_QTY, BG_GROUP_PRT ) AS 
select distinct a.year,a.id,a.type,
                 b.prt_no,b.qty_requ,
                 c.prt_edesc,c.prt_uom,c.bnd_ctrl,
                 decode(a.type,'SF',b.qty_requ,
                        'RS',b.qty_requ,0) SF_QTY,
                 decode(a.type,'SI',b.qty_requ,0) SI_QTY,
                 decode(a.type,'RF',b.qty_requ,0) RF_QTY,
                 C.BG_GROUP_PRT
        from bnd_fgc_m a,bnd_fgc_d b,bnd_prtmst c
       where a.id=b.bfgm_id
         and b.prt_no=c.prt_no
         AND C.PRT_TYPE IN ('RM','MA')
UNION ALL
 SELECT A.YEAR,TO_NUMBER(NULL),'RS',
        B.PRT_NO,B.OUT_QTY,
        c.prt_edesc,c.prt_uom,c.bnd_ctrl,
        0,
        0,
        0,
        C.BG_GROUP_PRT
   FROM BND_PHY A,BND_PHY_ANALYSIS B,BND_PRTMST C
     WHERE A.NO = B.PHY_NO
       AND B.PRT_NO = C.PRT_NO
 AND B.OUT_QTY > 0
 AND C.PRT_TYPE IN ('RM','MA')
 AND B.PRT_NO NOT IN (SELECT C.PRT_NO FROM BND_FGC_D C,BND_FGC_M D
 WHERE C.BFGM_ID = D.ID AND D.YEAR = A.YEAR)
         order by 1,4,3
;
 /

CREATE OR REPLACE Package         BND_LOOKUP is
/*BASIC DATA*/
     /* 群組中文名稱 Get group desc */
  function GROUP_DESC(pk1 in VARCHAR2, except_type in number) return VARCHAR2;
  Pragma Restrict_References(GROUP_DESC,WNDS);
     /* 群組單位 Get group uom */
  function GROUP_UOM(pk1 in VARCHAR2, except_type in number) return VARCHAR2;
  Pragma Restrict_References(GROUP_UOM,WNDS);
     /* 料號中文名稱 part chinese name */
  function PRT_CDESC(pk1 in VARCHAR2, except_type in number) return VARCHAR2;
  Pragma Restrict_References(PRT_CDESC,WNDS);
     /* 料號英文名稱 part english name */
  function PRT_EDESC(pk1 in VARCHAR2, except_type in number) return VARCHAR2;
  Pragma Restrict_References(PRT_EDESC,WNDS);
    /* 料號規格 part spec */
  function PRT_SPEC(pk1 in VARCHAR2, except_type in number) return VARCHAR2;
  Pragma Restrict_References(PRT_SPEC,WNDS);
     /* 料號單位 part uom */
  function PRT_UOM(pk1 in VARCHAR2, except_type in number) return VARCHAR2;
  Pragma Restrict_References(PRT_UOM,WNDS);
     /* 料號單位轉換率 uom rate */
  function UOM_RATE(pk1 in VARCHAR2, except_type in number) return NUMBER;
  Pragma Restrict_References(UOM_RATE,WNDS);
     /* 料號的隸屬群組 group part */
  function BG_GROUP_PRT(pk1 in VARCHAR2, except_type in number) return VARCHAR2;
  Pragma Restrict_References(BG_GROUP_PRT,WNDS);
     /* BOM 的核准文號 docu no* /
  function DOCU_NO(pk1 in VARCHAR2, pk2 in VARCHAR2, except_type in number) return VARCHAR2;
  Pragma Restrict_References(DOCU_NO,WNDS);
     /* BOM 的核准日期 app date */
 -- function APP_DATE(pk1 in VARCHAR2, pk2 in NUMBER, except_type in number) return DATE;
 -- Pragma Restrict_References(APP_DATE,WNDS);
     /* 料號型態 part type */
  function PRT_TYPE(a_prt_no in VARCHAR2) return VARCHAR2;
  Pragma Restrict_References(PRT_TYPE,WNDS);
     /* 料號保稅/非保稅 prt ctrl */
  function PRT_CTRL(a_prt_no in VARCHAR2) return VARCHAR2;
  Pragma Restrict_References(PRT_CTRL,WNDS);
     /* 交易加減數 a or d */
  function A_OR_D(pK1 in VARCHAR2, except_type in number) return number;
  Pragma Restrict_References(A_OR_D,WNDS);
     /* 群組型態 group type */
  function GROUP_TYPE(pK1 in VARCHAR2, except_type in number)return VARCHAR2;
  Pragma Restrict_References(GROUP_TYPE,WNDS);
   /* 組合代碼Get assembly code*/
  --function Get_Assembly(pK1 in VARCHAR2, except_type in number)return VARCHAR2;
 -- Pragma Restrict_References(GET_ASSEMBLY,WNDS);
     /* 交易代碼說明 tran code */
  function Tr_Desc(pK1 in VARCHAR2, except_type in number) return varchar2;
  Pragma Restrict_References(TR_DESC,WNDS);
     /*Get dis amt*/
  function Get_Dis_Amt return number;
  Pragma Restrict_References(GET_DIS_AMT,WNDS);
     /*Get lot price*/
  function Get_Lot_Price(v_device in varchar2 , v_declation in varchar2)  return number;
  Pragma Restrict_References(GET_LOT_PRICE,WNDS);
     /* MACH_APP_DATE 依進口報單號碼APP_NO找出進口日期APP_DATE */
  function MACH_APP_DATE(pk1 in VARCHAR2, except_type in number) return DATE;
  Pragma Restrict_References(MACH_APP_DATE,WNDS);
     /* PARA 查詢參數值 */
  function PARA(v_id in NUMBER, except_type in number) return VARCHAR;
  Pragma Restrict_References(PARA,WNDS);
    /*查詢稅率 --11-03-1999 by Allen*/
 -- function Tax_Rate(v_prt_no in varchar2) return NUMBER;
 -- Pragma Restrict_References(PARA,WNDS);
    /*查詢客戶名稱 --12-23-1999 by Allen*/
  function Cust_Name(v_code in varchar2) return Varchar2;
  Pragma Restrict_References(PARA,WNDS);
    /*查詢客戶是否具按月彙報資格 --12-28-1999 by Allen*/
  function Cust_Collective(v_code in varchar2) return Varchar2;
  Pragma Restrict_References(PARA,WNDS);
  function job return number;
  Pragma Restrict_References(job,WNDS);
  /* 營業稅率VAT_RATE by 料號*/
  function GUI_TAX(P_PRT in varchar2) return number;
  Pragma Restrict_References(GUI_TAX,WNDS);
  /* 內銷預估稅額 by 料號*/
  function EST_TAX(P_PRT in varchar2,P_ID in number) return number;
  Pragma Restrict_References(EST_TAX,WNDS);
 end;
/
CREATE OR REPLACE PACKAGE BODY         BND_LOOKUP is
/* look for description and others */
------------------------------------------------------------------------------------------------
  /* 群組名稱 (bnd_group.group_desc) */
  function GROUP_DESC(pk1 in VARCHAR2, except_type in number) return VARCHAR2 is
    v_desc    BND_GROUP.GROUP_DESC%type;
  Begin
     select GROUP_DESC into v_desc from BND_GROUP where GROUP_PRT=pk1 ;
    return v_desc ;
  Exception when Others then
     if except_type = 0 then
        return null;
     else
           Raise_Application_Error(-20800,'查無群組品名 !');
     end if;
  End GROUP_DESC;
------------------------------------------------------------------------------------------------
  /* 群組單位 (bnd_group.group_uom) */
  function GROUP_UOM(pk1 in VARCHAR2, except_type in number) return VARCHAR2 is
    v_desc    BND_PRTMST.PRT_UOM%type;
  Begin
     select PRT_UOM into v_desc from BND_PRTMST where PRT_NO=pk1 ;
    return v_desc ;
  Exception when Others then
     if except_type = 0 then
        return null;
     else
           Raise_Application_Error(-20801,'查無群組單位 !! ');
     end if;
  End GROUP_UOM;
------------------------------------------------------------------------------------------------
  /* 料號中文名稱 Material description at Chinese */
  function PRT_CDESC(pk1 in VARCHAR2, except_type in number) return VARCHAR2 is
    v_desc    BND_PRTMST.PRT_CDESC%type;
  Begin
     select PRT_CDESC into v_desc from BND_PRTMST where PRT_NO=pk1 ;
    return v_desc ;
  Exception when Others then
     if except_type = 0 then
        return null;
     else
           Raise_Application_Error(-20802,'查無料號中文品名!');
     end if;
  End PRT_CDESC;
------------------------------------------------------------------------------------------------
  /* 料號英文名稱 Material description at English  */
  function PRT_EDESC(pk1 in VARCHAR2, except_type in number) return VARCHAR2 is
    v_desc    BND_PRTMST.PRT_EDESC%type;
  Begin
     select PRT_EDESC into v_desc from BND_PRTMST where PRT_NO=pk1 ;
    return v_desc ;
  Exception when Others then
     if except_type = 0 then
        return null;
     else
           Raise_Application_Error(-20803,'查無料號英文品名 !');
     end if;
  End PRT_EDESC;
------------------------------------------------------------------------------------------------
  /* 料號中文說明 Material Specifications */
  function PRT_SPEC(pk1 in VARCHAR2, except_type in number) return VARCHAR2 is
    v_desc    BND_PRTMST.PRT_CDESC%type;
  Begin
     select PRT_CDESC into v_desc from BND_PRTMST where PRT_NO=pk1 ;
    return v_desc ;
  Exception when Others then
     if except_type = 0 then
        return null;
     else
           Raise_Application_Error(-20804,'查無料號規格!! ');
     end if;
  End PRT_SPEC;
------------------------------------------------------------------------------------------------
  /* 料號單位 Material Unit */
  function PRT_UOM(pk1 in VARCHAR2, except_type in number) return VARCHAR2 is
    v_desc    BND_PRTMST.PRT_UOM%type;
  Begin
     select PRT_UOM into v_desc from BND_PRTMST where PRT_NO=pk1 ;
    return v_desc ;
  Exception when Others then
     if except_type = 0 then
        return null;
     else
           Raise_Application_Error(-20805,'查無料號單位!');
     end if;
  End PRT_UOM;
------------------------------------------------------------------------------------------------
  /* 料號單位轉換率 Material Unit Rate */
  function UOM_RATE(pk1 in VARCHAR2, except_type in number) return NUMBER is
    v_desc    BND_PRTMST.UOM_RATE%type;
  Begin
     select UOM_RATE into v_desc from BND_PRTMST where PRT_NO=pk1 ;
    return v_desc ;
  Exception when Others then
     if except_type = 0 then
        return null;
     else
           Raise_Application_Error(-20806,'查無料號單位轉換率!');
     end if;
  End UOM_RATE;
------------------------------------------------------------------------------------------------
   /* 料號的隸屬群組 group by Material */
  function BG_GROUP_PRT(pk1 in VARCHAR2, except_type in number) return VARCHAR2 is
    v_group    BND_PRTMST.BG_GROUP_PRT%type;
  Begin
     select BG_GROUP_PRT into v_group from BND_PRTMST where PRT_NO=pk1 ;
    return v_group ;
  Exception when Others then
     if except_type = 0 then
        return null;
     else
           Raise_Application_Error(-20807,'查無料號隸屬之群組!');
     end if;
  End BG_GROUP_PRT;
------------------------------------------------------------------------------------------------
     /* 料號型態 bnd_prtmst.prt_type */
  function PRT_TYPE(a_prt_no in VARCHAR2) return VARCHAR2 is
    v_type    BND_PRTMST.PRT_TYPE%TYPE;
  BEGIN
    select prt_type into v_type from bnd_prtmst
     where prt_no = a_prt_no;
    return v_type;
  END PRT_TYPE;
------------------------------------------------------------------------------------------------
 /* 料號保稅/非保稅 bnd_prtmst.prt_ctrl */
  function PRT_CTRL(a_prt_no in VARCHAR2) return VARCHAR2 is
    v_ctrl    BND_PRTMST.BND_CTRL%TYPE;
  BEGIN
    select bnd_ctrl into v_ctrl from bnd_prtmst
     where prt_no = a_prt_no;
    return v_ctrl;
  END PRT_CTRL;
------------------------------------------------------------------------------------------------
   /* 交易加減數 add or deduct bill */
  function A_OR_D(pK1 in VARCHAR2, except_type in number) return number is
    v_desc    BND_TRAN_TYPE.A_OR_D%type;
  Begin
   select A_or_D into v_desc from BND_TRAN_TYPE where CODE=pk1 ;
    return v_desc ;
  Exception when Others then
     if except_type = 0 then
        return null;
     else
           Raise_Application_Error(-20810,'查無交易類別!');
     end if;
  End A_OR_D;
------------------------------------------------------------------------------------------------
     /* 群組型態 group type */
  function GROUP_TYPE(pk1 in VARCHAR2, except_type in number)return VARCHAR2 is
    v_desc    BND_GROUP.GROUP_TYPE%type;
  Begin
    select GROUP_TYPE into v_desc from BND_GROUP where GROUP_PRT = pk1;
      return v_desc ;
  Exception when Others then
     if except_type = 0 then
        return null;
     else
           Raise_Application_Error(-20812,'查無群組型態!');
     end if;
  End GROUP_TYPE;
------------------------------------------------------------------------------------------------
   /* 交易代碼說明 Transaction description */
  function Tr_Desc(pK1 in VARCHAR2, except_type in number) return varchar2 is
    v_desc    BND_TRAN_TYPE.TRAN_DESC%type;
  Begin
   select TRAN_DESC into v_desc from BND_TRAN_TYPE where CODE=pk1 ;
    return v_desc ;
  Exception when Others then
     if except_type = 0 then
        return null;
     else
           Raise_Application_Error(-20813,'查無交易代碼說明!');
     end if;
  End Tr_Desc;
------------------------------------------------------------------------------------------------
     /*Get_Dis_Amt*/
  function Get_Dis_Amt return number is
     v_desc  Bnd_Deposit_App.Deposit_Amt%type;
  Begin
    select sum(Deposit_Amt) into v_desc
      from Bnd_Deposit_App
     where Flag = 'Y';
    return v_desc;
  End Get_Dis_Amt;
------------------------------------------------------------------------------------------------
       /*Get_Lot_Price*/
  function Get_Lot_Price(v_device in varchar2 , v_declation in varchar2)  return number is
    v_desc  Bnd_Device_Lots.Nt_Price%type;
  Begin
    select Nt_Price into v_desc from Bnd_Device_Lots
     where Bd_Device_NO = v_device
       and Declation    = v_declation;
    return  v_desc;
  End Get_Lot_Price;
------------------------------------------------------------------------------------------------
/* MACH_APP_DATE 依進口報單號碼APP_NO找出進口日期APP_DATE */
  function MACH_APP_DATE(pk1 in VARCHAR2, except_type in number) return DATE is
    v_date    BND_MACH_SLIPS.APP_DATE%type;
  Begin
     select APP_DATE into v_date from BND_MACH_SLIPS where APP_NO=pk1 ;
    return v_date ;
  Exception when Others then
     if except_type = 0 then
        return null;
     else
           Raise_Application_Error(-20814,'查無機器之進口日期!');
     end if;
  End MACH_APP_DATE;
------------------------------------------------------------------------------------------
     /* PARA 查詢參數值 */
  function PARA(v_id in NUMBER, except_type in number) return VARCHAR is
     v_value   bnd_parameter.value%type;
  Begin
     select Value into v_value from Bnd_Parameter
      where Id = v_id;
     return v_value;
  Exception when Others then
     if except_type = 0 then
        return  null;
     else
           Raise_Application_Error(-20815,'無此參數值!');
     end if;
  End para;
-------------------------------------------------------------------------------------------
    /*查詢客戶名稱 --12-23-1999 by Allen*/
  function Cust_Name(v_code in varchar2) return Varchar2 is
     V_NAME   BND_CUSTS.NAME%Type;
  Begin
    select NAME into V_NAME from BND_CUSTS
     where CODE = v_code;
    return V_NAME;
  Exception when Others then
    return  Null;
  End Cust_Name;
-------------------------------------------------------------------------------------------
    /*查詢客戶是否具按月彙報資格 --12-28-1999 by Allen*/
  function Cust_Collective(v_code in varchar2) return Varchar2 is
    V_FLAG    BND_CUSTS.COLLECTIVE_FLAG%Type;
  Begin
    select COLLECTIVE_FLAG into V_FLAG from BND_CUSTS
      where CODE = v_code;
    Return V_FLAG;
  Exception when No_Data_Found then
    Return Null;
  End Cust_Collective;
-------------------------------------------------------------------------------------------
  function job return number is
    v_seq   number;
  begin
    select nvl(max(job),0)+1 into v_seq from user_jobs;
    return v_seq;
  end job;
-------------------------------------------------------------------------------------------
  /* 營業稅率VAT_RATE */
  function GUI_TAX(P_PRT in varchar2) return number is
    v_type varchar2(50);
    v_tax number(20,6);
  begin
  	begin
  	  select gui_type into v_type from bnd_prtmst
  	   where prt_no=p_prt;
    exception when others then
      begin
  	    select gui_type into v_type from bnd_gui_tax
  	     where default_ues='Y';
      exception when others then
      	v_type:='1';
      end;
    end;
    select vat_rate into v_tax from bnd_gui_tax
     where gui_type=v_type;
    return v_tax;
  exception when others then return null;
  end gui_tax;
-------------------------------------------------------------------------------------------
  /* 內銷預估稅額*/
  function EST_TAX(P_PRT in varchar2,P_ID in number) return number is
    v_tax_rate number(30,10);  --關稅率
    v_nt_amt number(30,10);    --內銷金額
    v_gui_tax number(30,10);   --營業稅率
    v_para_tax number(30,10);  --貿推稅率
    v_est_tax number(30,10);
  begin
    begin
  	  select nvl(tax_rate,0),nvl(nt_amt,0) into v_tax_rate,v_nt_amt from bnd_trans
  	   where id=p_id and prt_no=p_prt;
    exception when others then
    	v_tax_rate:=0;
    	v_nt_amt:=0;
    end;
    begin
    	select value into v_para_tax from bnd_parameter
  	   where id=17;
    exception when others then return null;
    end;
    v_gui_tax:=GUI_TAX(P_PRT);
    -- 預估稅額= 關稅 + 營業稅
    --         = 內銷金額*(貿推稅率+關稅率) + 內銷金額*(貿推稅率+關稅率)*營業稅率
    v_est_tax:=(v_nt_amt*(v_para_tax+v_tax_rate))*(1+nvl(v_gui_tax,0));
    return v_est_tax;
  exception when others then return null;
  end est_tax;
END;
/

CREATE OR REPLACE VIEW BND_SI_TAX_VIEW ( PRT_NO, 
PERIOD_ID, TRAN_ID, EST_TAX ) AS 
select prt_no,period_id,ID,bnd_lookup.est_tax(prt_no,id)
   from bnd_trans
   where tran_code='SI'
;
 /
CREATE OR REPLACE VIEW BND_SYS_D ( BND_SYSDATE, 
BND_LAST_DAY ) AS 
SELECT SYSDATE BND_SYSDATE,
       LAST_DAY(SYSDATE) BND_LAST_DAY FROM DUAL

;
 /
CREATE OR REPLACE VIEW BND_TEST_APP_LOV ( APP
 ) AS 
SELECT DISTINCT TEST_APP_NO||LPAD(TO_CHAR(TEST_APP_LINE),3,'0') APP
  FROM BND_TEST_APP
;
 /
CREATE OR REPLACE VIEW BND_TEST_APP_VIEW ( TRAN_DATE, 
SLIP_NO, PRT_NO, OUT_QTY, IN_QTY, 
TXN_ID, TRAN_CODE, ID ) AS 
SELECT A.TRAN_DATE TRAN_DATE,
       A.SLIP_NO   SLIP_NO,
       A.PRT_NO    PRT_NO,
       DECODE(B.A_OR_D,-1,A.TRAN_qTY,NULL) OUT_QTY,
       DECODE(B.A_OR_D,1,A.TRAN_qTY,NULL)  IN_QTY,
       A.TXN_ID TXN_ID,
       A.TRAN_CODE TRAN_CODE,
       A.ID ID
FROM BND_TRANS A,BND_TRAN_TYPE B
  WHERE A.TRAN_CODE = B.CODE
    AND NOT EXISTS (SELECT 'X' FROM BND_TEST_APP_D
                      WHERE TEST_TRAN_ID = A.ID
                        AND TEST_TRAN_ID IS NOT NULL)

;
 /
CREATE OR REPLACE VIEW BND_TEST_COUNT_VIEW ( TEST_ID, 
TEST_APP_NO, TEST_APP_LINE, TEST_APP_DATE, TEST_BEG_DATE, 
TEST_END_DATE, PRT_NO, PRT_EDESC, PRT_UOM, 
TEST_APP_QTY, TEST_ADDR, OUT_QTY_TTL, IN_QTY_TTL, 
DIF_QTY, TEST_STATUS, TEST_REMARK ) AS 
SELECT B.TEST_ID,
       B.TEST_APP_NO,
       B.TEST_APP_LINE,
       B.TEST_APP_DATE,
       B.TEST_BEG_DATE,
       B.TEST_END_DATE,
       B.PRT_NO,
       C.PRT_EDESC,
       C.PRT_UOM,
       B.TEST_APP_QTY,
       B.TEST_ADDR,
       NVL(A.OUT_QTY_TTL,0) OUT_QTY_TTL,
       NVL(A.IN_QTY_TTL,0) IN_QTY_TTL,
       NVL(A.DIF_QTY,0) DIS_QTY,
       B.TEST_STATUS,
       B.TEST_REMARK FROM
(SELECT TEST_ID,TEST_APP_NO,TEST_APP_LINE,PRT_NO,SUM(NVL(TEST_IN_QTY,0)) IN_QTY_TTL,
        SUM(NVL(TEST_OUT_QTY,0)) OUT_QTY_TTL,
        SUM(NVL(TEST_OUT_QTY,0)) - SUM(NVL(TEST_IN_QTY,0)) DIF_QTY
    FROM BND_TEST_APP_D
      GROUP BY TEST_ID,TEST_APP_NO,TEST_APP_LINE,PRT_NO) A,
BND_PRTMST   C,
BND_TEST_APP B
WHERE A.TEST_ID(+) = B.TEST_ID
  AND B.PRT_NO = C.PRT_NO

;
 /

CREATE OR REPLACE VIEW BND_TXN_VIEW ( ID, 
PRT_NO, PERIOD_ID, TRAN_QTY, TRAN_CODE, 
PRT_EDESC, PRT_UOM, BND_CTRL, BG_GROUP_PRT, 
TRAN_DATE, PRT_TYPE, IN_APP_NO, IN_RLS_DATE, 
RM_SLIP_NO, RM_SLIP_DATE, IN_QTY, NI_QTY, 
MI_QTY, WO_QTY, RS_QTY, MO_QTY, 
TI_QTY, TO_QTY, MR_QTY, RM_SIF_APP_NO, 
RM_SIF_RLS_DATE, RM_SIF_QTY, SC_QTY, IN_SLIP_DATE, 
IN_SLIP_NO, FGI_QTY, OUT_SLIP_DATE, OUT_SLIP_NO, 
FGO_QTY, FGO_QTY_X_OUT, SF_DATE, SF_APP_NO, 
I_NO, SF_QTY, RF_QTY, RF_DATE, 
SF_QTY_X_OUT, SI_DATE, SI_APP_NO, SI_QTY, 
SI_QTY_X_OUT, REMARK ) AS 
SELECT id,
                     b.prt_no,
                     period_id,
                     tran_qty,
                     tran_code,
                     prt_edesc,
                     prt_uom,
                     bnd_ctrl,
                     bg_group_prt,
                     tran_date,
                     DECODE(c.prt_type,'SF','FG',c.prt_type)prt_type,
                     DECODE(tran_code,'IN', b.app_no,'IN-',b.app_no,
                                      'NI', b.app_no,'NI-',b.app_no,
                                      'RI', b.app_no,'RI-',b.app_no,
                                      'RF', b.app_no,'RF-',b.app_no,
                                      /*'RS', b.app_no,'RS-',b.app_no,
                                      'MI', B.APP_NO,*/NULL)in_app_no, --MI  ONEILL ADD
                     DECODE(tran_code,'IN', rls_date,'IN-',rls_date,
                                      'NI', rls_date,'NI-',rls_date,
                                      'RI', rls_date,'RI-',rls_date,
                                      'RF', rls_date,'RF-',rls_date,
                                      'RS', rls_date,'RS-',rls_date,NULL)in_rls_date,
                     slip_no                                             rm_slip_no,
                     tran_date                                           rm_slip_date,
                     DECODE(tran_code,'IN', tran_qty,
                                      'RI', tran_qty,
                                      'RF', tran_qty,
                                      'IN-',tran_qty*-1,
                                      'RF-',tran_qty*-1,
                                      'RI-',tran_qty*-1,0)              in_qty,
                     DECODE(tran_code,'NI', tran_qty,
                                      'NI-',tran_qty*-1,0)              ni_qty,
                     DECODE(tran_code,'MI', tran_qty,
                                      'MI-',tran_qty*-1,0)              mi_qty,
                     DECODE(tran_code,'WI', tran_qty*-1,
                                      'WI-',tran_qty,
                                      'WO', tran_qty,
                                      'WO-',tran_qty*-1,0)                 wo_qty,
                     DECODE(tran_code,'RS', tran_qty,
				      'RS-',tran_qty*-1,0)              rs_qty,
                     DECODE(tran_code,'TI', tran_qty*-1,
                                      'TI-',tran_qty,
                                      'TO', tran_qty,
                                      'TO-',tran_qty*-1,0)               mo_qty,
                     DECODE(tran_code,'TI', tran_qty,
                                      'TI-',tran_qty*-1,0)               ti_qty,
                     DECODE(tran_code,'TO', tran_qty,
                                      'TO-',tran_qty*-1,0)               to_qty,
                     DECODE(tran_code,'MR', tran_qty,
                                      'MR-',tran_qty*-1,0)               mr_qty,
                     DECODE(tran_code,'SF', b.app_no,'SI', b.app_no,
                                      'SF-',b.app_no,'SI-',b.app_no,
                                      'RS', b.app_no,'RS-',b.app_no,NULL)  rm_sif_app_no,
                     DECODE(tran_code,'SF', rls_date,'SF-',rls_date,
                                      'SI', rls_date,'SI-',rls_date,
                                      'RS', rls_date,'RS-',rls_date,NULL)  rm_sif_rls_date,
                     DECODE(tran_code,'SF', tran_qty,'SF-',tran_qty*-1,
                                      'SI', tran_qty,'SI-',tran_qty*-1,
                                      'RS', tran_qty,'RS-',tran_qty*-1,
                                      0)  rm_sif_qty,
                     DECODE(tran_code,'SC', tran_qty,
                                      'SC-',tran_qty*-1,0)                 sc_qty,
                     DECODE(tran_code,'MR',tran_date,
                                      'MR-',tran_date,
                                      'IN',tran_date,
                                      'IN-',tran_date,
                                      'RI',tran_date,
                                      'RI-',tran_date,
                                      'RF',tran_date,
                                      'RF-',tran_date,NULL)           in_slip_date,
                     DECODE(tran_code,'MR',slip_no,
                                      'MR-',slip_no,
                                      'IN',slip_no,
                                      'IN-',slip_no,
                                      'RI',slip_no,
                                      'RI-',slip_no,
                                      'RF',slip_no,
                                      'RF-',slip_no,NULL)           in_slip_no,
                     DECODE(tran_code,'MR',tran_qty,
                                      'MR-',tran_qty*-1,
                                      'IN',tran_qty,
                                      'IN-',tran_qty*-1,
                                      'RI',tran_qty,
                                      'RI-',tran_qty*-1,
                                      'RF',tran_qty,
                                      'RF-',tran_qty*-1,0)           fgi_qty,
                     DECODE(tran_code,'MI',tran_date,
                                      'MI-',tran_date,
                                      'SF',tran_date,
                                      'SF-',tran_date,
                                      'SI',tran_date,
                                      'SI-',tran_date,
                                      'RS',tran_date,
                                      'RS-',tran_date,NULL)           out_slip_date,
                     DECODE(tran_code,'MI',slip_no,
                                      'MI-',slip_no,
                                      'SF',slip_no,
                                      'SF-',slip_no,
                                      'SI',slip_no,
                                      'SI-',slip_no,
                                      'RS',slip_no,
                                      'RS-',slip_no,NULL)             out_slip_no,
                     DECODE(tran_code,'MI',tran_qty,
                                      'MI-',tran_qty*-1,
                                      'SF',tran_qty,
                                      'SF-',tran_qty*-1,
                                      'SI',tran_qty,
                                      'SI-',tran_qty*-1,
                                      'RS',tran_qty,
                                      'RS-',tran_qty*-1,0)            fgo_qty,
                     DECODE(tran_code,'MI',X_OUT,
                                      'MI-',X_OUT*-1,
                                      'SF',X_OUT,
                                      'SF-',X_OUT*-1,
                                      'SI',X_OUT,
                                      'SI-',X_OUT*-1,
                                      'RS',X_OUT,
                                      'RS-',X_OUT*-1,0)            fgo_qty_X_OUT,
                     DECODE(tran_code,'SF',tran_date,
                                      'SF-',tran_date,
                                      'RF',tran_date,
                                      'RF-',tran_date,
                                      'RS',tran_date,
                                      'RS-',tran_date,NULL)           sf_date,
                     DECODE(tran_code,'SF', b.app_no,
                                      'SF-',b.app_no,
                                      'RF', b.app_no,
                                      'RF-',b.app_no,
                                      'RS', b.app_no,
                                      'RS-',b.app_no,NULL)            sf_app_no,
                     DECODE(B.APP_NO,NULL, NULL, B.NOTE4)             i_no,
                     DECODE(tran_code,'SF', b.tran_qty,
                                      'SF-',b.tran_qty*-1,
                                      'RF', b.tran_qty*-1,
                                      'RF-',b.tran_qty,
                                      'RS', b.tran_qty,
                                      'RS-',b.tran_qty*-1,0)          sf_qty,
                     DECODE(tran_code,'RF', b.tran_qty,
                                      'RF-',b.tran_qty*-1,0)          rf_qty,
                     DECODE(tran_code,'RF',tran_date,
                                      'RF-',tran_date,NULL)           rf_date,
                     DECODE(tran_code,'SF', NVL(b.X_OUT,0),
                                      'SF-',NVL(b.X_OUT,0)*-1,
                                      'RF', NVL(b.X_OUT,0)*-1,
                                      'RF-',NVL(b.X_OUT,0),
                                      'RS', NVL(b.X_OUT,0),
                                      'RS-',NVL(b.X_OUT,0)*-1,0)          sf_qty_X_OUT,
                     DECODE(tran_code,'SI',tran_date,
                                      'SI-',tran_date,
                                      'RI',tran_date,
                                      'RI-',tran_date,NULL)           si_date,
                     DECODE(tran_code,'SI', b.app_no,
                                      'SI-',b.app_no,
                                      'RI', b.app_no,
                                      'RI-',b.app_no,NULL)            si_app_no,
                     DECODE(tran_code,'SI', b.tran_qty,
                                      'SI-',b.tran_qty*-1,
                                      'RI', b.tran_qty*-1,
                                      'RI-',b.tran_qty,0)          si_qty,
                     DECODE(tran_code,'SI', b.X_OUT,
                                      'SI-',b.X_OUT*-1,
                                      'RI', b.X_OUT*-1,
                                      'RI-',b.X_OUT,0)          si_qty_X_OUT,
                     B.REMARK                                             remark
                FROM BND_TRANS b,BND_PRTMST c
               WHERE status = 'O'
                 AND b.prt_no = c.prt_no

;
 /
CREATE OR REPLACE VIEW BND_TXN_SUMMARY_VIEW ( PERIOD_ID, 
PRT_NO, CNT ) AS 
select period_id,prt_no,count(1)cnt
   from bnd_txn_view
  group by period_id,prt_no
;
 /
CREATE OR REPLACE VIEW BND_YES_OR_NO ( CODE, 
CODE_DESC ) AS 
SELECT 'Y' CODE,'YES' CODE_DESC FROM DUAL
 UNION ALL
 SELECT 'N','NO' FROM DUAL

;
 /
CREATE OR REPLACE VIEW DECIMAL_SITE_VIEW ( CODE, 
DESCR ) AS 
select 'A' CODE,'金額' DESCR from dual 
union 
select 'B' CODE,'BOM表單位用料' DESCR from dual 
union 
select 'C' code,'結算表使用數' DESCR from dual
;
 /
CREATE OR REPLACE VIEW FLOW_COMPARE_VIEW ( PRT_NO, 
BND_PERIOD, BND_BEG_QTY, BND_END_QTY, INV_YEAR, 
INV_PERIOD, INV_BEG_QTY, INV_END_QTY, D_BEG_QTY, 
D_END_QTY ) AS 
SELECT a.bp_prt_no,a.period_id,a.beg_qty,a.end_qty,
    b.yf_year,b.period,SUM(b.ptd_beg_qty),SUM(b.ptd_end_qty),
    (NVL(a.beg_qty,0)-NVL(SUM(b.ptd_beg_qty),0)),(NVL(a.end_qty,0)-NVL(SUM(b.ptd_end_qty),0))
   FROM BND_PRTMST_FLOW a,qoh_flow_m@ORA b
  WHERE a.bp_prt_no=b.prt_no(+)
    AND SUBSTR(a.period_id,1,2)=b.yf_year(+)
    AND SUBSTR(a.period_id,3,2)=b.period(+)
    AND a.bp_prt_no IN (SELECT prt_no FROM BND_PRTMST WHERE NVL(bnd_ctrl,'N')='Y')
  GROUP BY a.bp_prt_no,a.period_id,a.beg_qty,a.end_qty,b.yf_year,b.period
  ORDER BY a.period_id,a.bp_prt_no
;
 /
CREATE OR REPLACE VIEW GIB_ACCA_TYPE_PARA ( CODE, 
CODE_DESC ) AS 
SELECT 'SI' CODE,'內銷成品' CODE_DESC FROM DUAL
UNION ALL
SELECT 'SF' ,'外銷出口成品' FROM DUAL
UNION ALL
SELECT 'RI', '復運進口(課稅內銷)成品' FROM DUAL
UNION ALL
SELECT 'RF', '復運進口(外銷(含視同)出口)成品' FROM DUAL
UNION ALL
SELECT 'SC', '報廢成品' FROM DUAL

;
 /
CREATE OR REPLACE VIEW GIB_BOM_CVIEW ( PRT_F, 
SEQ, PRT_C, R_QTY, S_QTY, 
LAST_UPDATE_DATE, CHANGE_TYPE, EFFECTIVITY_DATE, DISABLE_DATE, 
ECO, SUB_YES_NO, COM_SEQ_ID, OLD_COM_SEQ_ID, 
BILL_SEQUENCE_ID, COMPONENT_SEQUENCE_ID, ORACLE_CHANGE_TYPE, TYPE
 ) AS 
SELECT /*+STAR*/ PRT_F  ,
       SEQ     ,
       PRT_C  ,
       R_QTY  ,
       S_QTY  ,
       LAST_UPDATE_DATE,
       'NEW' CHANGE_TYPE,
       EFFECTIVITY_DATE,
       DISABLE_DATE,
       ECO   ,
       SUB_YES_NO   ,
       COM_SEQ_ID   ,
       OLD_COM_SEQ_ID ,
       BILL_SEQUENCE_ID ,
       COMPONENT_SEQUENCE_ID  ,
       ORACLE_CHANGE_TYPE ,
       1 TYPE
 FROM GIB_BOM_VIEW,BND_PARAMETER
WHERE not exists (select '1' from bnd_bom_m where prt_no = prt_f)
  AND ID = 40
  AND TO_CHAR(LAST_UPDATE_DATE,'YYYYMMDD') > VALUE
UNION ALL
SELECT /*+STAR*/ PRT_F  ,
       SEQ     ,
       PRT_C  ,
       R_QTY  ,
       S_QTY  ,
       LAST_UPDATE_DATE,
       'ADD_ITEM' CHANGE_TYPE,
       EFFECTIVITY_DATE,
       DISABLE_DATE,
       ECO   ,
       SUB_YES_NO   ,
       COM_SEQ_ID   ,
       OLD_COM_SEQ_ID ,
       BILL_SEQUENCE_ID ,
       COMPONENT_SEQUENCE_ID  ,
        ORACLE_CHANGE_TYPE  ,
       1 TYPE
 FROM GIB_BOM_VIEW,BND_PARAMETER
 WHERE exists (select '1' from bnd_bom_m where prt_no = prt_f)
  AND NOT EXISTS (SELECT 'X' FROM BND_BOM_D
                    WHERE BG_PRT_NO = PRT_F
                      AND PRT_NO = PRT_C
                      AND BND_BOM_D.SEQ = GIB_BOM_VIEW.SEQ
                      AND NVL(USER_FLAG,'N') = 'N')
  AND ORACLE_CHANGE_TYPE = 'Add'
  AND ID = 40
  AND TO_CHAR(LAST_UPDATE_DATE,'YYYYMMDD') > VALUE
UNION ALL
SELECT /*+STAR*/ PRT_F  ,
       SEQ     ,
       PRT_C  ,
       R_QTY  ,
       S_QTY  ,
       LAST_UPDATE_DATE,
       'DEL_ITEM' CHANGE_TYPE,
       EFFECTIVITY_DATE,
       DISABLE_DATE,
       ECO   ,
       SUB_YES_NO   ,
       COM_SEQ_ID   ,
       OLD_COM_SEQ_ID ,
       BILL_SEQUENCE_ID ,
       COMPONENT_SEQUENCE_ID  ,
       ORACLE_CHANGE_TYPE ,
       1 TYPE
 FROM GIB_BOM_VIEW,BND_PARAMETER
 WHERE exists (select '1' from bnd_bom_m where prt_no = prt_f)
  AND  EXISTS (SELECT 'X' FROM BND_BOM_D
                    WHERE BG_PRT_NO = PRT_F
                      AND PRT_NO = PRT_C
                      AND BND_BOM_D.SEQ = GIB_BOM_VIEW.SEQ
                      AND BEG_DATE IS NOT NULL
                      AND END_DATE IS NULL
                      AND CHANGE_TYPE <> 'DEL_ITEM'
                      AND NVL(USER_FLAG,'N') = 'N')
  AND ORACLE_CHANGE_TYPE = 'Disable'
  AND ID = 40
  AND TO_CHAR(LAST_UPDATE_DATE,'YYYYMMDD') > VALUE
UNION ALL
SELECT /*+STAR*/ PRT_F  ,
       SEQ     ,
       PRT_C  ,
       R_QTY  ,
       S_QTY  ,
       LAST_UPDATE_DATE,
       'DIF_UPDATE_TIME' CHANGE_TYPE,
       EFFECTIVITY_DATE,
       DISABLE_DATE,
       ECO   ,
       SUB_YES_NO   ,
       COM_SEQ_ID   ,
       OLD_COM_SEQ_ID ,
       BILL_SEQUENCE_ID ,
       COMPONENT_SEQUENCE_ID  ,
       ORACLE_CHANGE_TYPE ,
       1 TYPE
 FROM GIB_BOM_VIEW,BND_PARAMETER
 WHERE exists (select '1' from bnd_bom_m where prt_no = prt_f)
  AND  EXISTS (SELECT 'X' FROM BND_BOM_D
                    WHERE BG_PRT_NO = PRT_F
                      AND PRT_NO = PRT_C
                      --AND BND_BOM_D.SEQ = GIB_BOM_VIEW.SEQ
                      AND BEG_DATE IS NOT NULL
                      AND END_DATE IS NULL
                      AND CHANGE_TYPE <> 'OLD_DIF_UPDATE_TIME'
                      AND BND_BOM_D.BEG_DATE < GIB_BOM_VIEW.EFFECTIVITY_DATE
                      AND NVL(USER_FLAG,'N') = 'N')
  AND ORACLE_CHANGE_TYPE = 'Change'
  AND ID = 40
  AND TO_CHAR(LAST_UPDATE_DATE,'YYYYMMDD') > VALUE
UNION ALL
SELECT /*+STAR*/ GIB_BOM_VIEW.PRT_F  ,
       SEQ     ,
       PRT_C  ,
       R_QTY  ,
       S_QTY  ,
       LAST_UPDATE_DATE,
       'NEW' CHANGE_TYPE,
       EFFECTIVITY_DATE,
       DISABLE_DATE,
       ECO   ,
       SUB_YES_NO   ,
       COM_SEQ_ID   ,
       OLD_COM_SEQ_ID ,
       BILL_SEQUENCE_ID ,
       COMPONENT_SEQUENCE_ID  ,
       ORACLE_CHANGE_TYPE,
       2 TYPE
 FROM GIB_BOM_VIEW,BND_PARAMETER,GIB_BOM_TEMP
WHERE not exists (select '1' from bnd_bom_m where prt_no = GIB_BOM_VIEW.prt_f)
  AND GIB_BOM_VIEW.PRT_F = GIB_BOM_TEMP.PRT_F
  AND ID = 40
  AND TO_CHAR(LAST_UPDATE_DATE,'YYYYMMDD') > VALUE
UNION ALL
SELECT /*+STAR*/ GIB_BOM_VIEW.PRT_F  ,
       SEQ     ,
       PRT_C  ,
       R_QTY  ,
       S_QTY  ,
       LAST_UPDATE_DATE,
       'ADD_ITEM' CHANGE_TYPE,
       EFFECTIVITY_DATE,
       DISABLE_DATE,
       ECO   ,
       SUB_YES_NO   ,
       COM_SEQ_ID   ,
       OLD_COM_SEQ_ID ,
       BILL_SEQUENCE_ID ,
       COMPONENT_SEQUENCE_ID  ,
       ORACLE_CHANGE_TYPE  ,
       2 TYPE
 FROM GIB_BOM_VIEW,BND_PARAMETER,GIB_BOM_TEMP
 WHERE exists (select '1' from bnd_bom_m where prt_no = GIB_BOM_VIEW.prt_f)
  AND NOT EXISTS (SELECT 'X' FROM BND_BOM_D
                    WHERE BG_PRT_NO = GIB_BOM_VIEW.PRT_F
                      AND PRT_NO = PRT_C
                      AND BND_BOM_D.SEQ = GIB_BOM_VIEW.SEQ
                      AND NVL(USER_FLAG,'N') = 'N')
  AND ORACLE_CHANGE_TYPE = 'Add'
  AND GIB_BOM_VIEW.PRT_F = GIB_BOM_TEMP.PRT_F
  AND ID = 40
  AND TO_CHAR(LAST_UPDATE_DATE,'YYYYMMDD') > VALUE
UNION ALL
SELECT /*+STAR*/ GIB_BOM_VIEW.PRT_F  ,
       SEQ     ,
       PRT_C  ,
       R_QTY  ,
       S_QTY  ,
       LAST_UPDATE_DATE,
       'DEL_ITEM' CHANGE_TYPE,
       EFFECTIVITY_DATE,
       DISABLE_DATE,
       ECO   ,
       SUB_YES_NO   ,
       COM_SEQ_ID   ,
       OLD_COM_SEQ_ID ,
       BILL_SEQUENCE_ID ,
       COMPONENT_SEQUENCE_ID  ,
       ORACLE_CHANGE_TYPE ,
       2 TYPE
 FROM GIB_BOM_VIEW,BND_PARAMETER,GIB_BOM_TEMP
 WHERE exists (select '1' from bnd_bom_m where prt_no = GIB_BOM_VIEW.prt_f)
  AND  EXISTS (SELECT 'X' FROM BND_BOM_D
                    WHERE BG_PRT_NO = GIB_BOM_VIEW.PRT_F
                      AND PRT_NO = PRT_C
                      AND BND_BOM_D.SEQ = GIB_BOM_VIEW.SEQ
                      AND BEG_DATE IS NOT NULL
                      AND END_DATE IS NULL
                      AND CHANGE_TYPE <> 'DEL_ITEM'
                      AND NVL(USER_FLAG,'N') = 'N')
  AND ORACLE_CHANGE_TYPE = 'Disable'
  AND GIB_BOM_VIEW.PRT_F = GIB_BOM_TEMP.PRT_F
  AND ID = 40
  AND TO_CHAR(LAST_UPDATE_DATE,'YYYYMMDD') > VALUE
UNION ALL
SELECT /*+STAR*/ GIB_BOM_VIEW.PRT_F  ,
       SEQ     ,
       PRT_C  ,
       R_QTY  ,
       S_QTY  ,
       LAST_UPDATE_DATE,
       'DIF_UPDATE_TIME' CHANGE_TYPE,
       EFFECTIVITY_DATE,
       DISABLE_DATE,
       ECO   ,
       SUB_YES_NO   ,
       COM_SEQ_ID   ,
       OLD_COM_SEQ_ID ,
       BILL_SEQUENCE_ID ,
       COMPONENT_SEQUENCE_ID  ,
       ORACLE_CHANGE_TYPE ,
       2 TYPE
 FROM GIB_BOM_VIEW,BND_PARAMETER,GIB_BOM_TEMP
 WHERE exists (select '1' from bnd_bom_m where prt_no = GIB_BOM_VIEW.prt_f)
  AND  EXISTS (SELECT 'X' FROM BND_BOM_D
                    WHERE BG_PRT_NO = GIB_BOM_VIEW.PRT_F
                      AND PRT_NO = PRT_C
                      --AND BND_BOM_D.SEQ = GIB_BOM_VIEW.SEQ
                      AND BEG_DATE IS NOT NULL
                      AND END_DATE IS NULL
                      AND CHANGE_TYPE <> 'OLD_DIF_UPDATE_TIME'
                      AND BND_BOM_D.BEG_DATE < GIB_BOM_VIEW.EFFECTIVITY_DATE
                      AND NVL(USER_FLAG,'N') = 'N')
  AND ORACLE_CHANGE_TYPE = 'Change'
  AND GIB_BOM_VIEW.PRT_F = GIB_BOM_TEMP.PRT_F
  AND ID = 40
  AND TO_CHAR(LAST_UPDATE_DATE,'YYYYMMDD') > VALUE
;
 /
CREATE OR REPLACE VIEW GIB_DIS_RMA_VIEW ( ORG_ID, 
ID, PACKING_NO, SO_NO, PACKING_LINE, 
TR_TYPE, TR_CODE, ORDER_ITEM, UNIT_PRICE, 
CURR_VAL, SUB_LOT, SHIPMENT_DATE, SEQ, 
SHIP_QTY, DEPT, BND_FLAG, APP_NO, 
INV_NO, I_NO, CUST_NO, SHIPTO_CUSTOMER_ID, 
LINE_SHIP_TO, LOCATION, CARRIER, CARRIER_NAME, 
PASS_GIB, PASS_WC, CONVERSION_RATE ) AS 
SELECT /*+RULE*/
        Mtt.ORGANIZATION_ID  ORG_ID,
        MTT.TRANSACTION_ID                        ID,
        MTT.TRANSACTION_ID/*substrb(TRANSACTION_REFERENCE,1,30)*/       PACKING_NO,
        ' '                                        SO_NO,
        1                                         PACKING_LINE,
        'I'                                       TR_TYPE,
        LPAD(to_char(MTT.TRANSACTION_TYPE_ID),3,'0')    TR_code ,
        substrb(MSI.SEGMENT1,1,30)                ORDER_ITEM ,
        OL.UNIT_SELLING_PRICE                     UNIT_PRICE,
        MTT.CURRENCY_CODE                           CURR_VAL,
        ' '                                       SUB_LOT,
        trunc(MTT.TRANSACTION_DATE)               SHIPMENT_DATE,
        '1000'                                    SEQ,
        decode(MTY.TRANSACTION_ACTION_ID,
               1,MTT.PRIMARY_QUANTITY*-1,2,MTT.PRIMARY_QUANTITY*-1,
               MTT.PRIMARY_QUANTITY)              SHIP_QTY,
        ' '                                       DEPT,
        'Y'                                       BND_FLAG,
        ' '                                       APP_NO,
        ' '                                       INV_NO,
        ' '                                       I_NO,
        GCV.CUST_CODE                                       CUST_NO,
        GCV.CUST_CODE                                       SHIPTO_CUSTOMER_ID,
        OL.SHIP_TO_ORG_ID                                       LINE_SHIP_TO,
        GCV.SHIP_TO_NAME                                       LOCATION,
        ' '                                       CARRIER,
        ' '                                       CARRIER_NAME,
        nvl(MTT.ATTRIBUTE2,'N')                   PASS_GIB,
        NVL(MTT.ATTRIBUTE3,'N')                   PASS_WC
        --,GET_CONVER_RATE@ORA(oh.TRANSACTIONAL_CURR_CODE,'TWD',MTT.TRANSACTION_DATE,OH.CONVERSION_TYPE_CODE,1) CONVERSION_RATE
         ,1
  FROM MTL_SYSTEM_ITEMS_B@ORA MSI,  --料號主檔
       MTL_MATERIAL_TRANSACTIONS@ORA MTT,--  庫存交易主檔
       MTL_TRANSACTION_TYPES@ORA MTY,    --交易型態
       MTL_SECONDARY_INVENTORIES@ORA MIVF,--倉庫設定主檔
       MTL_SECONDARY_INVENTORIES@ORA MIVT,
       OE_ORDER_LINES_ALL@ORA ol
       ,OE_ORDER_HEADERS_ALL@ORA oh
       ,Gib_Customer_v@ORA gcv
 WHERE MSI.ORGANIZATION_ID       =MTT.ORGANIZATION_ID
   AND MSI.INVENTORY_ITEM_ID     =MTT.INVENTORY_ITEM_ID
   AND MTY.TRANSACTION_TYPE_ID(+)=MTT.TRANSACTION_TYPE_ID
   AND MIVF.SECONDARY_INVENTORY_NAME(+)=MTT.SUBINVENTORY_CODE
   AND MIVT.SECONDARY_INVENTORY_NAME(+)=MTT.TRANSFER_SUBINVENTORY
   AND MIVF.ORGANIZATION_ID(+) =MTT.ORGANIZATION_ID
   AND MIVT.ORGANIZATION_ID(+)=MTT.TRANSFER_ORGANIZATION_ID
   AND nvl(MIVT.ATTRIBUTE3,'N')='N'
   --AND MIVF.ATTRIBUTE2 ='Y'
   AND MTT.TRANSACTION_TYPE_ID = 15
   AND MTT.TRX_SOURCE_LINE_ID = OL.LINE_ID
   and oh.HEADER_ID=ol.HEADER_ID
   AND OL.SHIP_TO_ORG_ID = GCV.SHIP_TO_USE_ID
;
 /
CREATE OR REPLACE VIEW GIB_DOMA_OUT ( PERIOD_ID, 
SHIP_TO_CUST, CUST_NAME, DEVICE_NO, CUST_DESC, 
PRT_EDESC, PRT_UOM, DECLATION, PACKING_NO, 
RLS_NO, RLS_DATE, REL_DATE, ORG_UNIT_PRICE, 
ISSUE_QTY, X_OUT, NET_WG, ORG_BND_AMT, 
ORG_DECLATION, ITEM_NO, BND_AMT, UNIT_PRICE
 ) AS 
SELECT A.PERIOD_ID,
       A.SHIP_TO_CUST,
         B.NAME CUST_NAME,    --客戶名稱
       A.DEVICE_NO,           --料號
        C.CUSTOMER_ITEM_NUMBER CUST_DESC,--客戶料號
        E.PRT_EDESC,          --名稱/規格
        E.PRT_UOM,            --單位
       A.DECLATION,           --報單號碼
       A.PACKING_NO,          --出貨單號
        F.RLS_NO RLS_NO,      --放行准單
        F.RLS_DATE RLS_DATE,  --出貨日期
       A.REL_DATE,
       A.ORG_UNIT_PRICE,      --原幣單價
       A.ISSUE_QTY,           --數量
       A.X_OUT,               --X_OUT
        (NVL(A.ISSUE_QTY,0)+NVL(A.X_OUT,0)) * NVL(E.NET_WT,0) NET_WG, --淨重
       A.ORG_BND_AMT,         --原幣總價
       A.ORG_DECLATION,       --原報單號碼
       A.ITEM_NO,             --項次
       A.BND_AMT,             --台幣總價
       A.UNIT_PRICE
  FROM BND_DIS_TRANSE A
      ,BND_CUSTS_M     B
      ,(SELECT C1.PRT,C2.CUSTOMER_ITEM_NUMBER
          FROM GIB_ITEM_V@ORA      C1
              ,CUST_PRT_NO_V@ORA  C2
         WHERE C1.INVENTORY_ITEM_ID = C2.INVENTORY_ITEM_ID) C
      ,BND_PRTMST     E
      ,(SELECT F2.RLS_INV,F1.RLS_NO,F1.RLS_DATE
          FROM BND_RLS        F1
              ,BND_RLS_D      F2
         WHERE F1.ID = F2.RLS_ID
           AND NVL(F1.VOID_FLAG,'N') = 'N'
           AND NVL(F1.NOPASS_FLAG,'N') = 'Y') F
 WHERE A.SHIP_TO_CUST = B.CUST_CODE(+)
   AND A.DEVICE_NO    = C.PRT(+)
   AND A.DEVICE_NO    = E.PRT_NO(+)
   AND A.PACKING_NO   = F.RLS_INV(+)
   AND A.APP_TYPE = 'D3'

;
 /
CREATE OR REPLACE VIEW GIB_DOMA_PARA_VIEW ( TYPE, 
V_DESC ) AS 
SELECT 'SF' TYPE,'出貨' V_DESC FROM DUAL
UNION ALL
SELECT 'RM' TYPE,'退貨' V_DESC FROM DUAL

;
 /
CREATE OR REPLACE VIEW GIB_SHIPMENT1_V ( ORG_ID, 
ID, PACKING_NO, SO_NO, PACKING_LINE, 
TR_TYPE, TR_CODE, ORDER_ITEM, UNIT_PRICE, 
CURR_VAL, SUB_LOT, SHIPMENT_DATE, SEQ, 
SHIP_QTY, DEPT, BND_FLAG, APP_NO, 
INV_NO, I_NO, CUST_NO, SHIPTO_CUSTOMER_ID, 
LINE_SHIP_TO, LOCATION, CARRIER, CARRIER_NAME, 
PASS_RLS, PASS_GIB, PASS_WC, CONVERSION_RATE
 ) AS 
Select wnd.ORGANIZATION_ID     org_id
       ,wdd.DELIVERY_DETAIL_ID  ID
       ,wnd.NAME               PACKING_NO
       ,wdd.SOURCE_HEADER_NUMBER So_NO
       ,to_number(wdd.SOURCE_LINE_NUMBER) PACKING_LINE
       ,'I'                   TR_TYPE
       ,'SF'                   TR_CODE--5
       ,NVL(SUBSTR(MSI.SEGMENT1,1,30),wdd.ITEM_DESCRIPTION)   ORDER_ITEM--msi.SEGMENT1           PRT
       ,OL.UNIT_SELLING_PRICE         UNIT_PRICE
       ,oh.TRANSACTIONAL_CURR_CODE  CURR_VAL
       ,wdd.LOT_NUMBER         sub_lot
       ,wnd.ULTIMATE_DROPOFF_DATE Shipment_DATE
       ,'1000'                        SEQ--10
       ,wdd.SHIPPED_QUANTITY    SHIP_QTY
       ,' '                        DEPT
       ,'Y'                       BND_FLAG
       ,' 'APP_NO
       ,' '                        INV_NO--15
       ,' '         I_NO
    ,gcv.CUST_CODE             CUST_NO
    ,wnd.CUSTOMER_ID           Shipto_Customer_Id
       ,to_char(SHIP_TO_SITE_USE_ID) line_Ship_To
    ,gcv.SHIP_TO_NAME          LOCATION
    ,' '     carrier
    ,' '     carrier_name
    ,nvl(wdd.ATTRIBUTE15,'N')   pass_rls
    ,nvl(wdd.ATTRIBUTE14,'N')   pass_gib
    ,nvl(wdd.ATTRIBUTE13,'N')   pass_wc
       --,GET_CONVER_RATE@ORA(oh.TRANSACTIONAL_CURR_CODE,'TWD',wnd.ULTIMATE_DROPOFF_DATE,OH.CONVERSION_TYPE_CODE,1) CONVERSION_RATE
    ,1
  from WSH_NEW_DELIVERIES@ORA wnd
       ,WSH_DELIVERY_ASSIGNMENTS@ORA wda
       ,WSH_DELIVERY_DETAILS@ORA wdd
       ,OE_ORDER_LINES_ALL@ORA ol
 ,OE_ORDER_HEADERS_ALL@ORA oh
 ,Gib_Customer_v@ORA gcv
       ,MTL_SYSTEM_ITEMS_B@ORA MSI
 where wnd.DELIVERY_ID=wda.DELIVERY_ID
   and wdd.DELIVERY_DETAIL_ID=wda.DELIVERY_DETAIL_ID
   and oh.HEADER_ID=wdd.SOURCE_HEADER_ID
   and ol.LINE_ID=wdd.SOURCE_LINE_ID
   and oh.HEADER_ID=ol.HEADER_ID
   and gcv.SHIP_TO_USE_ID=SHIP_TO_SITE_USE_ID
   AND WDD.INVENTORY_ITEM_ID = MSI.INVENTORY_ITEM_ID
   AND wnd.ORGANIZATION_ID = MSI.ORGANIZATION_ID
;
 /
CREATE OR REPLACE VIEW GIB_STK_TYPE_VIEW ( STK_TYPE, 
STK_DESC ) AS 
SELECT DISTINCT STK_TYPE,DECODE(STK_TYPE,'1','倉儲區','2','生產線',
                                         '3','待驗倉','4','廢品倉','5','外包廠商') STK_DESC
FROM BND_STOCK
UNION ALL
SELECT '%','全部' FROM DUAL
;
 /
CREATE OR REPLACE VIEW MACH_FU_TYPE ( TYPE_CODE, 
TYPE_DESC ) AS 
SELECT '%','全部' FROM dual
     UNION
     SELECT 'SC','報廢' FROM dual
     UNION
     SELECT 'FU','期滿除帳' FROM dual 
;
 /
CREATE OR REPLACE VIEW MACH_NO_V ( MACH_NO
 ) AS 
select DISTINCT MACH_NO FROM BND_MACH_SLIP
;
 /
CREATE OR REPLACE VIEW ONHAND_VIEW ( PRT, 
ONHAND ) AS 
SELECT A.PRT_NO ,NVL(B.BEG_qTY,0)
    FROM BND_PRTMST A,BND_PRTMST_BEG B
     WHERE A.PRT_NO = B.BP_PRT_NO(+)
       AND A.BND_CTRL = 'Y'
   MINUS
  SELECT A.PRT_NO ,NVL(B.BEG_qTY,0)
    FROM BND_PRTMST A,BND_PRTMST_BEG B
     WHERE A.PRT_NO = B.BP_PRT_NO
       AND A.BND_CTRL = 'Y'
;
 /
CREATE OR REPLACE VIEW PACK_TON_V ( DELIVERY_ID, 
ALL_TON ) AS 
SELECT DELIVERY_ID,SUM(NVL(CARTON_START,0) - NVL(CARTON_END,0)+1) ALL_TON
  FROM KSWSH_PACKING_LIST@ORA
  GROUP BY DELIVERY_ID

;
 /
CREATE OR REPLACE VIEW PRICE_VIEW ( PRT_NO, 
APP_NO, RLS_DATE, SLIP_DATE, BND_PRICE, 
BND_RATE, AMT, C_AMT ) AS 
SELECT prt_no,app_no,
       rls_date,tran_date,
       (nt_price)bnd_price,tax_rate,
       NVL(nt_price,0) * NVL(tax_rate,0) amt,
       NVL(nt_price,0) * DECODE(NVL(CURR_rate,0),0,1,NVL(CURR_rate,1),NVL(CURR_rate,1)) c_amt
  FROM BND_TRANS
 WHERE tran_code IN ('IN','IN-')
   AND status = 'O'
;
 /
CREATE OR REPLACE VIEW PRINTER_CENS ( HOST, 
REPORT_PROCESS ) AS 
select distinct Host, Report_process
 from printer_center

;
 /

CREATE OR REPLACE VIEW GIB_MTL_MATERIAL_TRANSACTIONS AS
SELECT * FROM GIB_MTL_MATERIAL_TRANSACTIONS@ORA;

CREATE OR REPLACE VIEW GIB_RCV_TRANSACTIONS AS
SELECT * FROM GIB_RCV_TRANSACTIONS@ORA;

CREATE OR REPLACE VIEW GIB_SO_PICKING_LINE_DETAILS1 AS
SELECT * FROM GIB_SO_PICKING_LINE_DETAILS1@ORA;

CREATE OR REPLACE VIEW GIB_SO_PICKING_LINE_DETAILS2 AS
SELECT * FROM GIB_SO_PICKING_LINE_DETAILS2@ORA;

CREATE OR REPLACE VIEW GIB_SO_PICKING_LINE_DETAILS3 AS
SELECT * FROM GIB_SO_PICKING_LINE_DETAILS3@ORA;

CREATE OR REPLACE VIEW GIB_OUT_TRANSACTIONS AS
SELECT * FROM GIB_OUT_TRANSACTIONS@ORA;

CREATE OR REPLACE VIEW GIB_RLS_TEMP ( PRT, 
PRT_UOM, SHIP_QTY, AMT, ID, 
PACKING_NO, PACKING_LINE, INV_NO, WO_NO, 
PRT_NO, UNIT_PRICE, EXCH_RATE, CURR_VAL, 
SHIPMENT_DATE, CUST_NO, SHIPTO_CUSTOMER_ID, LINE_SHIP_TO, 
LOCATION, PASS_RLS, APP_NO, NET_WEIGHT, 
GRS_WEIGHT, RLS_TYPE ) AS
SELECT B.PRT_NO||' : '||B.PRT_EDESC PRT,
       B.PRT_UOM,
       A.SHIP_QTY,
       ROUND(NVL(A.UNIT_PRICE,0) * NVL(A.SHIP_QTY,0)* NVL(CONVERSION_RATE,1)) AMT,
       A.ID,
       A.PACKING_NO,
       A.PACKING_LINE,
       A.PACKING_NO  INV_NO,
       ' ' WO_NO,
       B.PRT_NO,
       NVL(A.UNIT_PRICE,0) UNIT_PRICE,
       NVL(A.CONVERSION_RATE,1) EXCH_RATE,
       A.CURR_VAL,
       A.SHIPMENT_DATE,
       A.CUST_NO,
       A.SHIPTO_CUSTOMER_ID,
       A.LINE_SHIP_TO,
       A.LOCATION,
       A.PASS_RLS,
       A.APP_NO,
       TO_NUMBER(NULL),
       TO_NUMBER(NULL),
       '3' RLS_TYPE
  FROM GIB_SHIPMENT_V@ORA A,BND_PRTMST B
    WHERE A.ORDER_ITEM = B.PRT_NO  
      AND A.PASS_RLS = 'N'  
UNION ALL
--委外
SELECT B.PRT_NO||' : '||B.PRT_EDESC,
       B.PRT_UOM,
       A.TRAN_QTY,
       0,
       A.TXN_ID,
       A.SLIP_NO,
       A.SLIP_LINE,
       ' ',
       WO_NO,
       B.PRT_NO,
       0,
       0,
       ' ',
       A.TRAN_dATE,
       A.VENDOR_ID,
       A.VENDOR_ID,
       A.VENDOR_ID,
       C.ADDRESS_LINE1,
       DECODE(A.RLS_NO,NULL,'N','Y'),
       ' ',
        0,
        0,
       '4'       
  FROM GIB_WOOUT_TEMP@ORA A,BND_PRTMST B,BND_VENDOR C
    WHERE A.PRT_RAW = B.PRT_NO
      AND A.VENDOR_ID = C.CODE(+)
      AND DECODE(A.RLS_NO,NULL,'N','Y') = 'N'
UNION ALL
--部門領料
SELECT B.PRT_NO||' : '||B.PRT_EDESC,
       B.PRT_UOM,
       A.TXN_QTY,
       0,
       A.TXN_ID,
       A.SOURCE_NAME,
       A.SOURCE_ID,
       ' ',
       A.SLIP_NO_TRAN,
       B.PRT_NO,
       0,
       0,
       ' ',
       A.TXN_DATE,
       A.DEPT_CODE,
       A.DEPT_CODE,
       A.DEPT_CODE,
       A.DEPT_CODE,
       DECODE(A.RLS_NO,NULL,'N','Y'),
       ' ',
        0,
        0,
       '1' 
  FROM GIB_TRANSACTION_V@ORA A,BND_PRTMST B
    WHERE A.ITEM_NO = B.PRT_NO
      AND DECODE(A.RLS_NO,NULL,'N','Y') = 'N'
      AND A.TXN_CODE = 'DI';

CREATE OR REPLACE VIEW BND_RLS_TEMP ( PRT, 
PRT_UOM, SHIP_QTY, AMT, ID, 
PACKING_NO, PACKING_LINE, INV_NO, WO_NO, 
PRT_NO, UNIT_PRICE, EXCH_RATE, CURR_VAL, 
SHIPMENT_DATE, CUST_NO, SHIPTO_CUSTOMER_ID, LINE_SHIP_TO, 
LOCATION, PASS_RLS, APP_NO, NET_WEIGHT, 
GRS_WEIGHT, YEAR, RLS_TYPE ) AS SELECT PRT                   ,
       PRT_UOM               ,
       SHIP_QTY              ,
       AMT                   ,
       ID                    ,
       PACKING_NO            ,
       PACKING_LINE          ,
       INV_NO                ,
       WO_NO                 ,
       PRT_NO                ,
       UNIT_PRICE            ,
       EXCH_RATE             ,
       CURR_VAL              ,
       SHIPMENT_DATE         ,
       CUST_NO               ,
       SHIPTO_CUSTOMER_ID,
       LINE_SHIP_TO           ,
       LOCATION              ,
       PASS_RLS              ,
       APP_NO                ,
       NET_WEIGHT            ,
       GRS_WEIGHT            ,
       TO_NUMBER(NULL) YEAR  ,
       RLS_TYPE
  FROM GIB_RLS_tEMP
UNION ALL
SELECT A.MACH_NO||':'||A.MACH_DESC,
       A.MACH_UOM,
       A.TRAN_qTY,
       NVL(A.MACH_AMT,0),
       TO_CHAR(A.ID),
       A.MACH_NO,
       A.MACH_LINE,
       ' ' INV_NO,
       APP_NO WO_NO,
       A.MACH_NO,
       A.NT_PRICE,
       A.MACH_RATE,
       A.CURR_UOM,
       A.RLS_DATE,
       A.VENDOR_CODE,
       A.VENDOR_CODE,
       A.VENDOR_CODE,
       A.LOCATION,
       'N' PASS_RLS,
       A.APP_NO,
       TO_NUMBER(NULL),
       TO_NUMBER(NULL),
       TO_NUMBER(TO_CHAR(A.SLIP_DATE,'YYYY')) YEAR,
       '2'
  FROM BND_MACH_SLIP A,BND_TRAN_TYPE B
    WHERE A.STATUS <> 'C'
      AND A.MTRAN_TYPE = B.CODE
      AND B.A_OR_D > 0
      AND NVL(B.FLAG,'N') = 'Y';


ALTER TABLE BND_RLS  ADD (OUT_WHERE  VARCHAR2(50));    
ALTER TABLE BND_RLS  ADD (REMARKS    VARCHAR2(255));
ALTER TABLE BND_RLS  ADD (DELAY_FLAG VARCHAR2(10));
--IN_SC:園區內 --OUT_SC:園區外


ALTER TABLE BND_RLS_D ADD (TXN_ID         VARCHAR2(50),
                           RLS_SLIP_NO    VARCHAR2(50),
                           RLS_SLIP_LINE  NUMBER,
                           RLS_INV_NO     VARCHAR2(50),
                           RLS_WO_NO      VARCHAR2(50));

ALTER TABLE BND_RLS_D ADD (P_PRT_NO       VARCHAR2(50));

ALTER TABLE BND_REASON ADD(DISPLAY_AMT_FLAG  VARCHAR2(10));
ALTER TABLE BND_WO_TRAN  ADD(TXN_ID       VARCHAR2(50));

