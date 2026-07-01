CREATE OR REPLACE PACKAGE IMP_OTHERS IS
    Procedure Imp_VENDOR;
END;
/
CREATE OR REPLACE PACKAGE BODY IMP_OTHERS IS
  Procedure Imp_VENDOR is
    CURSOR C1 IS
      SELECT VENDOR_CODE            ,
             VENDOR_ID              ,
             VENDOR_NAME            ,
             VENDOR_TYPE            ,
             VENDOR_SITE_ID         ,
             VENDOR_SITE_CODE       ,
             VENDOR_SITE_NAME       ,
             COUNTY                 ,
             VAT_REGISTRATION_NUM,
             VAT_CODE               ,
             CITY                   ,
             AREA_CODE              ,
             PHONE                  ,
             COUNTRY                ,
             ADDRESS_LINE1          ,
             ADDRESS_LINE2          ,
             ADDRESS_LINE3
           FROM GIB_VENDOR_V@ORA
             WHERE (VENDOR_TYPE IN (SELECT VENDOR_TYPE FROM BND_VENDOR_TYPE) OR VENDOR_TYPE IS  NULL)
             /*  AND (VENDOR_ID,VENDOR_SITE_ID) NOT IN (SELECT A.PRE_ID,B.VENDOR_SITE_ID
                                                        FROM BND_VENDOR A,BND_VENDOR_D B
                                                          WHERE A.VENDOR_ID = B.VENDOR_ID);*/
                 AND VENDOR_CODE NOT IN (SELECT VENDOR_CODE FROM BND_VENDOR_D);
      V_KEY_ID  PLS_INTEGER;
  BEGIN
     FOR T1 IN C1 LOOP
       BEGIN
     	   SELECT VENDOR_ID INTO V_KEY_ID FROM BND_VENDOR
     	     WHERE CODE = T1.VENDOR_CODE;
       EXCEPTION WHEN OTHERS THEN NULL;
       END;
       IF V_KEY_ID IS NULL THEN
       	  BEGIN
       	    SELECT BND_VENDOR$VEDNOR_ID.NEXTVAL INTO V_KEY_ID FROM DUAL;
       	  END;
          BEGIN
       	    INSERT INTO BND_VENDOR(CODE                   ,
                                   NAME                   ,
                                   VENDOR_TYPE            ,
                                   COUNTY                 ,
                                   VAT_REGISTRATION_NUM,
                                   VAT_CODE               ,
                                   CITY                   ,
                                   AREA_CODE              ,
                                   PHONE                  ,
                                   COUNTRY                ,
                                   ADDRESS_LINE1          ,
                                   ADDRESS_LINE2          ,
                                   ADDRESS_LINE3          ,
                                   PRE_ID                 ,
                                   VENDOR_ID   )
                            VALUES(T1.VENDOR_CODE,
                                   T1.VENDOR_NAME,
                                   T1.VENDOR_TYPE,
                                   T1.COUNTY                 ,
                                   T1.VAT_REGISTRATION_NUM,
                                   T1.VAT_CODE               ,
                                   T1.CITY                   ,
                                   T1.AREA_CODE              ,
                                   T1.PHONE                  ,
                                   T1.COUNTRY                ,
                                   T1.ADDRESS_LINE1          ,
                                   T1.ADDRESS_LINE2          ,
                                   T1.ADDRESS_LINE3          ,
                                   NVL(T1.VENDOR_ID,V_KEY_ID)                 ,
                                   V_KEY_ID);
           END;
        END IF;
        BEGIN
        	INSERT INTO BND_VENDOR_D(VENDOR_ID              ,
                                  VENDOR_CODE            ,
                                  VENDOR_SITE_ID         ,
                                  VENDOR_SITE_CODE       ,
                                  VENDOR_SITE_NAME       ,
                                  COUNTY                 ,
                                  VAT_REGISTRATION_NUM,
                                  VAT_CODE               ,
                                  CITY                   ,
                                  AREA_CODE              ,
                                  PHONE                  ,
                                  COUNTRY                ,
                                  ADDRESS_LINE1          ,
                                  ADDRESS_LINE2          ,
                                  ADDRESS_LINE3  )
                           VALUES(V_KEY_ID,
                                  T1.VENDOR_CODE,
                                  T1.VENDOR_SITE_ID,
                                  T1.VENDOR_SITE_CODE,
                                  T1.VENDOR_SITE_NAME,
                                  T1.COUNTY,
                                  T1.VAT_REGISTRATION_NUM,
                                  T1.VAT_CODE,
                                  T1.CITY,
                                  T1.AREA_CODE,
                                  T1.PHONE,
                                  T1.COUNTRY,
                                  T1.ADDRESS_LINE1,
                                  T1.ADDRESS_LINE2,
                                  T1.ADDRESS_LINE3);
        END;
        V_KEY_ID := NULL;
      END LOOP;
      DBMS_STANDARD.COMMIT;
  END ;
