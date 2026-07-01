CREATE OR REPLACE PACKAGE BODY MANAGER_HS.BND_BOM is

PROCEDURE TRUNCATE_BOM_FGC_TEMP IS -- ADD in 2013.3.4 NEKO
BEGIN
   Execute immediate('TRUNCATE TABLE BND_FGC_TEMP');
END;

FUNCTION FGC_QTY (v_pre in number,v_qty in number)RETURN number IS
  v_size BND_PARAMETER.VALUE%type;
  v_ttl  number;
BEGIN
  begin
    select nvl(VALUE,1)
      into v_size
      from BND_PARAMETER
     where ID = 4;
  end;
  v_ttl := nvl(v_pre,0) * nvl(v_qty,0) / v_size;
  return v_ttl;
END FGC_QTY;
-----------------------------------------------------------------------------------------------
Procedure  BND_FGC_TMP (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                        v_seq in number,v_level in number,v_id in out number,
                        v_qty_per in number,v_qty_loss in number,v_app_id in number) IS
  cursor c is select line,a.bg_prt_no,a.prt_no,
                     nvl(qty_per,0)qty_per,nvl(qty_loss,0) qty_loss,
                     (nvl(qty_per,0)+nvl(qty_loss,0)) qty_use,
                     order_line,seq,
                     b.bg_group_prt,B.bnd_ctrl,decode(b.prt_type,'SF','FG','MA','RM',prt_type)prt_type
                from bnd_bom_d a,bnd_prtmst b
               where A.BG_PRT_NO = v_prt
                 and nvl(seq,-1) <= nvl(v_seq,100000)
                 and a.prt_no = b.prt_no(+)
                 AND A.APP_ID IS NOT NULL  --(列入考慮)
                 --AND NVL(A.CHANGE_TYPE,'NEW') = 'CLOSE'
                 and EXISTS (SELECT 'X' FROM BND_BOM_APP C
                              WHERE APP_ID = v_app_id
                                AND NVL(C.APP_DATE,C.BEG_DATE) BETWEEN NVL(A.BEG_DATE,NVL(C.APP_DATE,C.BEG_DATE)) AND NVL(A.END_DATE,NVL(C.APP_DATE,C.BEG_DATE)))
               order by order_line;
  a_qty_per        number;
  a_qty_loss       number;
  a_qty_use        number;
BEGIN
  for c1 in c loop
      v_id := nvl(v_id,0) + 1;
      a_qty_per  := fgc_qty(v_qty_per+v_qty_loss,c1.qty_per);
      a_qty_loss := fgc_qty(v_qty_per+v_qty_loss,c1.qty_loss);
      a_qty_use  := fgc_qty(v_qty,c1.qty_use);
    BEGIN
      insert into bnd_fgc_temp(fg_prt_no,lev,GROUP_PRT,BG_PRT_NO,
                               PRT_NO,line,seq,
                               qty_per,qty_loss,
                               EXP_QTY_PER,EXP_QTY_LOSS,EXP_QTY,
                               APP_ID,BND_CTRL,prt_type)
                        values(v_fg_prt,v_level+1,C1.BG_GROUP_PRT,c1.bg_prt_no,
                               c1.PRT_NO,v_id,c1.seq,
                               c1.qty_per,c1.qty_loss,a_qty_per,
                               a_qty_loss,a_qty_use,
                               v_app_id,C1.BND_CTRL,c1.prt_type);
      bnd_fgc_tmp(v_fg_prt,c1.prt_no,a_qty_use,null,
                  v_level+1,v_id,a_qty_per,a_qty_loss,v_app_id);
    end;
  end loop;
END BND_FGC_TMP;
-----------------------------------------------------------------------------------------------
PROCEDURE FGC_TTL (v_id in number,v_prt in varchar2,v_qty in number,v_exp_qty in number,
                   v_group_prt in varchar2,v_priority in varchar2)IS
BEGIN
  update bnd_fgc_d set qty_requ = nvl(qty_requ,0) + nvl(v_qty,0),
                       exp_qty =  nvl(exp_qty,0) + nvl(v_exp_qty,0)
   where bfgm_id = v_id
     and prt_no = v_prt;
  if sql%notfound then
     insert into bnd_fgc_d(bfgm_id,prt_no,qty_requ,exp_qty,bg_group_prt,priority)
                    values(v_id,v_prt,v_qty,v_exp_qty,v_group_prt,v_priority);
  end if;
