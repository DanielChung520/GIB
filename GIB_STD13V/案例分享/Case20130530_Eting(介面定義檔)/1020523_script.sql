create or replace view tmp_tran_code_0523 as
select DISTINCT a.moven_Type,p.prt_Type,a.TRAN_CODE,
    CASE --進口 IN  NI /IN- NI- 101 /102
         WHEN a.moven_type = 101 and nvl(a.vendor_code,a.cust_code) is not null and a.attribute03 is null then 'IN'
         WHEN a.moven_type = 102 and nvl(a.vendor_code,a.cust_code) is not null and a.attribute03 is null then 'IN-'
         --領料 MI /MI- 201 202 /261 262
         WHEN a.moven_type IN (261, 201) and nvl(a.vendor_code,a.cust_code) is null and a.attribute03 is null then 'MI'
         WHEN a.moven_type IN (262, 202) and nvl(a.vendor_code,a.cust_code) is null and a.attribute03 is null then 'MI-'
         --完工入庫 MR /MR- 101 /102
         WHEN a.moven_type = 101 and nvl(a.vendor_code,a.cust_code) is null then 'MR'
         WHEN a.moven_type = 102 and nvl(a.vendor_code,a.cust_code) is null then 'MR-'
         --外銷出庫 SF /SF- 601 631 643 / 602 632 644
         WHEN a.moven_type IN (601,631,643) and nvl(a.vendor_code,a.cust_code) is not null and nvl(tran_gup4,'N') = 'Y' then 'SF'
         WHEN a.moven_type IN (602,632,644) and nvl(a.vendor_code,a.cust_code) is not null and nvl(tran_gup4,'N') = 'Y' then 'SF-'
         --外銷復運進口 RF /RF- 657 /658
         WHEN a.moven_type = 657 and nvl(a.vendor_code,a.cust_code) is not null and nvl(tran_gup4,'N') = 'Y' then 'RF'
         WHEN a.moven_type = 658 and nvl(a.vendor_code,a.cust_code) is not null and nvl(tran_gup4,'N') = 'Y' then 'RF-'
         --外運 RS /RS- 122 161 /123 162
         WHEN a.moven_type in (122,161) and nvl(a.vendor_code,a.cust_code) is not null and nvl(tran_gup4,'N') = 'Y' then 'RS'
         WHEN a.moven_type in (123,162) and nvl(a.vendor_code,a.cust_code) is not null and nvl(tran_gup4,'N') = 'Y' then 'RS-'
         --調撥 TO TI /TO- TI- 313 315 /314 316
         WHEN a.moven_type = 313 and nvl(a.vendor_code,a.cust_code) is not null and nvl(tran_gup4,'N') = 'Y' then 'TO'
         WHEN a.moven_type = 314 and nvl(a.vendor_code,a.cust_code) is not null and nvl(tran_gup4,'N') = 'Y' then 'TO-'
         --委外 WO /WO- 541 /542
         WHEN a.moven_type = 541 and a.bill_no is not null and a.attribute03 is not null then 'WO'
         WHEN a.moven_type = 542 and a.bill_no is not null and a.attribute03 is not null then 'WO-'
         --101 /102 /543 /544 委外 WI
         WHEN a.moven_type = 101 and a.bill_no is not null and a.attribute03 is not null then 'WI'
         WHEN a.moven_type = 102 and a.bill_no is not null and a.attribute03 is not null then 'WI-'
         WHEN a.moven_type = 543 and a.bill_no is not null and a.attribute03 is not null then 'WIRM'
         WHEN a.moven_type = 544 and a.bill_no is not null and a.attribute03 is not null then 'WIRM-'
         END TRAN_CODE_1,
         a.bill_no,a.slip_no,a.app_no,a.cust_code,a.vendor_code,a.ATTRIBUTE03,tran_gup4 rls_flag
  from TMP_ORA_TXN_ITFC a,bnd_action b,bnd_prtmst p
 where a.MOVEN_TYPE = b.code(+)
   and a.prt_no = p.prt_no;