END;
/

CREATE OR REPLACE PACKAGE         Itfc_Import is
  Procedure Imp_Inv(a_beg  date ,a_end date) ;
  Procedure Imp_Rcv(a_beg  date ,a_end date) ;
  Procedure Imp_Ship(a_beg  date ,a_end date) ;
  Procedure Rev_Inv(a_beg  date ,a_end date) ;
  Procedure Rev_Rcv(a_beg  date ,a_end date) ;
  Procedure Rev_Ship(a_beg  date ,a_end date) ;
  Procedure Imp_Distribution(a_beg  date ,a_end date) ;
  Procedure Rev_Distribution(a_beg  date ,a_end date) ;
  Procedure RMA_Distribution(a_beg  date ,a_end date) ;
  commit_cnt number:= Itfc_LookUp.GET_COMMIT_COUNT('TXN');
  v_org_id   number:= Bnd_lookUp.PARA(1,0);
END;
/
CREATE OR REPLACE PACKAGE BODY Itfc_Import IS
  Procedure Imp_Inv(a_beg  date ,a_end date) is
    Cursor R_Inv is
	  select ROW_ID             ,TXN_ID
            ,NO                 ,TXN_CODE
            ,ITEM_NO            ,TXN_DATE
            ,DECODE(B.UOM_RATE,NULL,TXN_QTY,0,TXN_qTY,1,TXN_QTY,TXN_QTY*UOM_RATE) TXN_QTY            ,TXN_TYPE_DESC
            ,REASON_CODE        ,SOURCE_NAME
            ,SOURCE_ID          ,WAREHOUSE
            ,WAREHOUSE_GIB      ,WAREHOUSE_DESC
            ,WAREHOUSE_TXN      ,WAREHOUSE_TXN_GIB
            ,WAREHOUSE_TXN_DESC ,CURRENCY_CODE
            ,EXCHANGE_RATE      ,PASS_GIB
            ,PASS_FLAG          ,STAUTS
            ,RECORD_TYPE
        from GIB_TRANSACTION_V@ORA a,BND_PRTMST B
       where trunc(TXN_DATE) between trunc(a_beg)
	                             and trunc(a_end)
	     and a.item_no = b.prt_no
	     and (b.bnd_ctrl = 'Y' or b.bg_group_prt is not null)
	     and PASS_GIB='N'
	     AND RTRIM(LTRIM(WAREHOUSE)) <> 'FB';
    v_cnt number:=0;
  Begin
    for a in R_Inv Loop
	    v_cnt := v_cnt+1;
	    Begin
		   insert into
		         BND_INV_TXN(ROW_ID
                            ,TXN_ID               ,NO
                            ,TXN_CODE             ,ITEM_NO
                            ,TXN_DATE             ,TXN_QTY
                            ,TXN_TYPE_DESC        ,REASON_CODE
                            ,SOURCE_NAME          ,SOURCE_ID
                            ,WAREHOUSE            ,WAREHOUSE_GIB
                            ,WAREHOUSE_DESC       ,WAREHOUSE_TXN
                            ,WAREHOUSE_TXN_GIB    ,WAREHOUSE_TXN_DESC
                            ,CURRENCY_CODE        ,EXCHANGE_RATE
                            ,PASS_GIB             ,PASS_FLAG
                            ,STAUTS               ,RECORD_TYPE
                            ,CREATE_USER          ,CREATE_DATE
                            ,MAINT_USER           ,MAINT_DATE)
		             values( a.ROW_ID
                            ,a.TXN_ID               ,a.txn_id--a.NO
                            ,a.TXN_CODE             ,a.ITEM_NO
                            ,a.TXN_DATE             ,a.TXN_QTY
                            ,a.TXN_TYPE_DESC        ,a.REASON_CODE
                            ,a.SOURCE_NAME          ,a.SOURCE_ID
                            ,a.WAREHOUSE            ,a.WAREHOUSE_GIB
                            ,a.WAREHOUSE_DESC       ,a.WAREHOUSE_TXN
                            ,a.WAREHOUSE_TXN_GIB    ,a.WAREHOUSE_TXN_DESC
                            ,a.CURRENCY_CODE        ,a.EXCHANGE_RATE
                            ,a.PASS_GIB             ,'N'
                            ,a.STAUTS               ,'T'
                            ,user                   ,sysdate
                            ,user                   ,sysdate) ;
						   Oracle_Itfc.UPDATE_PASS_TXN_FLAG(a.txn_id,'Y');
		End;
		if mod(v_cnt,commit_cnt)=0 then
		   DBMS_STANDARD.COMMIT;
		end if;
	end loop;
	DBMS_STANDARD.COMMIT;
  End;
  ---=================================================================================
  Procedure Imp_Rcv(a_beg  date ,a_end date) is
    Cursor R_Rcv is
	  select ROW_ID         ,TXN_ID
            ,RCV_NO         ,RCV_LINE
            ,TXN_CODE       ,a.PRT_NO
            ,DECODE(B.UOM_RATE,NULL,UNIT_PRICE,0,UNIT_PRICE,1,UNIT_PRICE,UNIT_PRICE/B.UOM_RATE) UNIT_PRICE     ,TXN_DATE
            ,DECODE(B.UOM_RATE,NULL,TXN_QTY,0,TXN_qTY,1,TXN_QTY,TXN_QTY*UOM_RATE) TXN_QTY        ,DEPT_CODE
            ,GIB_TYPE       ,VENDOR_NAME
            ,CURRENCY_CODE  ,EXCH_RATE
            ,a.NT_PRICE       ,NT_AMOUNT
            ,PASS_GIB       ,PASS_FLAG
            ,STAUTS         ,RECORD_TYPE
			,BOND_NO
        from GIB_RCV_TXN_V@ORA a,bnd_prtmst b
       where trunc(TXN_DATE) between trunc(a_beg)
	                             and trunc(a_end)
	     and a.prt_no = b.prt_no
	     and (b.bnd_ctrl = 'Y' or b.bg_group_prt is not null)
	     and PASS_GIB='N';
    v_cnt number:=0;
  Begin
    for a in R_Rcv Loop
	    v_cnt := v_cnt+1;
	    Begin
		   insert into
		         BND_RCV_TXN(ROW_ID
                            ,TXN_ID         ,RCV_NO
                            ,RCV_LINE       ,TXN_CODE
                            ,PRT_NO         ,UNIT_PRICE
                            ,TXN_DATE       ,TXN_QTY
                            ,DEPT_CODE      ,GIB_TYPE
                            ,VENDOR_NAME    ,CURRENCY_CODE
                            ,EXCH_RATE      ,NT_PRICE
                            ,NT_AMOUNT      ,PASS_GIB
                            ,PASS_FLAG      ,STAUTS
                            ,RECORD_TYPE    ,CREATE_USER
                            ,CREATE_DATE    ,MAINT_USER
                            ,MAINT_DATE     ,BOND_NO)
		             values( a.ROW_ID
                            ,a.TXN_ID         ,a.txn_id--a.RCV_NO
                            ,a.RCV_LINE       ,a.TXN_CODE
                            ,a.PRT_NO         ,a.UNIT_PRICE
                            ,a.TXN_DATE       ,a.TXN_QTY
                            ,a.DEPT_CODE      ,a.GIB_TYPE
                            ,a.VENDOR_NAME    ,a.CURRENCY_CODE
                            ,a.EXCH_RATE      ,a.NT_PRICE
                            ,a.NT_AMOUNT      ,a.PASS_GIB
                            ,'N'              ,a.STAUTS
                            ,'T'              ,user
                            ,sysdate          ,user
                            ,sysdate          ,a.bond_no) ;
							Oracle_Itfc.UPDATE_PASS_RCV_FLAG(a.txn_id,'Y');
		End;
		if mod(v_cnt,commit_cnt)=0 then
		   DBMS_STANDARD.COMMIT;
		end if;
	end loop;
	DBMS_STANDARD.COMMIT;
  End;
  ---=================================================================================
  Procedure Imp_Ship(a_beg  date ,a_end date) is
     Cursor R_Ship  is
       select ORG_ID  ,
       ID                  ,
       PACKING_NO           ,
       SO_NO                 ,
       PACKING_LINE           ,
       TR_TYPE                ,
       TR_CODE                ,
       ORDER_ITEM             ,
       DECODE(B.UOM_RATE,NULL,UNIT_PRICE,0,UNIT_PRICE,1,UNIT_PRICE,UNIT_PRICE/B.UOM_RATE) UNIT_PRICE             ,
       CURR_VAL               ,
       SUB_LOT                ,
       SHIPMENT_DATE          ,
       SEQ                    ,
       DECODE(B.UOM_RATE,NULL,SHIP_QTY,0,SHIP_QTY,1,SHIP_QTY,SHIP_QTY*UOM_RATE) SHIP_QTY               ,
       B.BND_CTRL BND_FLAG    ,
       CUST_NO                ,
       SHIPTO_CUSTOMER_ID,
       LINE_SHIP_TO       ,
       LOCATION            ,
       PASS_RLS             ,
       PASS_GIB              ,
       PASS_WC               ,
       CONVERSION_RATE       ,
	   BOND_NO
       from GIB_SHIPMENT1_V@ORA a,bnd_prtmst b
       where trunc(SHIPMENT_DATE) between trunc(a_beg)
	                             and trunc(a_end)
	     and a.order_item = b.prt_no
	     and (b.bnd_ctrl = 'Y' or b.bg_group_prt is not null)
	     and PASS_GIB='N';
    v_cnt number:=0;
    V_X_OUT  NUMBER;
    V_BND_TRAN_TYPE_CODE   BND_TRAN_TYPE.CODE%TYPE;
  Begin
    for a in R_Ship Loop
	    v_cnt := v_cnt+1;
      BEGIN
    	  SELECT DECODE(MAX(EXPORT_TYPE),'I','SI','SF') INTO V_BND_TRAN_TYPE_CODE FROM BND_CUSTS
          WHERE HEAD_CUSTS_CODE =  LTRIM(RTRIM(A.SHIPTO_CUSTOMER_ID))
            AND CODE    = LTRIM(RTRIM(A.LINE_SHIP_TO));
      EXCEPTION WHEN OTHERS THEN NULL;
      END;
	   IF A.PACKING_NO IS NOT NULL AND A.ORDER_ITEM IS NOT NULL THEN
     	DECLARE
	      CURSOR C1 IS
	      select PACKING_NO,ORDER_ITEM,MAX(ID) ID
          from GIB_SHIPMENT1_V@ORA a1,bnd_prtmst b
            where trunc(SHIPMENT_DATE) between trunc(a_beg) and trunc(a_end)
	            and a1.order_item = b.prt_no
	              and (b.bnd_ctrl = 'Y' or b.bg_group_prt is not null)
	                and A1.PASS_GIB='N'
	                AND A1.PACKING_NO = A.PACKING_NO
	                AND A1.ORDER_ITEM = A.ORDER_ITEM
	            GROUP BY PACKING_NO,ORDER_ITEM;
     	BEGIN
     	 V_X_OUT := NULL;
	     FOR T1 IN C1 LOOP
            BEGIN
  	         SELECT SUM(NVL(X_OUT,0)) INTO V_X_OUT
  	          FROM BND_RLS_SHIPMENT_X_OUT_V
  	          	  WHERE DELIVERY_ID = T1.PACKING_NO
  	          	     AND SEGMENT1 = T1.ORDER_ITEM
  	          	     AND A.ID = T1.ID;
  	        EXCEPTION WHEN OTHERS THEN NULL;
  	        END;
      	END LOOP;
	    END;
	   ELSE
	    	V_X_OUT := NULL;
     END IF;
	    Begin
		   insert into
		         BND_SHIP_TXN(ORG_ID       ,ID
                            ,PACKING_NO   ,SO_NO
                            ,PACKING_LINE ,TR_TYPE
                            ,TR_CODE      ,ORDER_ITEM
                            ,UNIT_PRICE   ,CURR_VAL
                            ,SUB_LOT      ,SHIPMENT_DATE
                            ,SEQ          ,SHIP_QTY
                            ,BND_FLAG
                            ,CUST_NO
                            ,SHIPTO_CUSTOMER_ID,LINE_SHIP_TO
                            ,LOCATION     ,PASS_RLS
                            ,PASS_GIB     ,PASS_WC
							              ,RECORD_TYPE  ,CREATE_USER
						              	,CREATE_DATE  ,MAINT_USER
						              	,MAINT_DATE   ,PASS_FLAG
						              	,EXCH_RATE    ,X_OUT
						              	,NT_PRICE     ,NT_AMOUNT
										,BOND_NO)
		             values( a.ORG_ID       ,a.ID
                            ,a.PACKING_NO   ,a.SO_NO
                            ,a.PACKING_LINE ,a.TR_TYPE
                            ,NVL(V_BND_TRAN_TYPE_CODE,a.TR_CODE)      ,a.ORDER_ITEM
                            ,a.UNIT_PRICE   ,a.CURR_VAL
                            ,a.SUB_LOT      ,a.SHIPMENT_DATE
                            ,a.SEQ          ,a.SHIP_QTY
                            ,a.BND_FLAG
                            ,a.CUST_NO
                            ,a.SHIPTO_CUSTOMER_ID,a.LINE_SHIP_TO
                            ,a.LOCATION     ,a.PASS_RLS
                            ,a.PASS_GIB     ,a.PASS_WC
                            ,'T'            ,user
                            ,sysdate        ,user
                            ,sysdate        ,'N'
                            ,A.CONVERSION_RATE,V_X_OUT,
                             NVL(A.CONVERSION_RATE,0)*NVL(A.UNIT_PRICE,0),NVL(A.CONVERSION_RATE,0)*NVL(A.UNIT_PRICE,0)*NVL(A.SHIP_QTY,0)
							,a.bond_no) ;
							Oracle_Itfc.UPDATE_PASS_FG_FLAG(a.id,'Y');
	    End;
		if mod(v_cnt,commit_cnt)=0 then
		   DBMS_STANDARD.COMMIT;
		end if;
	end loop;
	DBMS_STANDARD.COMMIT;
  End;
  ---=========================================
  Procedure Imp_Distribution(a_beg  date ,a_end date) is
     Cursor R_Ship  is
       select ORG_ID  ,
       ID                  ,
       PACKING_NO           ,
       SO_NO                 ,
       PACKING_LINE           ,
       TR_TYPE                ,
       TR_CODE                ,
       ORDER_ITEM             ,
       UNIT_PRICE             ,
       CURR_VAL               ,
       SUB_LOT                ,
       SHIPMENT_DATE          ,
       SEQ                    ,
       SHIP_QTY               ,
       BND_FLAG               ,
       CUST_NO                ,
       SHIPTO_CUSTOMER_ID,
       LINE_SHIP_TO       ,
       LOCATION            ,
       PASS_RLS             ,
       PASS_GIB              ,
       PASS_WC,
       CONVERSION_RATE
       from GIB_SHIPMENT1_V@ORA
       where trunc(SHIPMENT_DATE) between trunc(a_beg)
	                             and trunc(a_end)
	     and PASS_WC='N'
	      AND ORDER_ITEM IN (SELECT PRT_NO FROM BND_PRTMST
          WHERE BND_PRTMST.PRT_NO = ORDER_ITEM)
            AND (SHIPTO_CUSTOMER_ID,LOCATION ) IN (SELECT HEAD_CUSTS_CODE,NAME FROM BND_CUSTS
                                           WHERE NVL(SHIP_CENTER_FLAG,'N') = 'Y');
    v_cnt number:=0;
	v_d2   varchar2(30);
	v_d3   varchar2(30);
	CURSOR C_IMPORT_ACCOUNT IS
      SELECT 'I' V_TYPE FROM DUAL
      UNION ALL
      SELECT 'O' V_TYPE FROM BND_PARAMETER
        WHERE ID = 1133
         AND VALUE = 'IMPORT';
  Begin
    for a in R_Ship Loop
	    v_cnt := v_cnt+1;
		v_d2 :=Get_Slip_No('D2',sysdate,'Y');
		v_d3 :=Get_Slip_No('D3',sysdate,'Y');
		FOR T1 IN C_IMPORT_ACCOUNT LOOP
		Begin
		   insert into
		    BND_DIS_TEMP(TXN_ID                    ,                        ORG_ID ,
                        SO_NO                  ,                        CUST_NO                ,
                        SHIPMENT_DATE          ,                        SHIP_QTY               ,
                        ORDER_ITEM             ,                        PROD_CODE              ,
                        TRAN_CODE              ,                        PACKING_NO             ,
                        PACKING_LINE           ,                        SHIP_TXN_ID            ,
                        SHIP_TO                ,                        UNIT_PRICE             ,
                        APPLICATION_NO_TEMP    ,                        APPLICATION_NO_WH      ,
                        SHIPPING_CENTER_CODE   ,                        NET_WEIGHT             ,
                        GROSS_WEIGHT           ,                        CUST_LOT               ,
                        MAINT_DATE             ,                        MAINT_USER             ,
                        CREATE_DATE            ,                        CREATE_USER            ,
                        RECORD_TYPE            ,                        TRAN_FLAG,
                        SHIP_TO_DESC,
                        CONVERSION_RATE,
                        CURR_CODE ,
                        ORG_UNIT_PRICE,
                        ORG_DIS_AMT,
                        DIS_AMT,                                       TRAN_TYPE)
		             values(BND_DIS_ITFC_SEQ.NEXTVAL,                      a.ORG_ID ,
                        a.SO_NO                  ,                        a.CUST_NO                ,
                        a.SHIPMENT_DATE          ,                        a.SHIP_QTY               ,
                        a.ORDER_ITEM             ,                        a.ORDER_ITEM              ,
                        NVL(T1.V_TYPE,a.TR_TYPE)              ,                        a.PACKING_NO             ,
                        a.PACKING_LINE           ,                        a.ID            ,
                        a.LINE_SHIP_TO            ,                 a.UNIT_PRICE*NVL(A.CONVERSION_RATE,1),
                        DECODE(T1.V_TYPE,'I',v_D2,'O',V_D3)    ,             DECODE(T1.V_TYPE,'I',v_D3,'O',V_D2)      ,
                        '1'  ,                        0            ,
                        0          ,                        a.Sub_LOT               ,
                        sysdate             ,                        user             ,
                        sysdate            ,                        user            ,
                        'T'                , 'N',
                        A.LOCATION,
                        A.CONVERSION_RATE,
                        A.CURR_VAL,
                        A.UNIT_PRICE,
                         a.UNIT_PRICE*A.SHIP_QTY,
                        ROUND(A.UNIT_PRICE*A.SHIP_QTY*NVL(A.CONVERSION_RATE,1)),'SF');
            IF T1.V_TYPE = 'I' THEN
							Oracle_Itfc.UPDATE_PASS_WH_FLAG(a.id,'Y');
						END IF;
	   	End;
		END LOOP;
		if mod(v_cnt,commit_cnt)=0 then
		   DBMS_STANDARD.COMMIT;
		end if;
	end loop;
	DBMS_STANDARD.COMMIT;
  End;
  --===========================================
    Procedure RMA_Distribution(a_beg  date ,a_end date) is
     Cursor R_Ship  is
       select ORG_ID  ,
       ID                  ,
       PACKING_NO           ,
       SO_NO                 ,
       PACKING_LINE           ,
       TR_TYPE                ,
       TR_CODE                ,
       ORDER_ITEM             ,
       UNIT_PRICE             ,
       CURR_VAL               ,
       SUB_LOT                ,
       SHIPMENT_DATE          ,
       SEQ                    ,
       SHIP_QTY               ,
       BND_FLAG               ,
       CUST_NO                ,
       SHIPTO_CUSTOMER_ID,
       LINE_SHIP_TO       ,
       LOCATION            ,
       PASS_GIB              ,
       PASS_WC,
       CONVERSION_RATE
       from GIB_DIS_RMA_VIEW
       where trunc(SHIPMENT_DATE) between trunc(a_beg)
	                             and trunc(a_end)
	     and PASS_WC='N'
	      AND ORDER_ITEM IN (SELECT PRT_NO FROM BND_PRTMST
          WHERE BND_PRTMST.PRT_NO = ORDER_ITEM)
            AND (SHIPTO_CUSTOMER_ID,LOCATION ) IN (SELECT HEAD_CUSTS_CODE,NAME FROM BND_CUSTS
                                           WHERE NVL(SHIP_CENTER_FLAG,'N') = 'Y');
    v_cnt number:=0;
	v_d2   varchar2(30);
	v_d3   varchar2(30);
	CURSOR C_IMPORT_ACCOUNT IS
      SELECT 'I' V_TYPE FROM DUAL
      UNION ALL
      SELECT 'O' V_TYPE FROM BND_PARAMETER
        WHERE ID = 1134
         AND VALUE = 'IMPORT';
  Begin
    for a in R_Ship Loop
	    v_cnt := v_cnt+1;
		v_d2 :=Get_Slip_No('D2',sysdate,'Y');
		v_d3 :=Get_Slip_No('D3',sysdate,'Y');
		FOR T1 IN C_IMPORT_ACCOUNT LOOP
		Begin
		   insert into
		    BND_DIS_TEMP(TXN_ID                    ,                        ORG_ID ,
                        SO_NO                  ,                        CUST_NO                ,
                        SHIPMENT_DATE          ,                        SHIP_QTY               ,
                        ORDER_ITEM             ,                        PROD_CODE              ,
                        TRAN_CODE              ,                        PACKING_NO             ,
                        PACKING_LINE           ,                        SHIP_TXN_ID            ,
                        SHIP_TO                ,                        UNIT_PRICE             ,
                        APPLICATION_NO_TEMP    ,                        APPLICATION_NO_WH      ,
                        SHIPPING_CENTER_CODE   ,                        NET_WEIGHT             ,
                        GROSS_WEIGHT           ,                        CUST_LOT               ,
                        MAINT_DATE             ,                        MAINT_USER             ,
                        CREATE_DATE            ,                        CREATE_USER            ,
                        RECORD_TYPE            ,                        TRAN_FLAG,
                        SHIP_TO_DESC,
                        CONVERSION_RATE,
                        CURR_CODE ,
                        ORG_UNIT_PRICE,
                        ORG_DIS_AMT,
                        DIS_AMT,                                       TRAN_TYPE)
		             values(BND_DIS_ITFC_SEQ.NEXTVAL,                      a.ORG_ID ,
                        a.SO_NO                  ,                        a.CUST_NO                ,
                        a.SHIPMENT_DATE          ,                        a.SHIP_QTY               ,
                        a.ORDER_ITEM             ,                        a.ORDER_ITEM              ,
                        NVL(T1.V_TYPE,a.TR_TYPE)              ,                        a.PACKING_NO             ,
                        a.PACKING_LINE           ,                        a.ID            ,
                        a.LINE_SHIP_TO            ,                 a.UNIT_PRICE*NVL(A.CONVERSION_RATE,1),
                        DECODE(T1.V_TYPE,'I',v_D2,'O',V_D3)    ,             DECODE(T1.V_TYPE,'I',v_D3,'O',V_D2)      ,
                        '1'  ,                        0            ,
                        0          ,                        a.Sub_LOT               ,
                        sysdate             ,                        user             ,
                        sysdate            ,                        user            ,
                        'T'                , 'N',
                        A.LOCATION,
                        A.CONVERSION_RATE,
                        A.CURR_VAL,
                        A.UNIT_PRICE,
                         a.UNIT_PRICE*A.SHIP_QTY,
                         A.UNIT_PRICE*A.SHIP_QTY*NVL(A.CONVERSION_RATE,1),'RM');
            IF T1.V_TYPE = 'I' THEN
							Oracle_Itfc.UPDATE_PASS_RMA_FLAG(a.id,'Y');
						END IF;
	   	End;
		END LOOP;
		if mod(v_cnt,commit_cnt)=0 then
		   DBMS_STANDARD.COMMIT;
		end if;
	end loop;
	DBMS_STANDARD.COMMIT;
  End;
  ---=========================================
  Procedure Rev_Inv(a_beg  date ,a_end date) is
    Cursor R_Inv is
	  select Txn_Id
	    from Bnd_Inv_Txn
       where trunc(TXN_DATE) between trunc(a_beg)
	                             and trunc(a_end)
	     and Pass_Flag<> 'Y';
  Begin
	  For a in R_Inv Loop
	      Oracle_Itfc.UPDATE_PASS_TXN_FLAG(a.txn_id,'N');
	      delete bnd_inv_txn where txn_id = a.txn_id;
	  End loop;
	  DBMS_STANDARD.COMMIT;
  End ;
   ---=========================================
  Procedure Rev_Rcv(a_beg  date ,a_end date) is
    Cursor R_Rcv is
	  select Txn_Id
	    from Bnd_Rcv_Txn
       where trunc(TXN_DATE) between trunc(a_beg)
	                             and trunc(a_end)
	     and Pass_Flag<> 'Y';
  Begin
	  For a in R_Rcv Loop
	      Oracle_Itfc.UPDATE_PASS_RCV_FLAG(a.txn_id,'N');
	      delete bnd_rcv_txn where txn_id = a.txn_id;
	  End loop;
	  DBMS_STANDARD.COMMIT;
  End ;
    ---=========================================
  Procedure Rev_Ship(a_beg  date ,a_end date) is
    Cursor R_Ship is
	  select Id
	    from Bnd_Ship_Txn
       where trunc(SHIPMENT_DATE) between trunc(a_beg)
	                             and trunc(a_end)
	     and Pass_Flag<> 'Y';
  Begin
	  For a in R_Ship Loop
	      Oracle_Itfc.UPDATE_PASS_FG_FLAG(a.id,'N');
	      delete bnd_ship_txn where id = a.id;
	  End loop;
	  DBMS_STANDARD.COMMIT;
  End ;
    ---=========================================
  Procedure Rev_Distribution(a_beg  date ,a_end date) is
    Cursor R_Ship is
	  select Ship_Txn_Id id
	    from Bnd_Dis_Temp
       where trunc(SHIPMENT_DATE) between trunc(a_beg)
	                             and trunc(a_end)
	     and Tran_Flag<> 'Y';
  Begin
	  For a in R_Ship Loop
	      Oracle_Itfc.UPDATE_PASS_WH_FLAG(a.id,'N');
	  End loop;
	  DBMS_STANDARD.COMMIT;
  End ;