END FGC_TTL;
-----------------------------------------------------------------------------------------------
  /*成品折合數量(多階)*/
PROCEDURE BOM_FGC (v_bg_prt_no in varchar2,v_app_id in number,v_type in varchar2,
                     v_phy_qty in number,v_year in number) IS
  cursor c is select prt_no,group_prt,priority,EXP_QTY_PER qty_per,EXP_QTY_LOSS qty_loss,seq,
                     sum(exp_qty)exp_qty
                from bnd_fgc_temp
               where ((bnd_ctrl ='Y' AND PRT_TYPE = 'RM')  OR (GROUP_PRT IS NOT NULL ))
            group by prt_no,group_prt,priority,EXP_QTY_PER,EXP_QTY_LOSS,seq;
  v_value        varchar2(1);
  v_fgc_id       number;
  v_phy_no       bnd_phy.no%type;
BEGIN
  v_value := bnd_lookup.para(14,1);
  begin
    select no into v_phy_no
      from bnd_phy
     where year = v_year;
  end;
  begin
    select bnd_fgc_m_seq.nextval into v_fgc_id from dual;
    insert into bnd_fgc_m(id,bg_prt_no,app_id,type,phy_qty,YEAR,phy_no/*year*/)
                   values(v_fgc_id,v_bg_prt_no,v_app_id,v_type,v_phy_qty,V_YEAR,to_char(v_year));
  end;
  for c1 in c loop
      if c1.group_prt is null then--非擇一使用
         FGC_TTL (v_fgc_id,c1.prt_no,c1.exp_qty,c1.qty_per+c1.qty_loss,c1.group_prt,null);
      elsif c1.group_prt is not null then--------------擇一使用
         if v_value = 'B' then--採單一料號折合制
            FGC_TTL (v_fgc_id,c1.prt_no,c1.exp_qty,c1.qty_per+c1.qty_loss,c1.group_prt,null);
         else
           declare
             cursor bnd_option is select prt_no,priority
                                    from bnd_prtmst
                                   where bg_group_prt = c1.group_prt
                                   order by to_number(priority),prt_no;
               v_cnt        number:=0;
               v_cnt1       number:=0;
               v_qty        number;
               v_option_qty number;
               v_exp_qty    number;-------當階展開數量
             begin
               select count(1) into v_cnt
                 from bnd_prtmst
                where bg_group_prt = c1.group_prt;
                v_qty := c1.exp_qty;
               for q1 in bnd_option loop
                  v_cnt1 := nvl(v_cnt1,0) + 1;
                if nvl(v_cnt1,0) <> nvl(v_cnt,0) then
                  if v_qty is null or v_qty > 0 then
                     v_qty := nvl(v_qty,c1.exp_qty);-----計算當階使用量
                     v_exp_qty := c1.qty_per+c1.qty_loss;-------當階展開數量
                     begin
                       select nvl(fgc_bal_qty,0) into v_option_qty--當年度剩餘可折合數
                         from bnd_phy_analysis
                        where phy_no = v_phy_no
                          and prt_no = q1.prt_no;
                       exception when no_data_found then
                         v_option_qty := 0;
                     end;
                     if v_option_qty > 0 then-----尚有餘數可折
                        if v_qty < v_option_qty then----料號之剩餘可折合數 >= 需求量
                           FGC_TTL (v_fgc_id,q1.prt_no,v_qty,v_exp_qty,c1.group_prt,q1.priority);
                           update bnd_phy_analysis set fgc_bal_qty = fgc_bal_qty - v_qty
                            where phy_no = v_phy_no
                              and prt_no = q1.prt_no;
                           v_qty := 0;
                        else
                          FGC_TTL (v_fgc_id,q1.prt_no,v_option_qty,v_exp_qty,c1.group_prt,q1.priority);
                           update bnd_phy_analysis set fgc_bal_qty = fgc_bal_qty - v_option_qty
                            where phy_no = v_phy_no
                              and prt_no = q1.prt_no;
                          v_qty := v_qty - v_option_qty;
                        end if;
                     end if;
                  end if;
                 else   ------最後一顆料
                   if v_qty > 0 then
                      FGC_TTL (v_fgc_id,q1.prt_no,v_qty,v_exp_qty,c1.group_prt,q1.priority);
                      update bnd_phy_analysis set fgc_bal_qty = fgc_bal_qty - v_qty
                       where phy_no = v_phy_no
                         and prt_no = q1.prt_no;
                   end if;
                 end if;
               end loop;
             end;
         end if;
      end if;
  end loop;
