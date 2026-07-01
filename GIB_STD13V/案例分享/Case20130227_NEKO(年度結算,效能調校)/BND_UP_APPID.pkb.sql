CREATE OR REPLACE PACKAGE BODY MANAGER_HS.BND_UP_APPID IS
  Procedure GET_APP_ID(v_prt in varchar2,v_tran_date in date,v_app_id out number) is
    v_date     date;
  begin
    select max(beg_Date) into v_date from bnd_bom_list a,bnd_bom_app b
     where a.app_id = b.app_id
       and a.prt_no = v_prt
       and beg_date <= v_tran_date;
    if v_date is not null then
       select max(a.app_id) into v_app_id from bnd_bom_list a,bnd_bom_app b
     where a.app_id = b.app_id
          and a.prt_no = v_prt
          and trunc(beg_date) = v_date;
    else---沒找到<=出口日期之app_id,則以最靠近出口日且>出口日之最大app_id
      select min(beg_Date) into v_date from bnd_bom_list a,bnd_bom_app b
       where a.app_id = b.app_id
         and a.prt_no = v_prt
         and beg_date > v_tran_date;
      if v_date is not null then
         select max(a.app_id) into v_app_id from bnd_bom_list a,bnd_bom_app b
          where a.app_id = b.app_id
            and a.prt_no = v_prt
            and trunc(beg_date) = v_date;
      end if;
    end if;
-------------------於bnd_bom_list裡找不到------------------------------------------
    if v_app_id is null then     
      select max(beg_Date) into v_date from bnd_bom_d 
       where bg_prt_no = v_prt
         and app_id is not null
         and v_tran_Date between beg_Date and nvl(end_date,v_tran_date);
      if v_date is not null then
         select max(app_id) into v_app_id from bnd_bom_d 
          where bg_prt_no = v_prt
            and beg_Date = v_date;
      else v_app_id := null;
      end if;                    
    end if;
  end; 
--------------------------------------------------------------------------------
  Procedure UP_BND_TRANS_APP_ID(S_PERIOD_ID IN NUMBER,E_PERIOD_ID IN NUMBER)
  IS
    CURSOR C IS
       SELECT ID,a.PRT_NO,TRAN_DATE FROM BND_TRANS a,bnd_prtmst b
         WHERE a.prt_no = b.prt_no
           and PERIOD_ID BETWEEN S_PERIOD_ID AND E_PERIOD_ID
           AND (APP_ID IS NULL OR (APP_ID NOT IN (SELECT APP_ID FROM BND_BOM_APP)))  
           and b.prt_type in ('FG','SF')         
           and substr(tran_code,1,2) in ('SF','SI','RF','RI','RS');
       a_app_id   number;
  Begin   
    for c1 in c loop
        get_app_id(c1.prt_no,c1.tran_date,a_app_id);
        if a_app_id is not null then
           update bnd_trans set app_id = a_app_id where id = c1.id;
        end if; 
     end loop;
     DBMS_STANDARD.COMMIT;
  End;
 ----------------------------------------------------------------------------------
  Procedure UP_BND_SCR_APP_ID(S_SC_dATE IN DATE,E_SC_DATE IN DATE)
  IS
    CURSOR C IS
       SELECT A.BSCRM_NO,A.PRT_NO,A.LINE,B.SC_DATE
         FROM BND_SCR_D A,BND_SCR_M B,bnd_prtmst c
           WHERE a.prt_no = c.prt_no
             and c.prt_type in ('FG','SF')
             and B.NO = A.BSCRM_NO
             AND (A.APP_ID IS NULL OR (APP_ID NOT IN (SELECT APP_ID FROM BND_BOM_APP)))
             AND b.status = 'C'
             AND TO_CHAR(SC_DATE,'YYYYMMDD') BETWEEN TO_CHAR(S_SC_DATE,'YYYYMMDD') AND TO_CHAR(E_SC_DATE,'YYYYMMDD');
    a_app_id   number;
  Begin
    for c1 in c loop
       get_app_id(c1.prt_no,c1.sc_date,a_app_id);
       if a_app_id is not null then
          update bnd_scr_d set app_id = a_app_id 
           where bscrm_no = c1.bscrm_no
             and line = c1.line;
       end if;			 
    end loop;
    DBMS_STANDARD.COMMIT;
  end;
  -----------------------------------------
  Procedure UP_BND_STOCK_FG_APP_ID(S_NO IN VARCHAR2)
  IS
      cursor c is select distinct prt_no,end_Date
                from bnd_phy a,bnd_stock b
               where a.no = S_NO
                 and a.no = b.phy_no
                 and b.prt_type in ('SF','FG')
                 and (b.app_id is null or (b.app_id,b.prt_no) not in (select app_id,prt_no from bnd_bom_list));
    a_app_id   bnd_bom_app.app_id%type;
  Begin
    for c1 in c loop
       get_app_id(c1.prt_no,c1.end_date,a_app_id);
       if a_app_id is not null then
          update bnd_stock set app_id = a_app_id 
           where phy_no = s_no
             and prt_no = c1.prt_no
             and (app_id is null or (app_id,prt_no) not in (select app_id,prt_no from bnd_bom_list));
       end if;	   
    end loop;
    DBMS_STANDARD.COMMIT;
  END;
  ----------------
  Procedure UP_BND_STOCK_SF_APP_ID(S_NO IN VARCHAR2,V_END_dATE IN DATE)
  IS 
  Begin
    null;
  END;
  ----------------
END; 
/