END;
/
CREATE OR REPLACE PACKAGE         Oracle_Itfc IS
  /*標記已立黃卡或已銷黃卡       --包裝單號       --包裝項次*/
  Procedure Update_Pass_Out_Flag(a_pk_no varchar2,a_pk_line number,a_flag varchar2);
  /*標記已立成品月報            --包裝單號       --包裝項次*/
  Procedure Update_Pass_Fg_Flag(a_id varchar2,a_flag varchar2);
  /*標記已寫入發貨中心          --包裝單號       --包裝項次*/
  Procedure Update_Pass_WH_Flag(a_id varchar2,a_flag varchar2);
  /*標記一般進出存交易已立保稅*/
  Procedure Update_Pass_Txn_flag(a_id    varchar2,a_flag varchar2);
  /*標記收料交易已立保稅*/
  Procedure Update_Pass_Rcv_flag(a_id    varchar2,a_flag varchar2);
  /*標記出貨放行旗標*/
  Procedure Update_Pass_rls_flag(a_pk_no    varchar2,a_flag varchar2);
    /*標記一般退貨交易已入發貨中心*/
  Procedure Update_Pass_RMA_flag(a_id    number,a_flag varchar2);
END;
/
CREATE OR REPLACE PACKAGE BODY         Oracle_Itfc IS
  /*標記已立黃卡或已銷黃卡*/
  Procedure Update_Pass_Out_Flag(a_pk_no varchar2,a_pk_line number,a_flag varchar2) is
  Begin
            null;
  End Update_Pass_Out_Flag;
  ------------------------
  /*標記已立成品出貨*/
  Procedure Update_Pass_Fg_Flag(a_id varchar2,a_flag varchar2) is
  Begin
    /* Update WSH_DELIVERY_DETAILS@ORA set ATTRIBUTE14=a_flag
      where DELIVERY_DETAIL_ID=(Select DELIVERY_DETAIL_ID
	                              from WSH_DELIVERY_ASSIGNMENTS@ORA wda,
								       WSH_NEW_DELIVERIES@ORA wnd
							     where wnd.DELIVERY_ID=wda.DELIVERY_ID
								   and wnd.NAME=a_pk_no)
        and SOURCE_LINE_NUMBER=a_pk_line;*/
     Update WSH_DELIVERY_DETAILS@ORA set ATTRIBUTE14=a_flag
      where DELIVERY_DETAIL_ID=a_id;
  End Update_Pass_Fg_Flag;
  ------------------------
  /*標記已寫入發貨中心*/
  Procedure Update_Pass_WH_Flag(a_id varchar2,a_flag varchar2)is
  Begin
     Update WSH_DELIVERY_DETAILS@ORA set ATTRIBUTE13=a_flag
      where DELIVERY_DETAIL_ID=a_id;
  End Update_Pass_WH_Flag;