END BOM_FGC;
-----------------------------------------------------------------------------------------------
PROCEDURE BOM_STOCK_TYPE (v_phy_no in varchar2,v_prt_no in varchar2,v_prt_type in varchar2,
                          v_stk_type in varchar2,v_phy_qty in number,v_stk_id in number,
                          v_stk_no in varchar2,v_group_prt in varchar2) is
begin
  if v_prt_type in ('FG','SF') and v_stk_type in ('1','4','5') then
        BND_PROCESS.UPDATE_STOCK_SUM(v_phy_no,v_prt_no,v_phy_qty,'FG',v_stk_no,v_stk_id,v_group_prt);
  elsif v_prt_type = 'FG' and v_stk_type = '2' then
     BND_PROCESS.UPDATE_STOCK_SUM(v_phy_no,v_prt_no,v_phy_qty,'WFG',v_stk_no,v_stk_id,v_group_prt);
  elsif v_prt_type = 'SF' and v_stk_type = '2'  then
     BND_PROCESS.UPDATE_STOCK_SUM(v_phy_no,v_prt_no,v_phy_qty,'WSF',v_stk_no,v_stk_id,v_group_prt);
  elsif v_stk_type = '3' then
     BND_PROCESS.UPDATE_STOCK_SUM(v_phy_no,v_prt_no,v_phy_qty,'CHK',v_stk_no,v_stk_id,v_group_prt);
  end if;
end BOM_STOCK_TYPE;
-----------------------------------------------------------------------------------------------
PROCEDURE BOM_STOCK_FGC (v_phy_no in varchar2,v_prt_no in varchar2,
                          v_prt_type in varchar2,v_stk_type in varchar2,
                          v_phy_qty in number,v_stk_id in number,v_stk_no in varchar2,
                          v_seq in number,v_group_prt in varchar2) is
  cursor c is select prt_no,group_prt,priority,EXP_QTY_PER qty_per,EXP_QTY_LOSS qty_loss,seq,
                     sum(exp_qty)exp_qty
                from bnd_fgc_temp
               where ((bnd_ctrl ='Y' AND PRT_TYPE = 'RM')  OR (GROUP_PRT IS NOT NULL ))
            group by prt_no,group_prt,priority,EXP_QTY_PER ,EXP_QTY_LOSS ,seq;
  v_year       number;
  v_value      varchar2(1);
