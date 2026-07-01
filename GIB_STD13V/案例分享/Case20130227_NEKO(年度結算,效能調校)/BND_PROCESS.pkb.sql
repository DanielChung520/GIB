CREATE OR REPLACE Package Body MANAGER_HS.BND_PROCESS is
  /* phy_year 找出盤點年度 */
  function phy_year(a_phy_no in varchar2)
    return number
  is
    v_year   bnd_phy.year%type;
  BEGIN
    select year into v_year from bnd_phy
     where no = a_phy_no;
     return v_year;
    exception when no_data_found then
      null;
  END phy_year;
--------------------------------------------------------------------------------------------
  /* phy_no 檢查參數編號 */
  function phy_no(a_no in varchar2)
    return varchar2
  is
    v_phy_no     bnd_phy.no%type;
  BEGIN
    select 'Y' into v_phy_no from bnd_phy
     where no = a_no;
     return v_phy_no;
    exception when no_data_found then
     v_phy_no := 'N';
    return v_phy_no;
  END phy_no;
----------------------------------------------------------------------------------------------
  /* btran_code 找出交易代碼之說明及加/扣帳型態 */
  procedure btran_code(a_tran_code in varchar,a_tran_desc out varchar,a_or_d out number)
  is
    v_tran_desc BND_tran_type.tran_desc%type;
    v_a_or_d bnd_tran_type.a_or_d%type;
  BEGIN
    select tran_desc,a_or_d into v_tran_desc,v_a_or_d from bnd_tran_type
     where code = a_tran_code;
    a_tran_desc := v_tran_desc;
    a_or_d := v_a_or_d;
   exception when no_data_found then
    null;
  END btran_code;
----------------------------------------------------------------------------------------------
  /* BND_PERIOD--PERIOD 檢查年度期別是否存在 */
  function PRD(a_period in number,a_year in number)
    return varchar2
  is
    v_FLAG  VARCHAR2(1);
  Begin
     select 'Y' into V_FLAG from BND_PERIOD
      where PERIOD = a_period
        and YEAR = a_year;
     return V_FLAG ;
     exception
          when no_data_found then
               v_flag := 'N';
          return V_FLAG;
          when too_many_rows then
               V_FLAG := 'Y';
          return V_FLAG;
  End PRD;
----------------------------------------------------------------------------------------------
  /* BND_PERIOD--YEAR 檢查年度是否存在 */
  function YR(a_year in number)
    return varchar2
  is
    v_FLAG  VARCHAR2(1);
  Begin
     select 'Y' into V_FLAG from BND_PERIOD
      where YEAR = a_year;
     return V_FLAG ;
     exception
          when no_data_found then
               v_flag := 'N';
          return V_FLAG;
          when too_many_rows then
               V_FLAG := 'Y';
          return V_FLAG;
  End YR;
----------------------------------------------------------------------------------------------
  /* YEAR,PERIOD--START_DATE 找出每一期間的最後一天 */
  function END_DATE(a_year in number,a_period in number)
    return DATE
  is
    v_end_date BND_PERIOD.END_DATE%type;
  BEGIN
    select END_DATE into v_end_date from BND_PERIOD
     where YEAR = a_year
       and PERIOD = a_period;
    return v_end_date;
   exception when no_data_found then
       raise_application_error(-20830,'查無年度期間之迄止日期!');
  END END_DATE;
----------------------------------------------------------------------------------------------
  /* YEAR,PERIOD--START_DATE 找出每一期間的第一天 */
  function START_DATE(a_year in number,a_period in number)
    return DATE
  is
    v_start_date BND_PERIOD.START_DATE%type;
  BEGIN
    select START_DATE into v_start_date from BND_PERIOD
     where YEAR = a_year
       and PERIOD = a_period;
    return v_start_date;
   exception when no_data_found then
       raise_application_error(-20831,'查無年度期間之起始日期!');
  END START_DATE;
----------------------------------------------------------------------------------------------
  /* YEAR,PERIOD--ID 找出年度期別的ID */
  function PER_ID(a_year in number,a_period in number)
    return number
  is
    v_id BND_PERIOD.ID%type;
  BEGIN
    select ID into v_id from BND_PERIOD
     where YEAR = a_year
       and PERIOD = a_period;
    return v_id;
   exception when no_data_found then
       raise_application_error(-20832,'查無年度期間之ID');
  END PER_ID;
----------------------------------------------------------------------------------------------
  /* look period id by year and period 找出年度、期別 */
  procedure YR_PERIOD(a_period_id in number,a_year out number,a_period out number)
  is
    v_year BND_PERIOD.YEAR%type;
    v_period BND_PERIOD.PERIOD%TYPE;
  BEGIN
    select YEAR,PERIOD into v_year,v_period from BND_PERIOD
     where ID = a_period_id;
    a_year := v_year;
    a_period := v_period;
   exception when no_data_found then
       raise_application_error(-20833,'查無年度期間!');
  END YR_PERIOD;