---------------------------------------
  /*標記一般進出存交易已立保稅*/
  Procedure Update_Pass_Txn_flag(a_id    varchar2,a_flag varchar2) is
  Begin
     Update Mtl_Material_Transactions@ORA set Attribute2 = a_flag where Transaction_Id=a_id;
  End Update_Pass_Txn_flag;
-------------------------------------
  /*標記收料交易已立保稅*/
  /*ATTRIBUTE2 改成 T.ATTRIBUTE14 (T.ATTRIBUTE2不能使用)*/
  Procedure Update_Pass_Rcv_flag(a_id    varchar2,a_flag varchar2) is
  Begin
     Update Rcv_Transactions@ORA set Attribute15 = a_flag where Transaction_Id=a_id;
  End Update_Pass_Rcv_flag;
--------------------------------------
  /*標記出貨放行旗標*/
  Procedure Update_Pass_rls_flag(a_pk_no  in varchar2,a_flag varchar2) is
  Begin
     Update WSH_DELIVERY_DETAILS@ORA set ATTRIBUTE15=a_flag
      where DELIVERY_DETAIL_ID in (Select DELIVERY_DETAIL_ID
	                              from WSH_DELIVERY_ASSIGNMENTS@ORA wda,
								       WSH_NEW_DELIVERIES@ORA wnd
							     where wnd.DELIVERY_ID=wda.DELIVERY_ID
								   and wnd.NAME=a_pk_no);
  End;
  -----------------------------------
    Procedure Update_Pass_RMA_flag(a_id    number,a_flag varchar2) is
  Begin
     Update Mtl_Material_Transactions@ORA set Attribute3 = a_flag where Transaction_Id=a_id;
  End Update_Pass_RMA_flag;