BEGIN
  select year into v_year
    from bnd_phy
   where no = v_phy_no;
  v_value := bnd_lookup.para(14,1);
  for c1 in c loop
      if c1.group_prt is null or v_value = 'B' then
         insert into bnd_stock_fgc(phy_no,stk_id,prt_no,qty_requ,exp_qty)
                            values(v_phy_no,v_stk_id,c1.prt_no,c1.exp_qty,c1.qty_per+c1.qty_loss);
         if v_seq is null then
            BOM_STOCK_TYPE (v_phy_no,c1.prt_no,v_prt_type,v_stk_type,c1.exp_qty,v_stk_id,v_stk_no,v_group_prt);
         else
            BOM_STOCK_TYPE (v_phy_no,c1.prt_no,'SF',v_stk_type,c1.exp_qty,v_stk_id,v_stk_no,v_group_prt);
         end if;
      elsif c1.group_prt is not null and v_value = 'A' then
        declare
          cursor bnd_option is select prt_no,priority
                                    from bnd_prtmst
                                   where bg_group_prt = c1.group_prt
                                   order by to_number(priority),prt_no;
            v_cnt        number:=0;
            v_cnt1       number:=0;
            v_book       number;
            v_stk        number;
            v_bal        number;
            v_fgc        number;
            v_qty        number;
          begin
            select count(1) into v_cnt
              from bnd_prtmst
             where bg_group_prt = c1.group_prt;
            v_qty := c1.exp_qty;
            for q1 in bnd_option loop
             v_cnt1 := nvl(v_cnt1,0) + 1;
             v_qty := nvl(v_qty,c1.exp_qty);
            if nvl(v_cnt1,0) <> nvl(v_cnt,0) then
             if v_qty is null or v_qty > 0 then
                begin
                  select nvl(book_qty,0)-nvl(phy_qty,0)-nvl(stk_bal_qty,0)
                    into v_bal
                    from bnd_phy_analysis
                   where phy_no = v_phy_no
                     and prt_no = q1.prt_no;
			    exception when no_data_found then v_bal := 0;		 
                end;
                /*begin
                  select nvl(sum(fg_qty),0)+nvl(sum(wfg_qty),0)+nvl(sum(wsf_qty),0)
                         +nvl(sum(sf_qty),0)
                    into v_fgc
                    from bnd_stock_sum
                   where phy_no = v_phy_no
                     and group_prt = q1.group_prt_raw;
                end;
                v_bal :=  v_book - v_stk - v_fgc;*/
                if v_bal > 0 then-----原料帳面數 > 盤點數
                   if v_qty > v_bal then
                      v_qty := v_qty - v_bal;
                      v_fgc := v_bal;
                   else
                     v_fgc := v_qty;
                     v_qty := 0;
                   end if;
                else
                  v_fgc := 0;
                end if;
             else
               v_fgc := 0;
             end if;
            else
              v_fgc := v_qty;
            end if;
            if nvl(v_fgc,0) <> 0 then
               insert into bnd_stock_fgc(phy_no,stk_id,prt_no,qty_requ,exp_qty)
                                  values(v_phy_no,v_stk_id,q1.prt_no,v_fgc,c1.qty_per+c1.qty_loss);
                if v_seq is null then
                   BOM_STOCK_TYPE (v_phy_no,q1.prt_no,v_prt_type,v_stk_type,v_fgc,v_stk_id,v_stk_no,v_group_prt);
                else
                   BOM_STOCK_TYPE (v_phy_no,q1.prt_no,'SF',v_stk_type,v_fgc,v_stk_id,v_stk_no,v_group_prt);
                end if;
                update bnd_phy_analysis set stk_bal_qty = stk_bal_qty + v_fgc
                 where phy_no = v_phy_no
                   and prt_no = q1.prt_no;
            end if;
            end loop;
          end;
      end if;
  end loop;
End BOM_STOCK_FGC;
-----------------------------------------------------------------------------------------------
FUNCTION FIND_APP_ID (V_PRT_NO IN VARCHAR2,v_DATE in DATE)RETURN number IS
  V_APP_ID  BND_BOM_APP.APP_ID%TYPE;
BEGIN
  begin
    SELECT A.APP_ID INTO V_APP_ID
      FROM BND_BOM_APP A,BND_BOM_LIST B
       WHERE A.APP_ID = B.APP_ID
          AND (A.APP_ID) IN
               (SELECT MAX(D.APP_ID) FROM BND_BOM_LIST C,BND_BOM_APP D
                WHERE C.APP_ID = (SELECT MAX(E.APP_ID) FROM BND_BOM_APP E,BND_BOM_LIST F
                                     WHERE E.APP_ID = F.APP_ID
                                       AND F.PRT_NO = C.PRT_NO
                                       AND E.APP_DATE <= V_DATE)
	                 AND C.APP_ID = D.APP_ID
	                 AND C.PRT_NO = V_PRT_NO
	                /*AND APP_NO IS NOT NULL*/);
	EXCEPTION WHEN OTHERS THEN NULL;
  end;
  return V_APP_ID;
END FIND_APP_ID;
------------------------------------------------------------------------------------------------
FUNCTION FIND_APP_NO (V_PRT_NO IN VARCHAR2,v_DATE in DATE)RETURN VARCHAR2 IS
  V_APP_NO  BND_BOM_APP.APP_NO%TYPE;
BEGIN
  begin
    SELECT A.APP_NO INTO V_APP_NO
      FROM BND_BOM_APP A,BND_BOM_LIST B
       WHERE A.APP_ID = B.APP_ID
          AND (A.APP_ID) IN
               (SELECT MAX(D.APP_ID) FROM BND_BOM_LIST C,BND_BOM_APP D
                WHERE C.APP_ID = (SELECT MAX(E.APP_ID) FROM BND_BOM_APP E,BND_BOM_LIST F
                                     WHERE E.APP_ID = F.APP_ID
                                       AND F.PRT_NO = C.PRT_NO
                                       AND E.APP_DATE <= V_DATE)
	                 AND C.APP_ID = D.APP_ID
	                 AND C.PRT_NO = V_PRT_NO
	                /*AND APP_NO IS NOT NULL*/);
	EXCEPTION WHEN OTHERS THEN NULL;
  end;
  return V_APP_NO;