----------------------------------------------------------------------------------------------
  /* BND_PRTMST 檢查料號是否存在 */
  function CK_PRTMST(a_prt_no in varchar2)
    return varchar2
  is
    v_FLAG  VARCHAR2(1);
  Begin
     select 'Y' into V_FLAG from BND_PRTMST
      where PRT_NO=a_prt_no;
     return V_FLAG ;
     exception
          when no_data_found then
               v_flag := 'N';
               return V_FLAG;
          when too_many_rows then
               V_FLAG := 'Y';
          return V_FLAG;
  End CK_PRTMST;
----------------------------------------------------------------------------------------------
  /* look up PERIOD_ID by period date 依日期找出年度期別 */
  function PERIOD_ID(a_per_date in date)
    return number
  is
    v_period_id BND_PERIOD.ID%TYPE;
  BEGIN
    select ID into v_period_id from BND_PERIOD
     where to_char(a_per_date,'yyyymmdd') between to_char(start_date,'yyyymmdd')
       and to_char(end_date,'yyyymmdd');
    return v_period_id;
   exception when no_data_found then
       raise_application_error(-20834,'查無年度期間之ID!');
  END PERIOD_ID;
----------------------------------------------------------------------------------------------
  /* BND_GROUP 檢查群組是否存在 */
  function CK_GPRT(a_group_prt in VARCHAR2)
    return VARCHAR2
  is
    v_FLAG  VARCHAR2(1);
  Begin
     select 'Y' into V_FLAG from BND_group
      where GROUP_PRT=a_group_prt;
     return V_FLAG ;
     exception
          when no_data_found then
               v_flag := 'N';
          return V_FLAG;
          when too_many_rows then
               V_FLAG := 'Y';
          return V_FLAG;
  End CK_GPRT;
----------------------------------------------------------------------------------------------
  /* UPDATE_STOCK_SUM 更新群組彙總盤存值 */
  PROCEDURE UPDATE_STOCK_SUM(v_no in varchar2,v_prt in varchar2,
                             v_stk_qty in number ,v_type in varchar,v_stk_no in varchar2,
                             v_stk_id in number,v_group_prt in varchar2) IS
     v_id   bnd_stock_sum.id%type;
   BEGIN
       if v_type =  'WAR' then
             select BND_STOCK_SUM_SEQ.nextval into v_id from dual;
             insert into bnd_stock_sum (ID,PHY_NO,PRT_NO,GROUP_PRT,WAR_QTY,STK_ID,STK_NO)
                                values (v_id,v_no,v_prt,v_group_prt,v_stk_qty,v_stk_id,v_stk_no);
       elsif v_type = 'WIP' then
                select BND_STOCK_SUM_SEQ.nextval into v_id from dual;
                insert into bnd_stock_sum (ID,PHY_NO,PRT_NO,GROUP_PRT,WIP_QTY,STK_ID,STK_NO)
                                   values (v_id,v_no,v_prt,v_group_prt,v_stk_qty,v_stk_id,v_stk_no);
       elsif v_type = 'WFG' then
                select BND_STOCK_SUM_SEQ.nextval into v_id from dual;
                insert into bnd_stock_sum (ID,PHY_NO,PRT_NO,GROUP_PRT,WFG_QTY,STK_ID,STK_NO)
                                   values (v_id,v_no,v_prt,v_group_prt,v_stk_qty,v_stk_id,v_stk_no);
       elsif v_type = 'WSF' then
                select BND_STOCK_SUM_SEQ.nextval into v_id from dual;
                insert into bnd_stock_sum (ID,PHY_NO,PRT_NO,GROUP_PRT,WSF_QTY,STK_ID,STK_NO)
                                   values (v_id,v_no,v_prt,v_group_prt,v_stk_qty,v_stk_id,v_stk_no);
       elsif v_type = 'CHK' then
                select BND_STOCK_SUM_SEQ.nextval into v_id from dual;
                insert into bnd_stock_sum (ID,PHY_NO,PRT_NO,GROUP_PRT,CHK_QTY,STK_ID,STK_NO)
                                   values (v_id,v_no,v_prt,v_group_prt,v_stk_qty,v_stk_id,v_stk_no);
       elsif v_type = 'FG' then
                select BND_STOCK_SUM_SEQ.nextval into v_id from dual;
                insert into bnd_stock_sum (ID,PHY_NO,PRT_NO,GROUP_PRT,FG_QTY,STK_ID,STK_NO)
                                   values (v_id,v_no,v_prt,v_group_prt,v_stk_qty,v_stk_id,v_stk_no);
       end if;
   END UPDATE_STOCK_SUM;
----------------------------------------------------------------------------------------------------
/* decimal_site 擷取小數點後碼數 */
  function decimal_site(v_code in varchar2)
    return varchar2
  is
    v_site      bnd_decimal.site%type;
	v_2       varchar2(10);
	v_mask    varchar2(20);
  BEGIN
    select site into v_site from bnd_decimal
     where code = v_code;
	   begin
	     select substr('0000000000',1,v_site) into v_2
	       from dual;
	   end;
     v_mask := 'NNNNNNNNN0.'||v_2;
     return v_mask;
    exception when no_data_found then
     v_mask:='';
    return v_mask;
  END decimal_site;
END;
/