END;
/

------------------------------------------------------------------
CREATE OR REPLACE VIEW FLOW_COMPARE_VIEW ( PRT_NO, 
BND_PERIOD, BND_BEG_QTY, BND_END_QTY, INV_YEAR, 
INV_PERIOD, INV_BEG_QTY, INV_END_QTY, D_BEG_QTY, 
D_END_QTY ) AS SELECT a.bp_prt_no,a.period_id,NVL(a.beg_qty,0),NVL(a.end_qty,0),
   b.yf_year,b.period,SUM(b.ptd_beg_qty),SUM(b.ptd_end_qty),
   (NVL(a.beg_qty,0)-NVL(SUM(b.ptd_beg_qty),0)),(NVL(a.end_qty,0)-NVL(SUM(b.ptd_end_qty),0))
  FROM BND_PRTMST_FLOW a,qoh_flow_m@ORA b
 WHERE a.bp_prt_no=b.prt_no(+)
   AND SUBSTR(a.period_id,1,2)=b.yf_year(+)
   AND SUBSTR(a.period_id,3,2)=b.period(+)
   AND a.bp_prt_no IN (SELECT prt_no FROM BND_PRTMST WHERE NVL(bnd_ctrl,'N')='Y' OR BG_GROUP_PRT IS NOT NULL)
 GROUP BY a.bp_prt_no,a.period_id,a.beg_qty,a.end_qty,b.yf_year,b.period
 ORDER BY a.period_id,a.bp_prt_no;
/

INSERT INTO BND_PARAMETER ( ID, PARA_DESC, VALUE, VALUE_DESC, REFERENCE_PROG, DISPLAY_FLAG,
PARA_GROUP ) VALUES ( 
1015, '用料清表是否使用批量功能', 'Y', NULL, 'GIB_BOM', 'Y', '系統參數,BOM參數'); 