END FIND_APP_NO;
------------------------------------------------------------------------------------------------
FUNCTION FIND_APP_DATE (V_PRT_NO IN VARCHAR2,v_DATE in DATE)RETURN DATE IS
  V_APP_DATE  BND_BOM_APP.APP_DATE%TYPE;
BEGIN
  begin
    SELECT A.APP_DATE INTO V_APP_DATE
      FROM BND_BOM_APP A,BND_BOM_LIST B
       WHERE A.APP_ID = B.APP_ID
          AND (A.APP_ID) IN
               (SELECT MAX(D.APP_ID) FROM BND_BOM_LIST C,BND_BOM_APP D
                WHERE C.APP_ID = (SELECT MAX(E.APP_ID) FROM BND_BOM_APP E,BND_BOM_LIST F
                                     WHERE E.APP_ID = F.APP_ID
                                       AND F.PRT_NO = C.PRT_NO
                                       AND E.APP_DATE <= V_DATE)
	                 AND C.APP_ID = D.APP_ID
	                 AND C.PRT_NO = V_PRT_NO
	                /*AND APP_NO IS NOT NULL*/);
	EXCEPTION WHEN OTHERS THEN NULL;
  end;
  return V_APP_DATE;
END FIND_APP_DATE;
----------------------------------------------------------------------------------------------
Procedure  BND_FGC_TMP01 (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                        v_seq in number,v_level in number,v_id in out number,
                        v_qty_per in number,v_qty_loss in number,v_app_id in number,V_KEY_ID IN NUMBER,
                        V_QTY_PER_N IN NUMBER,V_QTY_LOSS_N IN NUMBER) IS
  cursor c is select line,a.bg_prt_no,a.prt_no,
                     nvl(qty_per,0)qty_per,nvl(qty_loss,0) qty_loss,
                     (nvl(qty_per,0)+nvl(qty_loss,0)) qty_use,
                     order_line,seq,
                     b.bg_group_prt,a.bnd_ctrl,decode(b.prt_type,'SF','FG','MA','RM',B.prt_type)prt_type,
                     A.SUB_YES_NO,
                     DECODE(B.BND_CTRL,'Y','B','**')||DECODE(A.SUB_YES_NO,'Y','ALT',NULL) NOTE2,
                     NT_PRICE,
                     A.BEG_DATE,A.END_DATE
                from bnd_bom_d a,bnd_prtmst b
               where A.BG_PRT_NO = v_prt
                 and nvl(seq,-1) <= nvl(v_seq,100000)
                 and a.prt_no = b.prt_no(+)
                 AND A.APP_ID IS NOT NULL  --(列入考慮)
                 AND NVL(A.CHANGE_TYPE,'NEW') = 'CLOSE'
                 and EXISTS (SELECT 'X' FROM BND_BOM_APP C
                              WHERE APP_ID = v_app_id
                                AND NVL(C.APP_DATE,C.BEG_DATE) BETWEEN NVL(A.BEG_DATE,NVL(C.APP_DATE,C.BEG_DATE)) AND NVL(A.END_DATE,NVL(C.APP_DATE,C.BEG_DATE)))
               order by order_line;
  a_qty_per        number;
  a_qty_loss       number;
  a_qty_use        number;
  a_print_seq      bnd_bom_list.bom_no%type;
BEGIN
  for c1 in c loop
      v_id := nvl(v_id,0) + 1;
      a_qty_per  := fgc_qty(v_qty_per+v_qty_loss,c1.qty_per);
      a_qty_loss := fgc_qty(v_qty_per+v_qty_loss,c1.qty_loss);
      a_qty_use  := fgc_qty(v_qty,c1.qty_use);
	  a_print_seq  := find_bom_no (v_fg_prt,v_app_id);
    BEGIN
      insert into bnd_fgc_temp(fg_prt_no,lev,GROUP_PRT,BG_PRT_NO,
                               PRT_NO,line,seq,
                               qty_per,qty_loss,
                               EXP_QTY_PER,EXP_QTY_LOSS,EXP_QTY,
                               APP_ID,BND_CTRL,prt_type,
                               ID,
                               NOTE1,
                               NOTE2,
                               QTY1,
                               QTY2,
                               QTY3,
							   bom_no)
                        values(v_fg_prt,v_level+1,C1.BG_GROUP_PRT,c1.bg_prt_no,
                               c1.PRT_NO,v_id,c1.seq,
                               c1.qty_per,c1.qty_loss,a_qty_per,
                               a_qty_loss,a_qty_use,
                               v_app_id,C1.BND_CTRL,c1.prt_type,
                               V_KEY_ID,
                               C1.SUB_YES_NO,
                               C1.NOTE2,
                               C1.NT_PRICE,
                               NVL(V_QTY_PER_N,0)*NVL(C1.QTY_PER,0),
                               NVL(V_QTY_LOSS_N,0)*NVL(C1.QTY_LOSS,0),
							   nvl(a_print_seq,0));
      bnd_fgc_tmp01(v_fg_prt,c1.prt_no,a_qty_use,null,
                  v_level+1,v_id,a_qty_per,a_qty_loss,v_app_id,V_KEY_ID,
                  V_QTY_PER_N*NVL(C1.QTY_PER,0),
                  V_QTY_LOSS_N*NVL(C1.QTY_LOSS,0));
    end;
  end loop;
END BND_FGC_TMP01;
------------------------------------------------------------------------------------------------

Procedure  BND_FGC_TMP02 (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                        v_seq in number,v_level in number,v_id in out number,
                        v_qty_per in number,v_qty_loss in number,V_Q_DATE in DATE,V_KEY_ID IN NUMBER,
                        V_QTY_PER_N IN NUMBER,V_QTY_LOSS_N IN NUMBER) IS
  cursor c is select line,a.bg_prt_no,a.prt_no,
                     nvl(qty_per,0)qty_per,nvl(qty_loss,0) qty_loss,
                     (nvl(qty_per,0)+nvl(qty_loss,0)) qty_use,
                     order_line,seq,
                     b.bg_group_prt,a.bnd_ctrl,decode(b.prt_type,'SF','FG','MA','RM',B.prt_type)prt_type,
                     A.SUB_YES_NO,
                     DECODE(B.BND_CTRL,'Y','B','**')||DECODE(A.SUB_YES_NO,'Y','ALT',NULL) NOTE2,
                     NT_PRICE
                from bnd_bom_d a,bnd_prtmst b
               where A.BG_PRT_NO = v_prt
                 and nvl(seq,-1) <= nvl(v_seq,100000)
                 and a.prt_no = b.prt_no(+)
                 AND NVL(A.END_DATE,NVL(V_Q_DATE,SYSDATE+1)) >= NVL(V_Q_DATE,SYSDATE)
                 ORDER BY ORDER_LINE;

              /*   AND A.APP_ID IS NOT NULL  --(列入考慮)
                 AND NVL(A.CHANGE_TYPE,'NEW') = 'CLOSE'
                 and EXISTS (SELECT 'X' FROM BND_BOM_APP C
                              WHERE APP_ID = v_app_id
                                AND NVL(C.APP_DATE,C.BEG_DATE) BETWEEN NVL(A.BEG_DATE,NVL(C.APP_DATE,C.BEG_DATE)) AND NVL(A.END_DATE,NVL(C.APP_DATE,C.BEG_DATE)))
               order by order_line;*/
  a_qty_per        number;
  a_qty_loss       number;
  a_qty_use        number;
BEGIN
  for c1 in c loop
      v_id := nvl(v_id,0) + 1;
      a_qty_per  := fgc_qty(v_qty_per+v_qty_loss,c1.qty_per);
      a_qty_loss := fgc_qty(v_qty_per+v_qty_loss,c1.qty_loss);
      a_qty_use  := fgc_qty(v_qty,c1.qty_use);
    BEGIN
      insert into bnd_fgc_temp(fg_prt_no,lev,GROUP_PRT,BG_PRT_NO,
                               PRT_NO,line,seq,
                               qty_per,qty_loss,
                               EXP_QTY_PER,EXP_QTY_LOSS,EXP_QTY,
                               APP_ID,BND_CTRL,prt_type,
                               ID,
                               NOTE1,
                               NOTE2,
                               QTY1,
                               QTY2,
                               QTY3)
                        values(v_fg_prt,v_level+1,C1.BG_GROUP_PRT,c1.bg_prt_no,
                               c1.PRT_NO,v_id,c1.seq,
                               c1.qty_per,c1.qty_loss,a_qty_per,
                               a_qty_loss,a_qty_use,
                               '',C1.BND_CTRL,c1.prt_type,
                               V_KEY_ID,
                               C1.SUB_YES_NO,
                               C1.NOTE2,
                               C1.NT_PRICE,
                               NVL(V_QTY_PER_N,0)*NVL(C1.QTY_PER,0),
                               NVL(V_QTY_LOSS_N,0)*NVL(C1.QTY_LOSS,0));
      bnd_fgc_tmp02(v_fg_prt,c1.prt_no,a_qty_use,null,
                  v_level+1,v_id,a_qty_per,a_qty_loss,V_Q_DATE,V_KEY_ID,
                  V_QTY_PER_N*NVL(C1.QTY_PER,0),
                  V_QTY_LOSS_N*NVL(C1.QTY_LOSS,0));
    end;
  end loop;
END BND_FGC_TMP02;
-----------------------------------------------------------------------------------------------------------------------------------------------------------------
Procedure  BND_FGC_TMP03 (v_fg_prt in varchar2,v_key_id in varchar2,v_qdate in date) IS
		   v_chk varchar2(1);
	       v_lev number;
		   cursor c is select bg_prt_no,exp_qty
					     from bnd_fgc_temp03 a
					    where id = v_key_id
						  and lev = v_lev-1
					      and exists (select '1' from bnd_bom_d b where b.prt_no = a.bg_prt_no);		   				  						  
		   cursor d is select bg_prt_no,max(b.app_id)app_id,max(b.bom_no) bom_no	
		                 from bnd_fgc_temp03 a,bnd_bom_list b	
					    where id = v_key_id 
					      and a.bg_prt_no = b.prt_no
						  and fin_lev = 'Y'
				        group by bg_Prt_no;	  
begin 
	v_chk := 'Y';
	v_lev := 1;
	loop				   
	  if v_lev = 1 then		
	     insert into bnd_fgc_temp03(id,fg_prt_no,lev,BG_PRT_NO,PRT_NO,exp_qty,fin_lev)
		 select v_key_id,v_fg_prt,v_lev,bg_prt_no,v_fg_prt,nvl(qty_per,0)+nvl(qty_loss,0),'Y'
		   from bnd_bom_d
		  where prt_no =   v_fg_prt
		    and nvl(v_qdate,beg_date) between beg_date and nvl(end_date,to_date('99991231','yyyymmdd')); 
	  else	
		for c1 in c loop
		    insert into bnd_fgc_temp03(id,fg_prt_no,lev,BG_PRT_NO,PRT_NO,exp_qty,fin_lev)
				                select v_key_id,v_fg_prt,v_lev,bg_prt_no,prt_no,((nvl(qty_per,0)+nvl(qty_loss,0))*c1.exp_qty),'Y'
				                  from bnd_bom_d 
							     where prt_no = c1.bg_prt_no
				                   and nvl(v_qdate,beg_date) between beg_date and nvl(end_date,to_date('99991231','yyyymmdd'));
	    end loop;
	  end if ;  
	  begin
		select 'Y' into v_chk from bnd_bom_d a
		 where exists (select '1' from bnd_fgc_temp03 where id = v_key_id and lev = v_lev and bg_prt_no = a.prt_no);
	  exception when too_many_rows then v_chk := 'Y';
				when no_data_found then v_chk := 'N';
	  end;		
	exit when v_chk = 'N';
		   v_lev := v_lev + 1;
	end loop;
	update bnd_fgc_temp03 a set fin_lev = 'N' where exists (select '1' from bnd_bom_d b where b.prt_no = a.bg_prt_no);
	for d1 in d loop
	    update bnd_fgc_temp03 set app_id = d1.app_id,bom_no = d1.bom_no
		 where bg_prt_no = d1.bg_prt_no
		   and id = v_key_id;
    end loop;		   
END BND_FGC_TMP03;
------------------------------------------------------------------------------------------------
End; 
