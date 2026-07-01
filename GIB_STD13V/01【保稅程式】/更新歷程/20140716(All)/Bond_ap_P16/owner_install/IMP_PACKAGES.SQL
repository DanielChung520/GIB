CREATE OR REPLACE Package BND_BOM is
  /* 計算展開數量 */
   FUNCTION FGC_QTY (v_pre in number,v_qty in number)RETURN number;
  /*成品折合數量(多階)*/
   Procedure  BND_FGC_TMP (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                           v_seq in number,v_level in number,v_id in out number,
                           v_qty_per in number,v_qty_loss in number,v_app_id in number);
  /* 成品折合數量累計 */
   PROCEDURE FGC_TTL (v_id in number,v_prt in varchar2,v_qty in number,v_exp_qty in number,
                      v_group_prt in varchar2,v_priority in varchar2);
  /* 成品折合(多階) */
   PROCEDURE BOM_FGC (v_bg_prt_no in varchar2,v_app_id in number,v_type in varchar2,
                      v_phy_qty in number,v_year in number);
  /* 成品折合(多階)---群組 */
 --  PROCEDURE BOM_FGC_GRP (v_prod in varchar2,v_group in varchar2,v_rev in number,v_type in varchar2,
 --                         v_phy_qty in number,v_year in number,v_id in number,v_line in number);
  /* 盤點成品折合統計 */
   PROCEDURE BOM_STOCK_TYPE (v_phy_no in varchar2,v_prt_no in varchar2,v_prt_type in varchar2,
                             v_stk_type in varchar2,v_phy_qty in number,v_stk_id in number,
                             v_stk_no in varchar2,v_group_prt in varchar2);
  /* 盤點成品折合(多階) */
   PROCEDURE BOM_STOCK_FGC (v_phy_no in varchar2,v_prt_no in varchar2,
                            v_prt_type in varchar2,v_stk_type in varchar2,
                            v_phy_qty in number,v_stk_id in number,v_stk_no in varchar2,
                            v_seq in number,v_group_prt in varchar2);
  /* 盤點成品折合(多階) */
   --PROCEDURE BOM_STOCK_FGC_GRP (v_phy_no in varchar2,v_prod in varchar2,v_group in varchar2,
    --                            v_rev in number,v_prt_type in varchar2,v_stk_type in varchar2,
     --                           v_phy_qty in number,v_stk_id in number,v_stk_no in varchar2,
     --                           v_seq in number);
  /* APP_ID */
   FUNCTION FIND_APP_ID (v_PRT_NO in VARCHAR2,v_DATE in DATE)RETURN number;
     /* APP_NO */
   FUNCTION FIND_APP_NO (v_PRT_NO in VARCHAR2,v_DATE in DATE)RETURN VARCHAR2;
     /* APP_DATE */
   FUNCTION FIND_APP_DATE (v_PRT_NO in VARCHAR2,v_DATE in DATE)RETURN DATE;
   Procedure  BND_FGC_TMP01 (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                           v_seq in number,v_level in number,v_id in out number,
                           v_qty_per in number,v_qty_loss in number,v_app_id in number,V_KEY_ID IN NUMBER,
                           V_QTY_PER_N IN NUMBER,V_QTY_LOSS_N IN NUMBER);
     /* 未申請BOM列印 */
   Procedure  BND_FGC_TMP02 (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                           v_seq in number,v_level in number,v_id in out number,
                           v_qty_per in number,v_qty_loss in number,v_Q_dATE in DATE,V_KEY_ID IN NUMBER,
                           V_QTY_PER_N IN NUMBER,V_QTY_LOSS_N IN NUMBER);
END;
/
CREATE OR REPLACE PACKAGE BODY BND_BOM is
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
                 AND NVL(A.CHANGE_TYPE,'NEW') = 'CLOSE'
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
  cursor c is select prt_no,group_prt,priority,qty_per,qty_loss,seq,
                     sum(exp_qty)exp_qty
                from bnd_fgc_temp
               where ((bnd_ctrl ='Y' AND PRT_TYPE = 'RM')  OR (GROUP_PRT IS NOT NULL ))
            group by prt_no,group_prt,priority,qty_per,qty_loss,seq;
  v_value        varchar2(1);
  v_fgc_id       number(20);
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
                                   order by to_number(priority),decode(bnd_ctrl,'Y','1','N',2),nvl(nt_price,0),prt_no;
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
  cursor c is select prt_no,group_prt,priority,qty_per,qty_loss,seq,
                     sum(exp_qty)exp_qty
                from bnd_fgc_temp
               where ((bnd_ctrl ='Y' AND PRT_TYPE = 'RM')  OR (GROUP_PRT IS NOT NULL ))
            group by prt_no,group_prt,priority,qty_per,qty_loss,seq;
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
                                   order by to_number(priority),decode(bnd_ctrl,'Y','1','N',2),nvl(nt_price,0),prt_no;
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
                     NT_PRICE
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
                               v_app_id,C1.BND_CTRL,c1.prt_type,
                               V_KEY_ID,
                               C1.SUB_YES_NO,
                               C1.NOTE2,
                               C1.NT_PRICE,
                               NVL(V_QTY_PER_N,0)*NVL(C1.QTY_PER,0),
                               NVL(V_QTY_LOSS_N,0)*NVL(C1.QTY_LOSS,0));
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
------------------------------------------------------------------------------------------------
End;
/
CREATE OR REPLACE PACKAGE BND_BOM_COMPARE IS
   --PRIMARY BOM
     Procedure  BND_D (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                           v_seq in number,v_level in number,v_id in out number,
                           v_qty_per in number,v_qty_loss in number,v_app_id in number,V_KEY_ID IN NUMBER,V_COMPARE_KEY IN VARCHAR2,
                           V_SEQ_FLAG IN VARCHAR2,V_TYPE IN NUMBER,V_SAME_BOM IN VARCHAR2);
   --SECEND BOM
     Procedure  SEC_D (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                           v_seq in number,v_level in number,v_id in out number,
                           v_qty_per in number,v_qty_loss in number,v_QUERY_DATE IN DATE,V_KEY_ID IN NUMBER,V_COMPARE_KEY IN VARCHAR2,
                           V_SEQ_FLAG IN VARCHAR2,V_TYPE IN NUMBER,V_SAME_BOM IN VARCHAR2);
    --年度結算排序
     Procedure  YEAR_CLV (V_PHY_NO IN VARCHAR2,V_TYPE IN VARCHAR2,V_SESSION IN NUMBER);
    --年度結算排序
     Procedure  YEAR_BEG (V_PHY_NO IN VARCHAR2,V_TYPE IN VARCHAR2,V_SESSION IN NUMBER);
END;
/
CREATE OR REPLACE PACKAGE BODY BND_BOM_COMPARE IS
Procedure  BND_D (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                        v_seq in number,v_level in number,v_id in out number,
                        v_qty_per in number,v_qty_loss in number,v_app_id in number,V_KEY_ID IN NUMBER,V_COMPARE_KEY IN VARCHAR2,
                        V_SEQ_FLAG IN VARCHAR2,V_TYPE IN NUMBER,V_SAME_BOM IN VARCHAR2) IS
 cursor c is select line,a.bg_prt_no,a.prt_no,
                     nvl(qty_per,0)qty_per,nvl(qty_loss,0) qty_loss,
                     (nvl(qty_per,0)+nvl(qty_loss,0)) qty_use,
                     order_line,seq,
                     b.bg_group_prt,a.bnd_ctrl,decode(b.prt_type,'SF','FG','MA','RM',prt_type)prt_type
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
   C_COMPARE_KEY  VARCHAR2(4000);
   C_SEQ_FLAG     VARCHAR2(50);
BEGIN
  for c1 in C loop
      v_id := nvl(v_id,0) + 1;
      IF NVL(V_SEQ_FLAG,'N') = 'Y' THEN
      	 C_SEQ_FLAG := '/'||TO_CHAR(C1.SEQ)||'/';
      ELSE
      	 C_SEQ_FLAG := '*';
      END IF;
      IF C1.BG_PRT_NO = V_FG_PRT THEN
      	 IF NVL(V_SAME_BOM,'Y') = 'Y' THEN
      	    C_COMPARE_KEY := TO_CHAR(V_KEY_ID)||'$'||C1.BG_PRT_NO||C_SEQ_FLAG||C1.PRT_NO;
      	 ELSE
      	    C_COMPARE_KEY := TO_CHAR(V_KEY_ID)||'$'||C_SEQ_FLAG||C1.PRT_NO;
      	 END IF;
      ELSE
        	C_COMPARE_KEY := V_COMPARE_KEY||C_SEQ_FLAG||C1.PRT_NO;
      END IF;
    BEGIN
      insert into bnd_BOM_COMPARE_TEMP( D_ID     ,
                                       D_LINE   ,
                                       D_BG_PRT_NO,
                                       D_PRT_NO   ,
                                       D_SEQ     ,
                                       D_QTY_PER  ,
                                       D_QTY_LOSS   ,
                                       D_TTL_QTY  ,
                                       D_TYPE ,
                                       COMPARE_KEY        )
                        values(V_KEY_ID,
                               V_ID,
                               DECODE(V_SAME_BOM,'Y',C1.BG_PRT_NO,NULL),
                               C1.PRT_NO,
                               C1.SEQ,
                               C1.QTY_PER,
                               C1.QTY_LOSS,
                               C1.QTY_USE,
                               V_TYPE,
                               C_COMPARE_KEY);
      bnd_D(v_fg_prt,c1.prt_no,C1.QTY_USE,null,
                  v_level+1,v_id,C1.qty_per,C1.qty_loss,v_app_id,V_KEY_ID,C_COMPARE_KEY,V_SEQ_FLAG,V_TYPE,V_SAME_BOM);
    end;
  end loop;
END BND_D;
-------------------------
Procedure  SEC_D (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                        v_seq in number,v_level in number,v_id in out number,
                        v_qty_per in number,v_qty_loss in number,v_QUERY_DATE IN DATE,V_KEY_ID IN NUMBER,V_COMPARE_KEY IN VARCHAR2,
                        V_SEQ_FLAG IN VARCHAR2,V_TYPE IN NUMBER,V_SAME_BOM IN VARCHAR2) IS
 cursor c is
  SELECT PRT_F BG_PRT_NO,SEQ,PRT_C PRT_NO,R_qTY QTY_PER,S_QTY QTY_LOSS,(NVL(R_QTY,0) + NVL(S_QTY,0)) QTY_USE
    FROM GIB_BOM_VIEW
      WHERE TO_CHAR(EFFECTIVITY_DATE,'YYYYMMDD') < TO_CHAR(V_QUERY_DATE,'YYYYMMDD')
       AND NVL(TO_CHAR(DISABLE_DATE,'YYYYMMDD'),TO_CHAR(V_QUERY_DATE,'YYYYMMDD')) >= TO_CHAR(V_QUERY_DATE,'YYYYMMDD')
       AND PRT_F = V_PRT;
   C_COMPARE_KEY  VARCHAR2(4000);
   C_SEQ_FLAG     VARCHAR2(50);
BEGIN
  for c1 in C loop
      v_id := nvl(v_id,0) + 1;
      IF NVL(V_SEQ_FLAG,'N') = 'Y' THEN
      	 C_SEQ_FLAG := '/'||TO_CHAR(C1.SEQ)||'/';
      ELSE
      	 C_SEQ_FLAG := '*';
      END IF;
      IF C1.BG_PRT_NO = V_FG_PRT THEN
      	IF NVL(V_SAME_BOM,'Y') = 'Y' THEN
      	 C_COMPARE_KEY := TO_CHAR(V_KEY_ID)||'$'||C1.BG_PRT_NO||C_SEQ_FLAG||C1.PRT_NO;
      	ELSE
      	 C_COMPARE_KEY := TO_CHAR(V_KEY_ID)||'$'||C_SEQ_FLAG||C1.PRT_NO;
      	END IF;
      ELSE
        	C_COMPARE_KEY := V_COMPARE_KEY||C_SEQ_FLAG||C1.PRT_NO;
      END IF;
    BEGIN
      insert into bnd_BOM_COMPARE_TEMP( D_ID     ,
                                       D_LINE   ,
                                       D_BG_PRT_NO,
                                       D_PRT_NO   ,
                                       D_SEQ     ,
                                       D_QTY_PER  ,
                                       D_QTY_LOSS   ,
                                       D_TTL_QTY  ,
                                       D_TYPE ,
                                       COMPARE_KEY        )
                        values(V_KEY_ID,
                               V_ID,
                               DECODE(V_SAME_BOM,'Y',C1.BG_PRT_NO,NULL),
                               C1.PRT_NO,
                               C1.SEQ,
                               C1.QTY_PER,
                               C1.QTY_LOSS,
                               C1.QTY_USE,
                               V_TYPE,
                               C_COMPARE_KEY);
      SEC_D(v_fg_prt,c1.prt_no,C1.QTY_USE,null,
                  v_level+1,v_id,C1.qty_per,C1.qty_loss,v_QUERY_dATE,V_KEY_ID,C_COMPARE_KEY,V_SEQ_FLAG,V_TYPE,V_SAME_BOM);
    end;
  end loop;
END SEC_D;
---------------------------------------------------------------------------------
Procedure  YEAR_CLV (V_PHY_NO IN VARCHAR2,V_TYPE IN VARCHAR2,V_SESSION IN NUMBER) IS
   V_BG_GROUP_PRT  VARCHAR2(100);
   V_PRT_NO      VARCHAR2(50);
  CURSOR C1 IS
SELECT A.PHY_NO ,
       A.PRT_NO        ,
       A.BG_GROUP_PRT,
       A.PRIORITY     ,
       A.B_BEG_QTY     ,
       A.B_TTL_IN      ,
       A.N_BEG_QTY     ,
       A.N_TTL_IN      ,
       A.F_SALE_QTY    ,
       A.SALE_QTY      ,
       A.OUT_QTY       ,
       A.SCRAP_QTY     ,
       A.BOOK_QTY      ,
       A.PHY_QTY       ,
       A.TAX_QTY       ,
       A.B_END_QTY     ,
       A.N_END_QTY     ,
       A.PI_QTY        ,
       A.AI_QTY        ,
       A.DI_QTY        ,
       A.WAR_QTY       ,
       A.FGC_ALL_QTY,
       A.FGC_BAL_QTY,
       A.STK_BAL_QTY,
       A.PI_ALW      ,
       A.CAL_FLAG
 FROM BND_PHY_ANALYSIS A,BND_PRTMST B
   WHERE A.PRT_NO = B.PRT_NO
     AND A.PHY_NO = V_PHY_NO
     AND A.BG_GROUP_PRT IS NULL
     AND NVL(B.YEAR_DISPLAY,'Y') = 'Y'
UNION ALL
SELECT A.PHY_NO ,
       A.PRT_NO        ,
       A.BG_GROUP_PRT,
       A.PRIORITY     ,
       A.B_BEG_QTY     ,
       A.B_TTL_IN      ,
       A.N_BEG_QTY     ,
       A.N_TTL_IN      ,
       A.F_SALE_QTY    ,
       A.SALE_QTY      ,
       A.OUT_QTY       ,
       A.SCRAP_QTY     ,
       A.BOOK_QTY      ,
       A.PHY_QTY       ,
       A.TAX_QTY       ,
       A.B_END_QTY     ,
       A.N_END_QTY     ,
       A.PI_QTY        ,
       A.AI_QTY        ,
       A.DI_QTY        ,
       A.WAR_QTY       ,
       A.FGC_ALL_QTY,
       A.FGC_BAL_QTY,
       A.STK_BAL_QTY,
       A.PI_ALW      ,
       A.CAL_FLAG
 FROM BND_PHY_ANALYSIS A,BND_PRTMST B
   WHERE A.PRT_NO = B.PRT_NO
     AND (A.PHY_NO,A.BG_GROUP_PRT,A.PRT_NO) IN (SELECT PHY_NO,BG_GROUP_PRT,MIN(PRT_NO) PRT_NO
                                                  FROM BND_PHY_ANALYSIS
                                                   WHERE BG_GROUP_PRT IS NOT NULL
                                                     AND PHY_NO = V_PHY_NO
                                                     GROUP BY PHY_NO,BG_GROUP_PRT)
     AND A.BG_GROUP_PRT IS NOT NULL
     AND A.PHY_NO = V_PHY_NO
     AND NVL(B.YEAR_DISPLAY,'Y') = 'Y'
  ORDER BY 1,2;
  CURSOR C2 IS
  SELECT A.PHY_NO ,
       A.PRT_NO        ,
       A.BG_GROUP_PRT,
       A.PRIORITY     ,
       A.B_BEG_QTY     ,
       A.B_TTL_IN      ,
       A.N_BEG_QTY     ,
       A.N_TTL_IN      ,
       A.F_SALE_QTY    ,
       A.SALE_QTY      ,
       A.OUT_QTY       ,
       A.SCRAP_QTY     ,
       A.BOOK_QTY      ,
       A.PHY_QTY       ,
       A.TAX_QTY       ,
       A.B_END_QTY     ,
       A.N_END_QTY     ,
       A.PI_QTY        ,
       A.AI_QTY        ,
       A.DI_QTY        ,
       A.WAR_QTY       ,
       A.FGC_ALL_QTY,
       A.FGC_BAL_QTY,
       A.STK_BAL_QTY,
       A.PI_ALW      ,
       A.CAL_FLAG
 FROM BND_PHY_ANALYSIS A,BND_PRTMST B
   WHERE A.PRT_NO = B.PRT_NO
     AND (A.PHY_NO,A.BG_GROUP_PRT,A.PRT_NO) NOT IN (SELECT PHY_NO,BG_GROUP_PRT,MIN(PRT_NO) PRT_NO
                                                  FROM BND_PHY_ANALYSIS
                                                   WHERE BG_GROUP_PRT IS NOT NULL
                                                     AND BG_GROUP_PRT = V_BG_GROUP_PRT
                                                     AND PHY_NO = V_PHY_NO
                                                     GROUP BY PHY_NO,BG_GROUP_PRT)
     AND A.BG_GROUP_PRT IS NOT NULL
     AND A.BG_GROUP_PRT = V_BG_GROUP_PRT
     AND A.PHY_NO = V_PHY_NO
     AND NVL(B.YEAR_DISPLAY,'Y') = 'Y'
     ORDER BY 1,2;
   V_LINE_FIRST  PLS_INTEGER;
   V_LINE_SECORD PLS_INTEGER;
   V_YEAR        PLS_INTEGER;
BEGIN
	V_LINE_FIRST := 0;
  BEGIN
	  DELETE  BND_PHY_ANALYSIS_TEMP
	    WHERE SESSION_ID IS NULL
	      OR  SESSION_ID = V_SESSION;
  END;
  DBMS_STANDARD.COMMIT;
	--第一次排序
	FOR T1 IN C1 LOOP
		IF T1.BG_GROUP_PRT IS NULL THEN
			 V_LINE_SECORD := NULL;
			 V_BG_GROUP_PRT := NULL;
			 V_PRT_NO := NULL;
		ELSE
			 V_LINE_SECORD := 1;
			 V_BG_GROUP_PRT := T1.BG_GROUP_PRT;
			 V_PRT_NO := T1.PRT_NO;
		END IF;
		V_LINE_FIRST := NVL(V_LINE_FIRST,0) + 1;
    BEGIN
	    INSERT INTO  BND_PHY_ANALYSIS_TEMP(LINE_FIRST ,
                                         LINE_SECORD,
                                         PHY_NO     ,
                                         PRT_NO     ,
                                         BG_GROUP_PRT,
                                         PRIORITY   ,
                                         B_BEG_QTY   ,
                                         B_TTL_IN    ,
                                         N_BEG_QTY   ,
                                         N_TTL_IN    ,
                                         F_SALE_QTY  ,
                                         SALE_QTY    ,
                                         OUT_QTY     ,
                                         SCRAP_QTY   ,
                                         BOOK_QTY    ,
                                         PHY_QTY     ,
                                         TAX_QTY     ,
                                         B_END_QTY   ,
                                         N_END_QTY   ,
                                         PI_QTY      ,
                                         AI_QTY      ,
                                         DI_QTY      ,
                                         WAR_QTY     ,
                                         FGC_ALL_QTY ,
                                         FGC_BAL_QTY  ,
                                         STK_BAL_QTY  ,
                                         PI_ALW      ,
                                         CAL_FLAG    ,
                                         TYPE        ,
                                         SESSION_ID  )
                                  VALUES(V_LINE_FIRST,
                                         V_LINE_SECORD,
                                         T1.PHY_NO     ,
                                         T1.PRT_NO     ,
                                         T1.BG_GROUP_PRT,
                                         T1.PRIORITY   ,
                                         T1.B_BEG_QTY   ,
                                         T1.B_TTL_IN    ,
                                         T1.N_BEG_QTY   ,
                                         T1.N_TTL_IN    ,
                                         T1.F_SALE_QTY  ,
                                         T1.SALE_QTY    ,
                                         T1.OUT_QTY     ,
                                         T1.SCRAP_QTY   ,
                                         T1.BOOK_QTY    ,
                                         T1.PHY_QTY     ,
                                         T1.TAX_QTY     ,
                                         T1.B_END_QTY   ,
                                         T1.N_END_QTY   ,
                                         T1.PI_QTY      ,
                                         T1.AI_QTY      ,
                                         T1.DI_QTY      ,
                                         T1.WAR_QTY     ,
                                         T1.FGC_ALL_QTY ,
                                         T1.FGC_BAL_QTY  ,
                                         T1.STK_BAL_QTY  ,
                                         T1.PI_ALW      ,
                                         T1.CAL_FLAG    ,
                                         V_TYPE,
                                         V_SESSION);
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
    IF T1.BG_GROUP_PRT IS NOT NULL  THEN
    --擇一料
    FOR T2 IN C2 LOOP
    	 V_LINE_SECORD := NVL(V_LINE_SECORD,1)+1;
    	 BEGIN
	    INSERT INTO  BND_PHY_ANALYSIS_TEMP(LINE_FIRST ,
                                         LINE_SECORD,
                                         PHY_NO     ,
                                         PRT_NO     ,
                                         BG_GROUP_PRT,
                                         PRIORITY   ,
                                         B_BEG_QTY   ,
                                         B_TTL_IN    ,
                                         N_BEG_QTY   ,
                                         N_TTL_IN    ,
                                         F_SALE_QTY  ,
                                         SALE_QTY    ,
                                         OUT_QTY     ,
                                         SCRAP_QTY   ,
                                         BOOK_QTY    ,
                                         PHY_QTY     ,
                                         TAX_QTY     ,
                                         B_END_QTY   ,
                                         N_END_QTY   ,
                                         PI_QTY      ,
                                         AI_QTY      ,
                                         DI_QTY      ,
                                         WAR_QTY     ,
                                         FGC_ALL_QTY ,
                                         FGC_BAL_QTY  ,
                                         STK_BAL_QTY  ,
                                         PI_ALW      ,
                                         CAL_FLAG    ,
                                         TYPE        ,
                                         SESSION_ID  )
                                  VALUES(V_LINE_FIRST,
                                         V_LINE_SECORD,
                                         T2.PHY_NO     ,
                                         T2.PRT_NO     ,
                                         T2.BG_GROUP_PRT,
                                         T2.PRIORITY   ,
                                         T2.B_BEG_QTY   ,
                                         T2.B_TTL_IN    ,
                                         T2.N_BEG_QTY   ,
                                         T2.N_TTL_IN    ,
                                         T2.F_SALE_QTY  ,
                                         T2.SALE_QTY    ,
                                         T2.OUT_QTY     ,
                                         T2.SCRAP_QTY   ,
                                         T2.BOOK_QTY    ,
                                         T2.PHY_QTY     ,
                                         T2.TAX_QTY     ,
                                         T2.B_END_QTY   ,
                                         T2.N_END_QTY   ,
                                         T2.PI_QTY      ,
                                         T2.AI_QTY      ,
                                         T2.DI_QTY      ,
                                         T2.WAR_QTY     ,
                                         T2.FGC_ALL_QTY ,
                                         T2.FGC_BAL_QTY  ,
                                         T2.STK_BAL_QTY  ,
                                         T2.PI_ALW      ,
                                         T2.CAL_FLAG    ,
                                         V_TYPE,
                                         V_SESSION);
      EXCEPTION WHEN OTHERS THEN NULL;
      END;
    END LOOP;
    END IF;
  END LOOP;
  DBMS_STANDARD.COMMIT;
  BEGIN
    select min(year) into v_YEAR
      from bnd_period
        where year > (SELECT YEAR FROM BND_PHY
                         WHERE NO = V_PHY_NO);
  EXCEPTION WHEN OTHERS THEN
    BEGIN
  	  SELECT YEAR INTO V_YEAR FROM BND_PHY
  	    WHERE NO = V_PHY_NO;
    EXCEPTION WHEN OTHERS THEN
    	  V_YEAR := TO_NUMBER(TO_CHAR(SYSDATE,'YYYY'))-1911;
    END;
  END;
  BND_BOM_COMPARE.YEAR_BEG(V_PHY_NO,TO_CHAR(V_YEAR),V_SESSION);
END YEAR_CLV;
--------------------------------
Procedure  YEAR_BEG (V_PHY_NO IN VARCHAR2,V_TYPE IN VARCHAR2,V_SESSION IN NUMBER) IS
   V_BG_GROUP_PRT  VARCHAR2(100);
   V_PRT_NO        VARCHAR2(50);
   V_YEAR          PLS_INTEGER;
  CURSOR C1 IS
SELECT A.YEAR ,
       A.BP_PRT_NO      PRT_NO  ,
       A.BG_GROUP_PRT_BEG BG_GROUP_PRT,
       A.BBEG_QTY B_END_QTY     ,
       A.NBEG_QTY N_END_QTY
 FROM BND_GROUP_BEG A,BND_PRTMST B
   WHERE A.BP_PRT_NO = B.PRT_NO
     AND A.YEAR   = V_YEAR
     AND A.BG_GROUP_PRT_BEG IS NULL
     AND NVL(B.YEAR_DISPLAY,'Y') = 'Y'
UNION ALL
SELECT A.YEAR ,
       A.BP_PRT_NO        ,
       A.BG_GROUP_PRT_BEG BG_BGOUP_PRT,
       A.BBEG_QTY B_END_QTY     ,
       A.NBEG_QTY N_END_QTY
 FROM BND_GROUP_BEG A,BND_PRTMST B
   WHERE A.BP_PRT_NO = B.PRT_NO
     AND (A.YEAR,A.BG_GROUP_PRT_BEG,A.BP_PRT_NO) IN (SELECT YEAR,BG_GROUP_PRT_BEG,MIN(BP_PRT_NO) PRT_NO
                                                  FROM BND_GROUP_BEG
                                                   WHERE BG_GROUP_PRT_BEG IS NOT NULL
                                                     AND YEAR = V_YEAR
                                                     GROUP BY YEAR,BG_GROUP_PRT_BEG)
     AND A.BG_GROUP_PRT_BEG IS NOT NULL
     AND A.YEAR = V_YEAR
     AND NVL(B.YEAR_DISPLAY,'Y') = 'Y'
  ORDER BY 1,2;
  CURSOR C2 IS
  SELECT A.YEAR ,
       A.BP_PRT_NO       PRT_NO ,
       A.BG_GROUP_PRT_BEG BG_GROUP_PRT,
       A.BBEG_QTY B_END_QTY     ,
       A.NBEG_QTY N_END_QTY
 FROM BND_GROUP_BEG A,BND_PRTMST B
   WHERE A.BP_PRT_NO = B.PRT_NO
     AND (A.YEAR,A.BG_GROUP_PRT_BEG,A.BP_PRT_NO) NOT IN (SELECT YEAR,BG_GROUP_PRT_BEG,MIN(BP_PRT_NO) PRT_NO
                                                  FROM BND_GROUP_BEG
                                                   WHERE BG_GROUP_PRT_BEG IS NOT NULL
                                                     AND BG_GROUP_PRT_BEG = V_BG_GROUP_PRT
                                                     AND YEAR = V_YEAR
                                                     GROUP BY YEAR,BG_GROUP_PRT_BEG)
     AND A.BG_GROUP_PRT_BEG IS NOT NULL
     AND A.BG_GROUP_PRT_BEG = V_BG_GROUP_PRT
     AND A.YEAR = V_YEAR
     AND NVL(B.YEAR_DISPLAY,'Y') = 'Y'
     ORDER BY 1,2;
   V_LINE_FIRST  PLS_INTEGER;
   V_LINE_SECORD PLS_INTEGER;
BEGIN
  BEGIN
    select min(year) into v_YEAR
      from bnd_period
        where year > (SELECT YEAR FROM BND_PHY
                         WHERE NO = V_PHY_NO);
  EXCEPTION WHEN OTHERS THEN
    BEGIN
  	  SELECT YEAR INTO V_YEAR FROM BND_PHY
  	    WHERE NO = V_PHY_NO;
    EXCEPTION WHEN OTHERS THEN
    	  V_YEAR := TO_NUMBER(TO_CHAR(SYSDATE,'YYYY'))-1911;
    END;
  END;
	V_LINE_FIRST := 0;
	--第一次排序
	FOR T1 IN C1 LOOP
		IF T1.BG_GROUP_PRT IS NULL THEN
			 V_LINE_SECORD := NULL;
			 V_BG_GROUP_PRT := NULL;
			 V_PRT_NO := NULL;
		ELSE
			 V_LINE_SECORD := 1;
			 V_BG_GROUP_PRT := T1.BG_GROUP_PRT;
			 V_PRT_NO := T1.PRT_NO;
		END IF;
		V_LINE_FIRST := NVL(V_LINE_FIRST,0) + 1;
    BEGIN
	    INSERT INTO  BND_PHY_ANALYSIS_TEMP(LINE_FIRST ,
                                         LINE_SECORD,
                                         PHY_NO     ,
                                         PRT_NO     ,
                                         BG_GROUP_PRT,
                                         B_END_QTY   ,
                                         N_END_QTY   ,
                                         TYPE        ,
                                         SESSION_ID  )
                                  VALUES(V_LINE_FIRST,
                                         V_LINE_SECORD,
                                         T1.YEAR     ,
                                         T1.PRT_NO     ,
                                         T1.BG_GROUP_PRT,
                                         T1.B_END_QTY   ,
                                         T1.N_END_QTY   ,
                                         V_TYPE,
                                         V_SESSION);
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
    IF T1.BG_GROUP_PRT IS NOT NULL  THEN
    --擇一料
    FOR T2 IN C2 LOOP
    	 V_LINE_SECORD := NVL(V_LINE_SECORD,1)+1;
    	 BEGIN
	    INSERT INTO  BND_PHY_ANALYSIS_TEMP(LINE_FIRST ,
                                         LINE_SECORD,
                                         PHY_NO     ,
                                         PRT_NO     ,
                                         BG_GROUP_PRT,
                                         B_END_QTY   ,
                                         N_END_QTY   ,
                                         TYPE        ,
                                         SESSION_ID  )
                                  VALUES(V_LINE_FIRST,
                                         V_LINE_SECORD,
                                         T2.YEAR     ,
                                         T2.PRT_NO     ,
                                         T2.BG_GROUP_PRT,
                                         T2.B_END_QTY   ,
                                         T2.N_END_QTY   ,
                                         V_TYPE,
                                         V_SESSION);
      EXCEPTION WHEN OTHERS THEN NULL;
      END;
    END LOOP;
    END IF;
  END LOOP;
  DBMS_STANDARD.COMMIT;
END YEAR_BEG;
END;
/
CREATE OR REPLACE PACKAGE                                     BND_INS_GROUP IS
         Procedure  INS_GROUP_PRT (V_FIRST_PRT IN VARCHAR2,v_fg_prt in varchar2,V_SEQ IN VARCHAR2,V_NUMBER IN NUMBER);
         Procedure  GET_BOM_SUB (V_CHOSE IN VARCHAR2) ;
         Procedure  GET_PRT_F (V_CHOSE IN VARCHAR2,V_DATE IN DATE) ;
         TYPE num_array IS TABLE OF VARCHAR2(50) INDEX BY BINARY_INTEGER;
END;
/
CREATE OR REPLACE PACKAGE BODY Bnd_Ins_Group IS
    PROCEDURE  INS_GROUP_PRT (V_FIRST_PRT IN VARCHAR2,v_fg_prt IN VARCHAR2,V_SEQ IN VARCHAR2,V_NUMBER IN NUMBER) IS
       CURSOR C1 IS
          SELECT PRT           ,
                 ORG_ID        ,
                 CRO_TYPE      ,
                 CRO_REFERENCE
             FROM CROSS_REFERENCE
               WHERE EXISTS (SELECT 'X' FROM BND_PRTMST WHERE PRT_NO = CRO_REFERENCE)
                 AND CRO_REFERENCE = V_FG_PRT;
    mem        num_array;
    V_NUM      PLS_INTEGER;
BEGIN
 V_NUM := V_NUMBER +1;
  FOR T1 IN C1 LOOP
    IF T1.PRT <> V_FIRST_PRT THEN
     BEGIN
        UPDATE BND_PRTMST SET BG_GROUP_PRT = V_SEQ,PRIORITY = V_NUM
          WHERE PRT_NO = T1.PRT;
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
      INS_GROUP_PRT(V_FIRST_PRT,T1.PRT,V_SEQ,V_NUM);
    END IF;
  END LOOP;
END INS_GROUP_PRT;
   PROCEDURE  GET_BOM_SUB (V_CHOSE IN VARCHAR2)IS
      CURSOR C1 IS
         SELECT DISTINCT PRT_C FROM GIB_BOM_VIEW
            WHERE EXISTS (SELECT 'X' FROM BND_PRTMST WHERE PRT_NO = PRT_C)
              AND NVL(SUB_YES_NO,'N') = 'Y'
               AND V_CHOSE = 'Y'
          UNION ALL
         SELECT DISTINCT PRT_C FROM GIB_BOM_VIEW
            WHERE EXISTS (SELECT 'X' FROM BND_PRTMST WHERE PRT_NO = PRT_C AND BG_GROUP_PRT IS NULL)
              AND NVL(SUB_YES_NO,'N') = 'Y'
               AND V_CHOSE = 'N';
      V_SEQ     VARCHAR2(50);
      V_NUMBER  PLS_INTEGER;
   BEGIN
     V_NUMBER := 1;
     FOR T1 IN C1 LOOP
       BEGIN
         SELECT BG_GROUP_PRT INTO V_SEQ FROM BND_PRTMST
           WHERE PRT_NO = T1.PRT_C;
       EXCEPTION WHEN OTHERS THEN NULL;
       END;
       IF V_SEQ IS NULL THEN
         SELECT TO_CHAR(BG_GROUP_PRT_SEQ.NEXTVAL) INTO V_SEQ FROM DUAL;
         BEGIN
           INSERT INTO BND_GROUP(GROUP_PRT     ,
                                 GROUP_TYPE    ,
                                 GROUP_DESC    ,
                                 GROUP_UOM     ,
                                 BEG_DATE      )
              SELECT V_SEQ ,
                     PRT_TYPE,
                     V_SEQ ,
                     PRT_UOM,
                     SYSDATE
                FROM BND_PRTMST
                  WHERE PRT_NO = T1.PRT_C;
         EXCEPTION WHEN OTHERS THEN NULL;
         END;
       END IF;
       BEGIN
        UPDATE BND_PRTMST SET BG_GROUP_PRT = V_SEQ ,PRIORITY = V_NUMBER
         WHERE PRT_NO = T1.PRT_C;
      -- EXCEPTION WHEN OTHERS THEN NULL;
       END;
       INS_GROUP_PRT(T1.PRT_C,T1.PRT_C,V_SEQ,V_NUMBER);
    END LOOP;
   END GET_BOM_SUB;
    PROCEDURE  GET_PRT_F (V_CHOSE IN VARCHAR2,V_DATE IN DATE)IS
       CURSOR C1 IS
          SELECT  DISTINCT PRT_C
             FROM GIB_BOM_VIEW
               WHERE  PRT_F =V_CHOSE
                 AND EFFECTIVITY_DATE <= NVL(V_DATE,SYSDATE) AND NVL(DISABLE_DATE,SYSDATE) >NVL(V_DATE,NVL(DISABLE_DATE-1,SYSDATE-1));
       V_CHECK PLS_INTEGER;
    BEGIN
      FOR T1 IN C1 LOOP
       Bnd_Ins_Group.GET_PRT_F(T1.PRT_C,V_DATE);
      END LOOP;
         BEGIN
      	   SELECT COUNT(*) INTO V_CHECK FROM GIB_BOM_VIEW
      	     WHERE PRT_F = V_CHOSE;
         EXCEPTION WHEN OTHERS THEN NULL;
         END;
         IF NVL(V_CHECK,0) <> 0  THEN
           BEGIN
             INSERT INTO GIB_BOM_TEMP (PRT_F)
                VALUES(V_CHOSE);
             EXCEPTION  WHEN OTHERS THEN NULL;
           END;
         END IF;
      COMMIT;
    END GET_PRT_F;
END;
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
CREATE OR REPLACE PACKAGE Bnd_Out IS
  Procedure Update_Out_Bal(a_id   in number,
                  	  	   a_prt  in varchar2,
	                         a_desc in varchar2,
              		         a_uom  in varchar2,
              		         a_qty  in number,
                           a_line in number,
                           a_wo_no in varchar2);
  Function Out_OnHand(a_id   in number,
                      a_line in number,
                      a_lot  in varchar2,
              	      a_prt  in varchar2) return number;
END;
/
CREATE OR REPLACE PACKAGE BODY bnd_out IS
  Procedure Update_Out_Bal(a_id   in number,
              	  	       a_prt  in varchar2,
	                         a_desc in varchar2,
              		         a_uom  in varchar2,
              		         a_qty  in number,
                           a_line in number,
                           a_wo_no in varchar2) is
  Begin
    Update Bnd_Out_Bal set OnHand_Qty = nvl(OnHand_Qty,0)+ nvl(a_qty,0)
     where Out_Id=a_id
       and line = a_line;
       /*Custs_Lot = a_lot
       and Prt_No    = a_Prt;*/
     if Sql%NotFound then
        insert into Bnd_Out_Bal(Out_id,line,Prt_No,Prt_Desc,Prt_Uom,Original_Qty,OnHand_Qty,Wo_No)
                         values(a_id,a_line,a_prt,a_desc,a_uom,a_qty,a_qty,a_wo_no);
     End if;
  End Update_Out_Bal;
----------
  Function Out_OnHand(a_id   in number,
                      a_line in number,
                      a_lot  in varchar2,
              	      a_prt  in varchar2) return number is
      v_qty    Bnd_Out_Bal.OnHand_Qty%Type;
  Begin
      select OnHand_Qty into v_qty
        from Bnd_Out_Bal
       where Out_Id=a_id
         and line = a_line;
         /*Custs_Lot = a_lot
         and Prt_No    = a_Prt;*/
    return v_qty;
  Exception when No_Data_Found then
    Return 0;
  End Out_OnHand;
END;
/
CREATE OR REPLACE package         BND_PROC is
  FUNCTION eng_to_chi (ENG_DATE IN DATE)
           RETURN number;
  Pragma Restrict_References(eng_to_chi,WNDS);
  FUNCTION chi_to_eng (CHI_DATE IN number)
           RETURN DATE;
  Pragma Restrict_References(chi_to_eng,WNDS);
  FUNCTION chi_to_chi (IN_DATE IN VARCHAR2)
           RETURN CHAR;
  Pragma Restrict_References(chi_to_eng,WNDS);
--return text of the string before the position and send back the string after the position
  function get_before_pos(a_string in out varchar2,a_symbol varchar2) return varchar2;
--return text of the string before the symbol and send back the string after the symbol
  function get_before_pos(a_string in out varchar2,a_pos number) return varchar2;
  function get_before_pos(a_string varchar2, a_symbol varchar2, a_pos number) return varchar2;
END bnd_PROC;
/
CREATE OR REPLACE PACKAGE BODY         bnd_proc IS
    FUNCTION eng_to_chi  (eng_date IN DATE)
      RETURN    number
  IS
      chi_date number(10);
      v_year   number(3);
  BEGIN
      v_year := TO_NUMBER(TO_CHAR(eng_date,'YYYY'))-1911;
      chi_date := to_number(ltrim(to_char(v_year))||ltrim(TO_CHAR(eng_date,'MMDD')));
      RETURN chi_date;
      EXCEPTION
        WHEN OTHERS THEN
             chi_date := NULL;
             RETURN chi_date;
  END eng_to_chi;
  FUNCTION chi_to_eng  (chi_date IN number)
      RETURN    DATE
  IS
      eng_date  DATE;
      len       number;
      v_date    number(10);
  BEGIN
   --   len := length(rtrim(chi_date));
       v_date := chi_date + 19110000;
      eng_date := TO_DATE(ltrim(to_char(v_date,'00000000')),'YYYYMMDD');
      RETURN eng_date;
  exception when others then
    raise_application_error(-20870,'日期格式有問題，請檢查!!');
  END chi_to_eng;
  FUNCTION chi_to_chi  (in_date IN VARCHAR2)
      RETURN    CHAR
  IS
      out_date    CHAR(10);
  BEGIN
      out_date := substr(in_date,1,2)||'/'||substr(in_date,3,2)||'/'||substr(in_date,5,2);
      RETURN out_date;
      EXCEPTION
        WHEN OTHERS THEN
             out_date := NULL;
             RETURN out_date;
  END chi_to_chi;
--get the text before the position
function get_before_pos(a_string in out varchar2,a_pos number) return varchar2 is
 v_length number(4);
 v_pos number(4);
 v_before varchar2(400);
begin
 v_length := length(a_string);
 --v_pos 	:= instr(a_string,a_symbol);
 v_pos := a_pos;
 if v_pos = 0 then
    v_pos := v_length;
 end if;
 v_before := substr(a_string,1,v_pos - 1);
 a_string := substr(a_string,v_pos + 1,v_length - v_pos);
 return v_before;
end; -- get text before position
--get the text before the break symbol
function get_before_pos(a_string in out varchar2,a_symbol varchar2) return varchar2 is
 v_length number(4);
 v_pos number(4);
 v_before varchar2(400);
begin
 v_length := length(a_string);
 v_pos 	:= instr(a_string,a_symbol);
 if v_pos = 0 then
    v_before := substr(a_string,1,v_length);
 else
   v_before := substr(a_string,1,v_pos - 1);
   a_string := substr(a_string,v_pos + 1,v_length - v_pos);
 end if;
 return v_before;
end; -- get text before break symbol
function get_before_pos(a_string varchar2, a_symbol varchar2, a_pos number) return varchar2 is
  v_before varchar2(100);
  v_count  number := 0;
  v_string varchar2(200);
begin
 v_string := a_string;
  loop
    v_count := v_count + 1;
    v_before := get_before_pos(v_string, a_symbol);
    v_string := v_string;
    exit when v_count = a_pos;
  end loop;
  return v_before;
end ;
END bnd_proc;
/
CREATE OR REPLACE Package BND_PROCESS is
  /* phy_year  找出盤點年度 */
  function phy_year(a_phy_no in varchar2)
    return number;
  Pragma Restrict_References(phy_year,WNDS);
  /* phy_no 檢查參數編號 */
  function phy_no(a_no in varchar2)
    return varchar2;
  Pragma Restrict_References(phy_no,WNDS);
  /* btran_code 找出交易代碼之說明及加/扣帳型態 */
  procedure btran_code(a_tran_code in varchar,a_tran_desc out varchar,a_or_d out number);
  /* BND_PERIOD-PERIOD 檢查年度期別是否存在 */
  function PRD(a_period in number,a_year in number)
    return varchar2;
  Pragma Restrict_References(prd,WNDS);
  /* BND_PERIOD-YEAR 檢查年度是否存在 */
  function YR(a_year in number)
    return varchar2;
  Pragma Restrict_References(yr,WNDS);
  /* YEAR,PERIOD--START_DATE 找出每一期間的最後一天 */
  function END_DATE(a_year in number,a_period in number)
    return DATE;
  Pragma Restrict_References(end_date,WNDS);
  /* YEAR,PERIOD START_DATE 找出每一期間的第一天 */
  function START_DATE(a_year in number,a_period in number)
    return DATE;
  Pragma Restrict_References(start_date,WNDS);
  /* YEAR,PERIOD ID 找出年度期別的ID */
  function PER_ID(a_year in number,a_period in number)
    return number;
  Pragma Restrict_References(per_id,WNDS);
  /* PERIOD_ID-YEAR,PERIOD 找出年度、期別 */
  procedure YR_PERIOD(a_period_id in number,a_year out number,a_period out number);
  /* Check part no 檢查料號是否存在 */
  function CK_PRTMST(a_prt_no in varchar2)
    return varchar2;
  Pragma Restrict_References(ck_prtmst,WNDS);
  /* PERIOD_ID 依日期找出年度期別 */
  function PERIOD_ID(a_per_date in date)
    return number;
  Pragma Restrict_References(period_id,WNDS);
  /* Check group part 檢查群組是否存在 */
  function CK_GPRT(a_group_prt in VARCHAR2)
    return VARCHAR2;
  Pragma Restrict_References(ck_gprt,WNDS);
  /* UPDATE_STOCK_SUM 更新群組彙總盤存值 */
  PROCEDURE UPDATE_STOCK_SUM(v_no in varchar2,v_prt in varchar2,
                             v_stk_qty in number ,v_type in varchar,v_stk_no in varchar2,
                             v_stk_id in number,v_group_prt in varchar2);
  /* decimal_site 擷取小數點後碼數 */
  function decimal_site(v_code in varchar2)
    return varchar2;
end ;
/
CREATE OR REPLACE Package Body BND_PROCESS is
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
CREATE OR REPLACE PACKAGE BND_UP_APPID IS
  Procedure UP_BND_TRANS_APP_ID(S_PERIOD_ID IN NUMBER,E_PERIOD_ID IN NUMBER);
  Procedure UP_BND_SCR_APP_ID(S_SC_DATE IN DATE,E_SC_DATE IN DATE);
  Procedure UP_BND_STOCK_FG_APP_ID(S_NO IN VARCHAR2);
  Procedure UP_BND_STOCK_SF_APP_ID(S_NO IN VARCHAR2,V_END_DATE IN DATE);
END;
/
CREATE OR REPLACE PACKAGE BODY BND_UP_APPID IS
  Procedure UP_BND_TRANS_APP_ID(S_PERIOD_ID IN NUMBER,E_PERIOD_ID IN NUMBER)
  IS
    CURSOR C1 IS
       SELECT ID,PRT_NO,TRAN_DATE FROM BND_TRANS
         WHERE PERIOD_ID BETWEEN S_PERIOD_ID AND E_PERIOD_ID
           AND (APP_ID IS NULL OR (APP_ID NOT IN (SELECT APP_ID FROM BND_BOM_APP)))
           AND EXISTS (SELECT 'X' FROM BND_TRANS
                WHERE PRT_TYPE = 'SF')
           and substr(tran_code,1,2) in ('SF','SI','RF','RI','RS');
  Begin
  	--成品
    BEGIN
  	 UPDATE BND_TRANS F SET F.APP_ID  = (SELECT B.APP_ID
        from bnd_bom_app a,bnd_bom_list b,bnd_trans c
                   where a.app_id = b.app_id
                     and b.prt_no = c.prt_no
                     and c.period_id between S_PERIOD_ID and E_PERIOD_ID
                     and substr(tran_code,1,2) in ('SF','SI','RF','RI','RS')
                     and decode(c.prt_type,'SF','FG',c.prt_type) = 'FG'
                     AND C.ID = F.ID
                     AND (A.APP_ID) = (SELECT MAX(Y.APP_ID) FROM BND_BOM_LIST X,BND_BOM_APP Y
                                          WHERE Y.APP_ID = (SELECT MAX(U.APP_ID) FROM BND_BOM_APP U,BND_BOM_LIST V
                                                             WHERE U.APP_ID = V.APP_ID
                                                              AND V.PRT_NO = X.PRT_NO
                                                               AND U.APP_DATE  <= C.TRAN_DATE)
                                           AND X.APP_ID = Y.APP_ID
                                           AND X.PRT_NO = C.PRT_NO))
        WHERE (F.APP_ID IS NULL OR ((F.APP_ID,F.PRT_NO) NOT IN (SELECT APP_ID,PRT_NO FROM BND_BOM_LIST)))
          AND EXISTS (SELECT 'X' FROM BND_TRANS
                WHERE DECODE(PRT_TYPE,'SF','SF',PRT_TYPE) = 'FG')
          AND PERIOD_ID BETWEEN S_PERIOD_ID and E_PERIOD_ID
          and substr(tran_code,1,2) in ('SF','SI','RF','RI','RS');
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
    --半成品
    FOR T1 IN C1 LOOP
      BEGIN
    	  UPDATE BND_TRANS SET APP_ID = (SELECT MAX(B.APP_ID)  from bnd_bom_d a,bnd_bom_app b
   	                                         where prt_no = T1.prt_no
   	                                          and a.app_id = b.app_id
   	                                          and trunc(T1.TRAN_DATE) between nvl(trunc(b.beg_date),trunc(T1.TRAN_DATE)) and nvl(trunc(b.end_date),trunc(T1.TRAN_DATE))
   	                                          )
   	             WHERE ID = T1.ID;
      EXCEPTION WHEN OTHERS THEN NULL;
      END;
    END LOOP;
    DBMS_STANDARD.COMMIT;
  END;
 ----------------------------------------------------------------------------------
  Procedure UP_BND_SCR_APP_ID(S_SC_dATE IN DATE,E_SC_DATE IN DATE)
  IS
    CURSOR C1 IS
       SELECT A.BSCRM_NO,A.PRT_NO,A.LINE,B.SC_DATE
         FROM BND_SCR_D A,BND_SCR_M B
           WHERE B.NO = A.BSCRM_NO
             AND (A.APP_ID IS NULL OR (APP_ID NOT IN (SELECT APP_ID FROM BND_BOM_APP)))
             AND EXISTS (SELECT 'X' FROM BND_PRTMST WHERE PRT_NO = A.PRT_NO
                         AND PRT_TYPE IN ('FG'))
             AND EXISTS (SELECT 'Y' FROM BND_SCR_M WHERE NO = A.BSCRM_NO AND STATUS = 'C'
                          AND TO_CHAR(SC_DATE,'YYYYMMDD') BETWEEN TO_CHAR(S_SC_DATE,'YYYYMMDD') AND TO_CHAR(E_SC_DATE,'YYYYMMDD'));
  Begin
    BEGIN
  	  UPDATE BND_SCR_D F SET F.APP_ID = (SELECT E.APP_ID
          from bnd_scr_m a,bnd_scr_d b,bnd_prtmst c,bnd_bom_app d,bnd_bom_list e
                 where no = bscrm_no
                   and b.prt_no = c.prt_no
                   and a.status = 'C'
                   and d.app_id = e.app_id
                   and e.prt_no = b.prt_no
                   and TO_CHAR(SC_DATE,'YYYYMMDD') BETWEEN TO_CHAR(S_SC_DATE,'YYYYMMDD') AND TO_CHAR(E_SC_DATE,'YYYYMMDD')
                   and c.prt_type in ('FG','SF')
                   AND F.BSCRM_NO = B.BSCRM_NO
                   AND F.PRT_NO = B.PRT_NO
                   AND F.LINE = B.LINE
                   AND (D.APP_ID) = (SELECT MAX(Y.APP_ID) FROM BND_BOM_LIST X,BND_BOM_APP Y
                                       WHERE Y.APP_ID = (SELECT MAX(U.APP_ID) FROM BND_BOM_APP U,BND_BOM_LIST V
                                                            WHERE U.APP_ID = V.APP_ID
                                                              AND V.PRT_NO = X.PRT_NO
                                                              AND U.APP_DATE <= A.SC_DATE)
	                                       AND X.APP_ID = Y.APP_ID
					                               AND X.PRT_NO = E.PRT_NO))
        WHERE (F.APP_ID IS NULL OR ((F.APP_ID,F.PRT_NO) NOT IN (SELECT APP_ID,PRT_NO FROM BND_BOM_LIST)))
        AND EXISTS (SELECT 'X' FROM BND_PRTMST WHERE PRT_NO = F.PRT_NO
                AND PRT_TYPE IN ('FG','FG'))
         AND EXISTS (SELECT 'Y' FROM BND_SCR_M WHERE NO = F.BSCRM_NO AND STATUS = 'C'
                AND TO_CHAR(SC_DATE,'YYYYMMDD') BETWEEN TO_CHAR(S_SC_DATE,'YYYYMMDD') AND TO_CHAR(E_SC_DATE,'YYYYMMDD'));
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
    --半成品
    FOR T1 IN C1 LOOP
      BEGIN
    	   UPDATE BND_SCR_D SET APP_ID = (SELECT MAX(B.APP_ID)  from bnd_bom_d a,bnd_bom_app b
   	                                         where prt_no = T1.prt_no
   	                                          and a.app_id = b.app_id
   	                                          and trunc(T1.SC_DATE) between nvl(trunc(b.beg_date),trunc(T1.SC_DATE)) and nvl(trunc(b.end_date),trunc(T1.SC_DATE))
   	                                          )
   	             WHERE BSCRM_NO = T1.BSCRM_NO
   	               AND LINE     = T1.LINE
   	               AND PRT_NO   = T1.PRT_NO;
      EXCEPTION WHEN OTHERS THEN NULL;
      END;
    END LOOP;
    DBMS_STANDARD.COMMIT;
  END;
  -----------------------------------------
  Procedure UP_BND_STOCK_FG_APP_ID(S_NO IN VARCHAR2)
  IS
  Begin
    BEGIN
      UPDATE BND_STOCK  F SET F.APP_ID = (SELECT C.APP_ID
                from bnd_phy a,bnd_stock b,bnd_bom_list c,bnd_bom_app d,bnd_prtmst e
               where a.no = S_NO
                 and a.no = b.phy_no
                 and b.prt_type = 'FG'
                 and c.app_id = d.app_id
                 and b.prt_no = c.prt_no
                 AND B.ID = F.ID
                 AND (D.APP_ID) = (SELECT MAX(Y.APP_ID) FROM BND_BOM_LIST X,BND_BOM_APP Y
                                       WHERE Y.APP_ID = (SELECT MAX(U.APP_ID) FROM BND_BOM_APP U,BND_BOM_LIST V
                                                            WHERE U.APP_ID = V.APP_ID
                                                              AND V.PRT_NO = X.PRT_NO
                                                              AND U.APP_DATE <= A.END_DATE)
	                                       AND X.APP_ID = Y.APP_ID
							                           AND X.PRT_NO = C.PRT_NO)
                                         and b.prt_no = e.prt_no)
          WHERE (F.APP_ID IS NULL OR ((F.APP_ID,F.PRT_NO) NOT IN (SELECT APP_ID,PRT_NO FROM BND_BOM_LIST)))
            AND F.PRT_TYPE = 'FG'
            AND F.PHY_NO IN (SELECT NO FROM BND_PHY WHERE NO = S_NO);
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
    DBMS_STANDARD.COMMIT;
  END;
  ----------------
  Procedure UP_BND_STOCK_SF_APP_ID(S_NO IN VARCHAR2,V_END_dATE IN DATE)
  IS
    cursor SF is select b.id,stk_no,b.prt_no,stk_qty,stk_type,b.prt_type,seq,e.bg_group_prt
                from bnd_phy a,bnd_stock b,bnd_prtmst e
               where a.no = S_NO
                 and a.no = b.phy_no
                 and b.prt_type = 'SF'
                 and b.prt_no = e.prt_no
               order by stk_no;
  Begin
     FOR S1 IN SF LOOP
     	  UPDATE BND_STOCK F SET F.APP_ID = (select max(a.app_id)
   	                                        from bnd_bom_d a,bnd_bom_app b
   	                                         where prt_no = s1.prt_no
   	                                          and a.app_id = b.app_id
   	                                          and trunc(V_END_DATE) between nvl(trunc(b.beg_date),trunc(V_END_DATE)) and nvl(trunc(b.end_date),trunc(V_END_DATE))
   	                                          )
     	    WHERE (F.APP_ID IS NULL OR ((F.APP_ID) NOT IN (SELECT APP_ID FROM BND_BOM_APP)))
     	      AND PRT_TYPE = 'SF'
     	      AND PHY_NO IN (SELECT NO FROM BND_PHY WHERE NO = S_NO)
     	      AND ID = S1.ID;
     END LOOP;
    DBMS_STANDARD.COMMIT;
  END;
  ----------------
END;
/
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
             WHERE VENDOR_TYPE IN (SELECT VENDOR_TYPE FROM BND_VENDOR_TYPE)
               AND (VENDOR_ID,VENDOR_SITE_ID) NOT IN (SELECT A.PRE_ID,B.VENDOR_SITE_ID
                                                        FROM BND_VENDOR A,BND_VENDOR_D B
                                                          WHERE A.VENDOR_ID = B.VENDOR_ID);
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
                                   T1.VENDOR_ID                 ,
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
CREATE OR REPLACE PACKAGE         itfc_lookup IS
  /*取得介面檔案名稱*/
  Function Get_txt_file(v_code in varchar2,v_date in date) return varchar2 ;
  Pragma Restrict_References(Get_txt_file,WNDS);
  /*取得檔案路徑*/
  Function Get_txt_path(v_code in varchar2) return varchar2;
  Pragma Restrict_References(Get_txt_path,WNDS);
  /*取得介面每多少筆便自動提交儲存製資料庫*/
  Function Get_commit_count(v_code in varchar2)return number;
  Pragma Restrict_References(Get_commit_count,WNDS);
  /*更新目前介面檔案名稱*/
  Procedure Update_txt_file(v_code in varchar2,v_file in varchar2);
  /*取得介面型態  new by Daniel at 11-23-1999*/
  Function Get_Itfc_Type(v_code in varchar2) return varchar2;
  Pragma Restrict_References(Get_Itfc_Type,WNDS);
  /*更新 ERP standard 料號主檔保稅旗標  new by Daniel at 11-23-1999*/
  Procedure Update_Part_Bnd_Flag(v_prt in varchar2);
  /*更新 ERP standard 交易檔保稅旗標  new by Daniel at 11-24-1999*/
  Procedure Update_Tran_Bnd_Flag(v_id in number);
  /*取得日期格式  new by Daniel at 11-23-1999*/
  Function Get_date_format(v_code in varchar2) return varchar2;
    /*更新報廢介面資料*/
  Procedure INSERT_MTL_INTERFACE(v_NO in varchar2);
END;
/
CREATE OR REPLACE PACKAGE BODY         itfc_lookup IS
  Function Get_txt_file(v_code in varchar2,v_date in date) return varchar2 IS
    v_year     number(4);
    v_from     number(1);
    v_mon      varchar2(10);
    v_file     varchar2(200);
  BEGIN
    v_year     := to_number(to_char(v_date,'yyyy'))-1911;
    v_mon      := to_char(v_date,'mm');
    if v_year  >=100 then
       v_from := 8;
    else
       v_from := 7;
    end if;
    begin
      select default_path||head_code||
              to_char(to_number(
                          substr(current_file,
                                 (v_from-to_number(decode(mon_flag,'Y',0,2)))*-1,
                                 (v_from-to_number(decode(mon_flag,'Y',0,2)))))+1)||
             '.'||extend_file
        into v_file
        from itfc_txt_file
       where file_code = v_code
         and substr(current_file,v_from*-1,v_from-seq)= to_char(v_year)||v_mon;
      exception when no_data_found then
         select default_path||head_code||to_char(v_year)||v_mon||lpad('1',seq,'0')||'.'||extend_file
           into v_file
           from  itfc_txt_file
          where file_code = v_code;
      end;
     return v_file;
  END Get_txt_file;
------------------------------------------
  Function Get_txt_path(v_code in varchar2) return varchar2 IS
    v_path   itfc_txt_file.default_path%type;
  BEGIN
    select default_path into v_path
      from itfc_txt_file
     where file_code = v_code;
    return v_path;
  END Get_txt_path;
--------------------------------------------------------
  Function Get_commit_count(v_code in varchar2)return number is
    v_commit_count   itfc_txt_file.commit_count%type;
  BEGIN
    select commit_count into v_commit_count
      from itfc_txt_file
     where file_code = v_code;
    return v_commit_count;
  END Get_commit_count;
-----------------------------------
  Procedure Update_txt_file(v_code in varchar2,v_file in varchar2) is
  Begin
    update itfc_txt_file set current_file = ltrim(rtrim(v_file,'.'||extend_file),substr(v_file,1,instr(v_file,'\',-1,1))),
                             maint_user = user,
                             maint_date = sysdate
     where file_code = v_code;
  End Update_txt_file;
/*取得介面型態  new by Daniel at 11-23-1999*/
  Function Get_Itfc_Type(v_code in varchar2) return varchar2 is
    v_type itfc_txt_file.type%type;
  Begin
    select type into v_type from itfc_txt_file
     where file_code = v_code;
    return v_type;
  End Get_Itfc_Type;
 /*更新 ERP standard 料號主檔保稅旗標  new by Daniel at 11-23-1999*/
  Procedure Update_Part_Bnd_Flag(v_prt in varchar2) is
  Begin
   -- update part_master@std set bnd_ctrl = 'Y' where prt_no = v_prt;
   null;
  End Update_Part_Bnd_Flag;
 /*更新 ERP standard 交易檔保稅旗標  new by Daniel at 11-24-1999*/
  Procedure Update_Tran_Bnd_Flag(v_id in number) is
  Begin
   -- update hldng_transes@std set bnd_flag = 'Y' where matt_id = v_id;
   null;
  End Update_Tran_Bnd_Flag;
  /*取得日期格式  new by Daniel at 11-23-1999*/
  Function Get_date_format(v_code in varchar2) return varchar2 is
    v_date_format   itfc_txt_file.date_format%type;
  BEGIN
    select date_format into v_date_format
      from itfc_txt_file
     where file_code = v_code;
    return v_date_format;
  END Get_date_format;
   Procedure INSERT_MTL_INTERFACE(v_NO in varchar2) is
  Begin
    INSERT INTO MTL_TRANSACTIONS_INTERFACE@ORA
  (SOURCE_CODE,
   SOURCE_LINE_ID,
   SOURCE_HEADER_ID,
   PROCESS_FLAG,
   TRANSACTION_MODE,
   LOCK_FLAG,
   VALIDATION_REQUIRED,
   ITEM_SEGMENT1,
   ORGANIZATION_ID,
   SUBINVENTORY_CODE,
   TRANSACTION_QUANTITY,
   TRANSACTION_UOM,
   TRANSACTION_DATE,
   TRANSACTION_SOURCE_ID,
   TRANSACTION_TYPE_ID,
   LAST_UPDATE_DATE,
   LAST_UPDATED_BY,
   CREATION_DATE,
   CREATED_BY,
   ATTRIBUTE13,
   TRANSACTION_INTERFACE_ID)
SELECT /*+ALL_ROWS*/ 'GIB 報廢',
      1,
      1,
      1,
      3,
      2,
      1,
      A.PRT_NO,
      4,
      A.WAR_CODE,
      -A.SC_QTY,
      B.PRT_UOM,
      C.INIT_DATE,
      DECODE(B.PRT_TYPE,'RM',383,'FG',382,'MA',386,'SF',384),
      263,
      SYSDATE,
      -1,
      SYSDATE,
      -1,
      C.NO,
      ROWNUM
   FROM BND_SCR_D A,BND_PRTMST B,BND_SCR_M C
     WHERE A.PRT_NO = B.PRT_NO
       AND A.BSCRM_NO = C.NO
    AND C.NO = V_NO;
INSERT INTO MTL_TRANSACTION_LOTS_INTERFACE@ORA
(TRANSACTION_INTERFACE_ID,
 SOURCE_CODE,
 LOT_NUMBER,
 TRANSACTION_QUANTITY,
   LAST_UPDATE_DATE,
   LAST_UPDATED_BY,
   CREATION_DATE,
   CREATED_BY)
SELECT /*+ALL_ROWS*/ ROWNUM,
      'GIB 報廢',
       1,
      -A.SC_QTY,
      SYSDATE,
      -1,
      SYSDATE,
      -1
   FROM BND_SCR_D A,BND_PRTMST B,BND_SCR_M C
     WHERE A.PRT_NO = B.PRT_NO
       AND A.BSCRM_NO = C.NO
    AND C.NO = V_NO;
  End INSERT_MTL_INTERFACE;
END;
/
CREATE OR REPLACE PACKAGE JOB_PROCEDRE IS
  PROCEDURE GIB_MESSAGE;
  PROCEDURE IMP_INV;
  PROCEDURE IMP_RCV;
  PROCEDURE IMP_SHP;
  PROCEDURE IMP_CUS;
  PROCEDURE GIB_LOG;
  PROCEDURE GIB_PRT;
END;
/
CREATE OR REPLACE PACKAGE BODY JOB_PROCEDRE IS
  Procedure  GIB_MESSAGE IS
     source_cursor integer;
     rows_processed integer;
     CURSOR C1 IS
	      SELECT MES_ID,MES_NOTE,MES_DETAIL_DATA FROM BND_MESSAGE_NOTE;
	   VV     VARCHAR2(4000);
	   V_DEL  VARCHAR2(4000);
  BEGIN
   BEGIN
  	FOR T1 IN C1 LOOP
     	VV := T1.MES_NOTE;
   	  V_DEL := 'DELETE BND_MESSAGE_DETAIL WHERE TO_CHAR(MES_D_ID) = '||TO_CHAR(T1.MES_ID);
      IF T1.MES_ID IS NOT NULL AND T1.MES_NOTE IS NOT NULL THEN
          source_cursor := dbms_sql.open_cursor;
          Dbms_sql.parse(source_cursor,T1.MES_NOTE,2);
          rows_processed := dbms_sql.execute(source_cursor);
          Dbms_sql.parse(source_cursor,V_DEL,2);
          rows_processed := dbms_sql.execute(source_cursor);
          IF T1.MES_DETAIL_DATA IS NOT NULL THEN
             Dbms_sql.parse(source_cursor,T1.MES_DETAIL_DATA,2);
             rows_processed := dbms_sql.execute(source_cursor);
          END IF;
          DBMS_STANDARD.COMMIT;
          dbms_sql.close_cursor(source_cursor);
       END IF;
  	 END LOOP;
   EXCEPTION WHEN OTHERS THEN
        if dbms_sql.is_open(source_cursor) then
          dbms_sql.close_cursor(source_cursor);
         end if;
   END;
  END GIB_MESSAGE;
-----------------------------------------------------------------
  Procedure  IMP_INV IS
     CURSOR C1 IS
	      SELECT JOB_EVENT_ID,JOB_JOB_ID,LAST_DATE,NEXT_DATE,INTERVAL,JOB_EVENT_LOG_YES,WHAT,JOB_EVENT_LOG
	        FROM BND_JOB_EVENT_VIEW
	         WHERE JOB_JOB_ID IN (SELECT JOB FROM DBA_JOBS_RUNNING)
	           AND JOB_EVENT_ID = 2;
     source_cursor integer;
     rows_processed integer;
  BEGIN
   BEGIN
     FOR T1 IN C1 LOOP
     	 IF NVL(T1.JOB_EVENT_LOG_YES,'N') = 'Y' THEN
          source_cursor := dbms_sql.open_cursor;
          Dbms_sql.parse(source_cursor,T1.JOB_EVENT_LOG,2);
          rows_processed := dbms_sql.execute(source_cursor);
     	 END IF;
     	 Itfc_Import.Imp_INV(T1.LAST_DATE,T1.NEXT_DATE);
     END LOOP;
     DBMS_STANDARD.COMMIT;
     dbms_sql.close_cursor(source_cursor);
   EXCEPTION WHEN OTHERS THEN
        if dbms_sql.is_open(source_cursor) then
          dbms_sql.close_cursor(source_cursor);
         end if;
   END;
  END IMP_INV;
-----------------------------------------------------------------
  Procedure  IMP_RCV IS
     CURSOR C1 IS
	      SELECT JOB_EVENT_ID,JOB_JOB_ID,LAST_DATE,NEXT_DATE,INTERVAL,JOB_EVENT_LOG_YES,WHAT,JOB_EVENT_LOG
	        FROM BND_JOB_EVENT_VIEW
	         WHERE JOB_JOB_ID IN (SELECT JOB FROM DBA_JOBS_RUNNING)
	           AND JOB_EVENT_ID = 3;
     source_cursor integer;
     rows_processed integer;
  BEGIN
   BEGIN
     FOR T1 IN C1 LOOP
     	 IF NVL(T1.JOB_EVENT_LOG_YES,'N') = 'Y' THEN
          source_cursor := dbms_sql.open_cursor;
          Dbms_sql.parse(source_cursor,T1.JOB_EVENT_LOG,2);
          rows_processed := dbms_sql.execute(source_cursor);
     	 END IF;
     	 Itfc_Import.Imp_RCV(T1.LAST_DATE,T1.NEXT_DATE);
     END LOOP;
     DBMS_STANDARD.COMMIT;
     dbms_sql.close_cursor(source_cursor);
   EXCEPTION WHEN OTHERS THEN
        if dbms_sql.is_open(source_cursor) then
          dbms_sql.close_cursor(source_cursor);
         end if;
   END;
  END IMP_RCV;
-----------------------------------------------------------------
  Procedure  IMP_SHP IS
     CURSOR C1 IS
	      SELECT JOB_EVENT_ID,JOB_JOB_ID,LAST_DATE,NEXT_DATE,INTERVAL,JOB_EVENT_LOG_YES,WHAT,JOB_EVENT_LOG
	        FROM BND_JOB_EVENT_VIEW
	         WHERE JOB_JOB_ID IN (SELECT JOB FROM DBA_JOBS_RUNNING)
	           AND JOB_EVENT_ID = 4;
     source_cursor integer;
     rows_processed integer;
  BEGIN
   BEGIN
     FOR T1 IN C1 LOOP
     	 IF NVL(T1.JOB_EVENT_LOG_YES,'N') = 'Y' THEN
          source_cursor := dbms_sql.open_cursor;
          Dbms_sql.parse(source_cursor,T1.JOB_EVENT_LOG,2);
          rows_processed := dbms_sql.execute(source_cursor);
     	 END IF;
     	 Itfc_Import.Imp_SHIP(T1.LAST_DATE,T1.NEXT_DATE);
     END LOOP;
     DBMS_STANDARD.COMMIT;
     dbms_sql.close_cursor(source_cursor);
   EXCEPTION WHEN OTHERS THEN
        if dbms_sql.is_open(source_cursor) then
          dbms_sql.close_cursor(source_cursor);
         end if;
   END;
  END IMP_SHP;
-----------------------------------------------------------------
  Procedure  IMP_CUS IS
     CURSOR C1 IS
	      SELECT JOB_EVENT_ID,JOB_JOB_ID,LAST_DATE,NEXT_DATE,INTERVAL,JOB_EVENT_LOG_YES,WHAT,JOB_EVENT_LOG
	        FROM BND_JOB_EVENT_VIEW
	         WHERE JOB_JOB_ID IN (SELECT JOB FROM DBA_JOBS_RUNNING)
	           AND JOB_EVENT_ID = 5;
     source_cursor integer;
     rows_processed integer;
   Cursor R_Cust is
      select cust_code,cust_name,short_name,cust_id,ship_to_id,ship_code,
             ship_to_use_id,ship_to_name
        from Gib_customer_v@ORA C
       where not exists(
             select 'a' from bnd_custs where code=to_char(ship_to_use_id))
         and ship_to_use_id is not null
         AND EXISTS (SELECT 'X' FROM BND_SHIP_TXN
                       WHERE CUST_NO = C.CUST_CODE
                         AND LINE_SHIP_TO = TO_CHAR(C.SHIP_TO_USE_ID))
      UNION
           select cust_code,cust_name,short_name,cust_id,ship_to_id,ship_code,
        ship_to_use_id,ship_to_name
        from Gib_customer_v@ORA B
       WHERE NOT EXISTS (SELECT 'X' FROM BND_CUSTS_M
                           WHERE CUST_CODE = B.CUST_CODE)
         AND EXISTS (SELECT 'X' FROM BND_SHIP_TXN
                        WHERE CUST_NO = B.CUST_CODE);
    v_flag  varchar2(1);
  BEGIN
   BEGIN
     FOR T1 IN C1 LOOP
     	 IF NVL(T1.JOB_EVENT_LOG_YES,'N') = 'Y' THEN
          source_cursor := dbms_sql.open_cursor;
          Dbms_sql.parse(source_cursor,T1.JOB_EVENT_LOG,2);
          rows_processed := dbms_sql.execute(source_cursor);
     	 END IF;
       For a in R_cust Loop
          Begin
            Begin
              select 'Y' into v_flag from bnd_custs_m where cust_code = a.cust_code;
            Exception when no_data_found then
              insert into bnd_custs_m(cust_code,name,short_name,export_type,addr,oracle_cust_id)
                   values(a.cust_code,a.cust_name,a.short_name,null,null,a.cust_id);
            End;
              insert into bnd_custs(head_custs_code,code,name,type,app_type,turnkey_flag,collective_flag)
                        values(a.cust_code,a.ship_to_use_id,a.ship_to_name,null,null,'N','N');
           Exception
             when dup_val_on_index then
               null;
          End;
       End loop;
     END LOOP;
     DBMS_STANDARD.COMMIT;
     dbms_sql.close_cursor(source_cursor);
   EXCEPTION WHEN OTHERS THEN
        if dbms_sql.is_open(source_cursor) then
          dbms_sql.close_cursor(source_cursor);
         end if;
   END;
  END IMP_CUS;
  -----------------------------------------------------------------
  Procedure  GIB_LOG IS
     CURSOR C1 IS
	      SELECT JOB_EVENT_ID,JOB_JOB_ID,LAST_DATE,NEXT_DATE,INTERVAL,JOB_EVENT_LOG_YES,WHAT,JOB_EVENT_LOG
	        FROM BND_JOB_EVENT_VIEW
	         WHERE JOB_JOB_ID IN (SELECT JOB FROM DBA_JOBS_RUNNING)
	           AND JOB_EVENT_ID = 6;
     source_cursor integer;
     rows_processed integer;
     V_MONTHS  NUMBER;
  BEGIN
   BEGIN
     FOR T1 IN C1 LOOP
     	 IF NVL(T1.JOB_EVENT_LOG_YES,'N') = 'Y' THEN
          source_cursor := dbms_sql.open_cursor;
          Dbms_sql.parse(source_cursor,T1.JOB_EVENT_LOG,2);
          rows_processed := dbms_sql.execute(source_cursor);
     	 END IF;
     	 BEGIN
     	 	SELECT -1*TO_NUMBER(VALUE) INTO V_MONTHS FROM BND_PARAMETER
     	 	   WHERE ID = 10;
     	 EXCEPTION WHEN OTHERS THEN
     	 	  V_MONTHS := -3;
     	 END;
     	 IF V_MONTHS IS NOT NULL THEN
     	   BEGIN
     	 	   DELETE BND_JOB_LOG
     	 	     WHERE CREATE_DATE <= ADD_MONTHS(T1.NEXT_DATE,V_MONTHS);
     	   EXCEPTION WHEN OTHERS THEN NULL;
     	   END;
       END IF;
     END LOOP;
     DBMS_STANDARD.COMMIT;
     dbms_sql.close_cursor(source_cursor);
   EXCEPTION WHEN OTHERS THEN
        if dbms_sql.is_open(source_cursor) then
          dbms_sql.close_cursor(source_cursor);
         end if;
   END;
  END GIB_LOG;
  -----------------------------------------------------------------
  Procedure  GIB_PRT IS
     CURSOR C1 IS
	      SELECT JOB_EVENT_ID,JOB_JOB_ID,LAST_DATE,NEXT_DATE,INTERVAL,JOB_EVENT_LOG_YES,WHAT,JOB_EVENT_LOG
	        FROM BND_JOB_EVENT_VIEW
	         WHERE JOB_JOB_ID IN (SELECT JOB FROM DBA_JOBS_RUNNING)
	           AND JOB_EVENT_ID = 7;
     source_cursor integer;
     rows_processed integer;
  BEGIN
   BEGIN
     FOR T1 IN C1 LOOP
     	 IF NVL(T1.JOB_EVENT_LOG_YES,'N') = 'Y' THEN
          source_cursor := dbms_sql.open_cursor;
          Dbms_sql.parse(source_cursor,T1.JOB_EVENT_LOG,2);
          rows_processed := dbms_sql.execute(source_cursor);
     	 END IF;
     	 BEGIN
     	 	insert into bnd_prtmst(prt_no,
                       bnd_ctrl,
                       prt_type,
                       prt_cdesc,
		                   prt_edesc,
                       prt_uom,
		                   bom_type,
                       NET_WT)
        SELECT PRT                ,
               BND_FLAG           ,
               P_TYPE             ,
               P_SPEC             ,
               DESCRIPT           ,
               UOM                ,
               DECODE(P_TYPE,'FG','P','MA','P','S'),
               NET_WT
          FROM GIB_ITEM_V@ORA
           WHERE NOT EXISTS(SELECT '1' FROM BND_PRTMST WHERE PRT_NO=PRT)
             AND NVL(BND_FLAG,'N') = 'Y';
     	 EXCEPTION WHEN OTHERS THEN NULL;
     	 END;
     END LOOP;
     DBMS_STANDARD.COMMIT;
     dbms_sql.close_cursor(source_cursor);
   EXCEPTION WHEN OTHERS THEN
        if dbms_sql.is_open(source_cursor) then
          dbms_sql.close_cursor(source_cursor);
         end if;
   END;
  END GIB_PRT;
END;
/
CREATE OR REPLACE PACKAGE         Oracle_Itfc IS
  /*標記已立黃卡或已銷黃卡       --包裝單號       --包裝項次*/
  Procedure Update_Pass_Out_Flag(a_pk_no varchar2,a_pk_line number,a_flag varchar2);
  /*標記已立成品月報            --包裝單號       --包裝項次*/
  Procedure Update_Pass_Fg_Flag(a_id number,a_flag varchar2);
  /*標記已寫入發貨中心          --包裝單號       --包裝項次*/
  Procedure Update_Pass_WH_Flag(a_id number,a_flag varchar2);
  /*標記一般進出存交易已立保稅*/
  Procedure Update_Pass_Txn_flag(a_id    number,a_flag varchar2);
  /*標記收料交易已立保稅*/
  Procedure Update_Pass_Rcv_flag(a_id    number,a_flag varchar2);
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
  Procedure Update_Pass_Fg_Flag(a_id number,a_flag varchar2) is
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
  Procedure Update_Pass_WH_Flag(a_id number,a_flag varchar2)is
  Begin
     Update WSH_DELIVERY_DETAILS@ORA set ATTRIBUTE13=a_flag
      where DELIVERY_DETAIL_ID=a_id;
  End Update_Pass_WH_Flag;
---------------------------------------
  /*標記一般進出存交易已立保稅*/
  Procedure Update_Pass_Txn_flag(a_id    number,a_flag varchar2) is
  Begin
     Update Mtl_Material_Transactions@ORA set Attribute2 = a_flag where Transaction_Id=a_id;
  End Update_Pass_Txn_flag;
-------------------------------------
  /*標記收料交易已立保稅*/
  /*ATTRIBUTE2 改成 T.ATTRIBUTE14 (T.ATTRIBUTE2不能使用)*/
  Procedure Update_Pass_Rcv_flag(a_id    number,a_flag varchar2) is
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
CREATE OR REPLACE PACKAGE         PROC IS
  FUNCTION eng_to_chi (ENG_DATE IN DATE)
           RETURN VARCHAR2;
  Pragma Restrict_References(eng_to_chi,WNDS,WNPS);
  FUNCTION chi_to_eng (CHI_DATE IN VARCHAR2)
           RETURN DATE;
    Pragma Restrict_References(chi_to_eng,WNDS);
  FUNCTION chi_to_chi (IN_DATE IN VARCHAR2)
           RETURN VARCHAR2;
    Pragma Restrict_References(chi_to_chi,WNDS);
--return text of the string before the position and send back the string after the position
  function get_before_pos(a_string in out varchar2,a_symbol varchar2) return varchar2;
--return text of the string before the symbol and send back the string after the symbol
  function get_before_pos(a_string in out varchar2,a_pos number) return varchar2;
  function get_before_pos(a_string varchar2, a_symbol varchar2, a_pos number) return varchar2;
  FUNCTION get_date(a_string in varchar2,a_datatype in varchar2,a_format in varchar2) RETURN date;
    Pragma Restrict_References(get_date,WNDS);
  FUNCTION get_date(a_date in date,a_datatype in varchar2,a_format in varchar2) RETURN varchar2;
    Pragma Restrict_References(get_date,WNDS,WNPS);
--文字轉換成日期
  Procedure char_to_date(a_sysid in number,a_string in out varchar2,a_date in out date);
  Pragma Restrict_References(char_to_date,WNDS);
--日期轉換成文字
  Procedure date_to_char(a_sysid in number,a_string in out varchar2,a_date in date);
  Pragma Restrict_References(date_to_char,WNDS);
END PROC;
/
CREATE OR REPLACE PACKAGE BODY         PROC IS
-------------------------------- Eng_To_Chi  ----------------------------------------
function eng_to_chi  (eng_date IN DATE) return varchar2 is
      v_year   CHAR(3);
begin
      v_year := TO_CHAR(TO_NUMBER(TO_CHAR(eng_date,'YYYY'))-1911);
      return rtrim(v_year)||'/'||TO_CHAR(eng_date,'MM/DD');
      exception when others then
         return null;
end eng_to_chi;
-------------------------------- Chi_To_Eng  -------------------------------------
function chi_to_eng  (chi_date IN VARCHAR2) return date is
begin
  return to_date(to_char(to_number(translate(chi_date,'0123456789/-','0123456789'))+ 19110000), 'YYYYMMDD');
  exception when others then
  return null;
end chi_to_eng;
-------------------------------- Chi_To_Chi  --------------------------------------
function chi_to_chi (in_date in varchar2) return varchar2 is
  v_date date;
begin
  begin
    v_date := to_date(to_char(to_number(translate(in_date,'0123456789/-','0123456789'))+ 19110000), 'YYYYMMDD');
    exception when others then
    return null;
  end;
  return eng_to_chi(v_date);
end;
--get the text before the position
function get_before_pos(a_string in out varchar2,a_pos number) return varchar2 is
 v_length number(4);
 v_pos number(4);
 v_before varchar2(400);
begin
 v_length := length(a_string);
 --v_pos 	:= instr(a_string,a_symbol);
 v_pos := a_pos;
 if v_pos = 0 then
    v_pos := v_length;
 end if;
 v_before := substr(a_string,1,v_pos - 1);
 a_string := substr(a_string,v_pos + 1,v_length - v_pos);
 return v_before;
end; -- get text before position
--get the text before the break symbol
function get_before_pos(a_string in out varchar2,a_symbol varchar2) return varchar2 is
 v_length number(4);
 v_pos number(4);
 v_before varchar2(400);
begin
 v_length := length(a_string);
 v_pos 	:= instr(a_string,a_symbol);
 if v_pos = 0 then
    v_before := substr(a_string,1,v_length);
 else
   v_before := substr(a_string,1,v_pos - 1);
   a_string := substr(a_string,v_pos + 1,v_length - v_pos);
 end if;
 return v_before;
end; -- get text before break symbol
function get_before_pos(a_string varchar2, a_symbol varchar2, a_pos number) return varchar2 is
  v_before varchar2(100);
  v_count  number := 0;
  v_string varchar2(200);
begin
 v_string := a_string;
  loop
    v_count := v_count + 1;
    v_before := get_before_pos(v_string, a_symbol);
    v_string := v_string;
    exit when v_count = a_pos;
  end loop;
  return v_before;
end ;
FUNCTION get_date(a_string in varchar2,a_datatype in varchar2,a_format in varchar2) RETURN date IS
BEGIN
  if a_datatype='C' then
     return chi_to_eng(a_string);
  elsif a_datatype='E' then
     return to_date(translate(a_string,'0123456789/-','0123456789'),
		    translate(a_format,'0123456789/-','0123456789'));
  end if;
END;
FUNCTION get_date(a_date in date,a_datatype in varchar2,a_format in varchar2) RETURN varchar2 IS
  v_date	varchar2(10);
BEGIN
  if a_datatype='C' then
     v_date:=eng_to_chi(a_date);
     if instr(a_format,'/')=0 and instr(a_format,'-')=0 then
        v_date:=translate(v_date,'0123456789/-','0123456789');
     end if;
     v_date:= lpad(v_date,length(a_format),'0');
  elsif a_datatype='E' then
     v_date := to_char(a_date,a_format);
  end if;
  if v_date is null then
     --raise_application_error('-20101','');
     RETURN NULL;
  else
     return v_date;
  end if;
END;
--文字轉換成日期
  Procedure char_to_date(a_sysid in number,a_string in out varchar2,a_date in out date) is
    v_datetype		date_param.keyin_datetype%type;
    v_key_format	date_param.keyin_format%type;
    v_dis_format	date_param.display_format%type;
  Begin
    --取得日期檔參數資料
    begin
      select keyin_datetype,keyin_format,display_format
	into v_datetype,v_key_format,v_dis_format
        from date_param
       where sysid = a_sysid;
      exception
        when no_data_found then
        raise_application_error('-20003','');
    end;
    if v_datetype = 'E' then
        a_date := to_date(translate(a_string,'0123456789/-','0123456789'),
			  translate(v_key_format,'0123456789/-','0123456789'));
        if a_date is null then
           a_date := to_date(translate(a_string,'0123456789/-','0123456789'),
			     translate(v_dis_format,'0123456789/-','0123456789'));
           if a_date is null then
              raise_application_error('-20101','');
           end if;
        end if;
        a_string:= to_char(a_date,v_dis_format);
    elsif v_datetype = 'C' then
       a_date := chi_to_eng(a_string);
       if instr(v_dis_format,'/')=0 and instr(v_dis_format,'-')=0 then
          a_string := chi_to_chi(a_string);
       end if;
    end if;
  End char_to_date;
--日期轉換成文字
  Procedure date_to_char(a_sysid in number,a_string in out varchar2,a_date in date) is
    v_datetype		date_param.keyin_datetype%type;
    v_dis_format	date_param.display_format%type;
  Begin
    --取得日期檔參數資料
    begin
      select keyin_datetype,display_format
	into v_datetype,v_dis_format
        from date_param
       where sysid = a_sysid;
      exception
        when no_data_found then
        raise_application_error('-20003','');
    end;
    if v_datetype = 'E' then
       a_string:=to_char(a_date,v_dis_format);
    elsif v_datetype = 'C' then
       a_string := eng_to_chi(a_date);
    end if;
  End date_to_char;
END proc;
/
CREATE OR REPLACE Package         SC_Lookup IS
   --回傳使用使用者姓名
   Function Get_UserName(a_user in varchar2)--使用者帳號
      return varchar2;
   --回傳角色
   Function Get_RoleName(a_role in varchar2)--使用者帳號
      return varchar2;
  --回傳使用只是否有輸入的角色,回傳 Y or N
   Function Check_Role(a_user in varchar2,--使用者帳號
                       a_role in varchar2)--要檢查的角色
        return varchar2;
  --回傳使用只是否有執行檔案的權限,回傳 Y or N
   Function Check_Exe_Func_Priv(a_user in varchar2,--使用者帳號
                       a_function in varchar2,--檢查權限程式
                       a_role     in varchar2)--角色
        return varchar2;
  --回傳目前使用有效執行檔案,回傳檔案名稱
   Function File(a_file in varchar2) return varchar2;
  --回傳目前使用者部門代碼
   Function Get_Dept(a_user in varchar2) return varchar2;
END;
/
CREATE OR REPLACE Package Body         SC_LookUp IS
--=====================================================================
   --回傳使用使用者姓名
   Function Get_UserName(a_user in varchar2) return varchar2 is
     v_name  Sc_Users.UserName%Type;
   Begin
     Select UserName into v_name from Sc_Users
      where upper(Userid) = upper(a_user);
     return v_name;
   Exception when No_Data_Found then return null;
   End Get_UserName;
--=====================================================================
   --回傳角色
   Function Get_RoleName(a_role in varchar2)--使用者帳號
      return varchar2 is
	  v_desc    Sc_Group_M.DESCRIPTION%Type;
   Begin
     Select Description into v_desc from Sc_Group_M
      where upper(group_code) = upper(a_role)
	    and Group_Type=1;
     return v_desc;
   Exception when No_Data_Found then return null;
   End Get_RoleName;
--=====================================================================
  --回傳使用只是否有輸入的角色,回傳 Y or N
   Function Check_Role(a_user in varchar2,a_role  in varchar2) return varchar2 is
     Cursor R_Role is
       select  Group_code,level from Sc_Group_M
        where level >1
      connect by prior Group_id=Group_Fun_Parent
        start with upper(Group_Code)=upper(a_user);
     v_check    varchar2(1):='N';
   Begin
     for a in R_Role loop
         if upper(a.group_code) =upper(a_role) then
            v_check := 'Y' ;
            Exit;
         end if;
     end loop;
     return v_check;
   End Check_Role;
--=====================================================================
  --回傳使用只是否有執行檔案的權限,回傳 Y or N
   Function Check_Exe_Func_Priv(a_user in varchar2,a_function in varchar2,a_role in varchar2)
        return varchar2 is
     v_check varchar2(1):='N';
   Begin
     select 'Y' into v_check
       from Sc_User_Funs
      where Userid=a_user;
   End Check_Exe_Func_Priv;
--=====================================================================
  --回傳目前使用有效執行檔案,回傳檔案名稱
   Function File(a_file in varchar2) return varchar2 is
	 v_funid  number;
	 v_fun_name varchar2(255);
	 v_fun_type varchar2(10);
	 v_menu_type varchar2(10);
	 v_sys    varchar2(20);
  Begin
   select funid,segment1||segment2||ver_type||b.fun_name,fun_type,meun_type,substr(b.fun_name,1,instr(b.fun_name,'_')-1)
	    into v_funid,v_fun_name,v_fun_type,v_menu_type,v_sys
	    from sc_funs a,sc_funs_version b
	   where a.fun_name=upper(a_file)
	     and a.fun_name=b.fun_name
	     and nvl(active_flag,'N')='Y'
		 and a.MEUN_TYPE='E';
		 RETURN v_fun_name;
	exception when no_data_found then
	  select fun_name,fun_type,meun_type ,substr(fun_name,1,instr(fun_name,'_')-1)
	    into v_fun_name,v_fun_type,v_menu_type,v_sys
	    from sc_funs
	   where funid=v_funid;
	   RETURN v_fun_name;
   End;
  --回傳目前使用者部門代碼
   Function Get_Dept(a_user in varchar2) return varchar2 is
     v_dept Sc_Users.dept_code%type;
   Begin
     select dept_Code into v_dept
	   from Sc_Users
	  where Dept_code=a_user;
	  return v_dept;
   Exception When No_Data_Found then
      return null;
   End;
END;
/
CREATE OR REPLACE PACKAGE SC_PWD IS
  Function GET_PWD(a_PWD   in VARCHAR2) return VARCHAR2;
  --  Pragma Restrict_References(GET_PWD,WNDS,WNPS);
  Function INS_PWD(A_PWD   IN VARCHAR2) return VARCHAR2;
   -- Pragma Restrict_References(INS_PWD,WNDS,WNPS);
  Procedure CHANGE_PWD (V_PWD IN VARCHAR2,V_USER IN VARCHAR2);
END;
/
CREATE OR REPLACE PACKAGE BODY SC_PWD IS
 FUNCTION GET_PWD(A_PWD IN VARCHAR2) RETURN VARCHAR2 IS
     key_string         VARCHAR2(8)  := 'oneillon';
  --key_string          VARCHAR2(8)  := SUBSTR(INPUT_STRING,1,8);
   encrypted_string            VARCHAR2(2048);
   decrypted_string            VARCHAR2(2048);
BEGIN
        dbms_obfuscation_toolkit.DESDecrypt(
               input_string => A_PWD,
               key_string => key_string,
               decrypted_string => decrypted_string );
   RETURN decrypted_string;
END GET_PWD;
--------------------------------------------------------------
 FUNCTION INS_PWD(A_PWD IN VARCHAR2) RETURN VARCHAR2 IS
     key_string          VARCHAR2(8)  := 'oneillon';
  --key_string          VARCHAR2(8)  := SUBSTR(INPUT_STRING,1,8);
   encrypted_string            VARCHAR2(2048);
   decrypted_string            VARCHAR2(2048);
BEGIN
         dbms_obfuscation_toolkit.DESEncrypt(
               input_string => RPAD(A_PWD,16,' '),
               key_string => key_string,
               encrypted_string => decrypted_string );
  RETURN decrypted_string;
END INS_PWD;
---------------
Procedure  CHANGE_PWD (V_PWD IN VARCHAR2,V_USER IN VARCHAR2) IS
  VV  VARCHAR2(255);
BEGIN
	 BEGIN
	   VV := SC_PWD.INS_PWD(V_PWD);
	 EXCEPTION WHEN OTHERS THEN
	 	 VV := V_PWD;
	 END;
	  UPDATE SC_USERS SET PASSWORD = VV
    WHERE USERID = V_USER;
	 DBMS_STANDARD.COMMIT;
END;
END;
/
CREATE OR REPLACE Package         Show_Msg As
  Procedure Msg(A_Id In Number);
  Procedure Msg(A_Id In Number,A_Pa In Varchar2);
  Procedure Msg(A_Id In Number,A_Pa In Varchar2,A_Pb In Varchar2);
  Procedure Msg(A_Id In Number,A_Pa In Varchar2,A_Pb In Varchar2,A_Pc In Varchar2);
  Procedure Msg(A_Id In Number,A_Pa In Varchar2,A_Pb In Varchar2,A_Pc In Varchar2,A_Pd In Varchar2);
  Procedure Msg(A_Id In Number,A_Pa In Varchar2,A_Pb In Varchar2,A_Pc In Varchar2,A_Pd In Varchar2,A_Pe In Varchar2);
  Function Ins_Msg_Log(A_Log_Text In Varchar2) Return Number;
End Show_Msg;
/
CREATE OR REPLACE Package Body         Show_Msg As
  Procedure Msg(A_Id In Number) Is
    V_Msg_Text    Msg_Data.Msg_Text%Type;
    V_Msg_Type    Msg_Data.Msg_Type%Type;
    V_Msg_Log     Msg_Data.Msg_Log%Type;
  Begin
    Begin
      Select Msg_Text,Msg_Type,Msg_Log
        Into V_Msg_Text,V_Msg_Type,V_Msg_Log
        From Msg_Data
       Where Msg_Id=A_Id;
      Exception When No_Data_Found Then
        Msg(1,A_Id);
    End;
    Raise_Application_Error(-20001,'^'||To_Char(A_Id)||'^'||V_Msg_Text||'^'||V_Msg_Type||'^'||V_Msg_Log);
  End Msg;
  Procedure Msg(A_Id In Number,A_Pa In Varchar2) Is
    V_Msg_Text    Msg_Data.Msg_Text%Type;
    V_Msg_Type    Msg_Data.Msg_Type%Type;
    V_Msg_Log     Msg_Data.Msg_Log%Type;
  Begin
    Begin
      Select Msg_Text,Msg_Type,Msg_Log
        Into V_Msg_Text,V_Msg_Type,V_Msg_Log
        From Msg_Data
       Where Msg_Id=A_Id;
      Exception When No_Data_Found Then
        Msg(1,A_Id);
    End;
    If A_Pa Is Not Null Then
      V_Msg_Text:=Substrb(V_Msg_Text,1,Instrb(V_Msg_Text,'%A',1,1)-1)||A_Pa||Substrb(V_Msg_Text,Instrb(V_Msg_Text,'%A',1,1)+2,Lengthb(V_Msg_Text)-Instrb(V_Msg_Text,'%A',1,1)-1);
    End If;
    Raise_Application_Error(-20001,'^'||To_Char(A_Id)||'^'||V_Msg_Text||'^'||V_Msg_Type||'^'||V_Msg_Log);
  End Msg;
  Procedure Msg(A_Id In Number,A_Pa In Varchar2,A_Pb In Varchar2) Is
    V_Msg_Text    Msg_Data.Msg_Text%Type;
    V_Msg_Type    Msg_Data.Msg_Type%Type;
    V_Msg_Log     Msg_Data.Msg_Log%Type;
  Begin
    Begin
      Select Msg_Text,Msg_Type,Msg_Log
        Into V_Msg_Text,V_Msg_Type,V_Msg_Log
        From Msg_Data
       Where Msg_Id=A_Id;
      Exception When No_Data_Found Then
        Msg(1,A_Id);
    End;
    If A_Pa Is Not Null Then
      V_Msg_Text:=Substrb(V_Msg_Text,1,Instrb(V_Msg_Text,'%A',1,1)-1)||A_Pa||Substrb(V_Msg_Text,Instrb(V_Msg_Text,'%A',1,1)+2,Lengthb(V_Msg_Text)-Instrb(V_Msg_Text,'%A',1,1)-1);
    End If;
    If A_Pb Is Not Null Then
      V_Msg_Text:=Substrb(V_Msg_Text,1,Instrb(V_Msg_Text,'%B',1,1)-1)||A_Pb||Substrb(V_Msg_Text,Instrb(V_Msg_Text,'%B',1,1)+2,Lengthb(V_Msg_Text)-Instrb(V_Msg_Text,'%B',1,1)-1);
    End If;
    Raise_Application_Error(-20001,'^'||To_Char(A_Id)||'^'||V_Msg_Text||'^'||V_Msg_Type||'^'||V_Msg_Log);
  End Msg;
  Procedure Msg(A_Id In Number,A_Pa In Varchar2,A_Pb In Varchar2,A_Pc In Varchar2) Is
    V_Msg_Text    Msg_Data.Msg_Text%Type;
    V_Msg_Type    Msg_Data.Msg_Type%Type;
    V_Msg_Log     Msg_Data.Msg_Log%Type;
  Begin
    Begin
      Select Msg_Text,Msg_Type,Msg_Log
        Into V_Msg_Text,V_Msg_Type,V_Msg_Log
        From Msg_Data
       Where Msg_Id=A_Id;
      Exception When No_Data_Found Then
        Msg(1,A_Id);
    End;
    If A_Pa Is Not Null Then
      V_Msg_Text:=Substrb(V_Msg_Text,1,Instrb(V_Msg_Text,'%A',1,1)-1)||A_Pa||Substrb(V_Msg_Text,Instrb(V_Msg_Text,'%A',1,1)+2,Lengthb(V_Msg_Text)-Instrb(V_Msg_Text,'%A',1,1)-1);
    End If;
    If A_Pb Is Not Null Then
      V_Msg_Text:=Substrb(V_Msg_Text,1,Instrb(V_Msg_Text,'%B',1,1)-1)||A_Pb||Substrb(V_Msg_Text,Instrb(V_Msg_Text,'%B',1,1)+2,Lengthb(V_Msg_Text)-Instrb(V_Msg_Text,'%B',1,1)-1);
    End If;
    If A_Pc Is Not Null Then
      V_Msg_Text:=Substrb(V_Msg_Text,1,Instrb(V_Msg_Text,'%C',1,1)-1)||A_Pb||Substrb(V_Msg_Text,Instrb(V_Msg_Text,'%C',1,1)+2,Lengthb(V_Msg_Text)-Instrb(V_Msg_Text,'%C',1,1)-1);
    End If;
    Raise_Application_Error(-20001,'^'||To_Char(A_Id)||'^'||V_Msg_Text||'^'||V_Msg_Type||'^'||V_Msg_Log);
  End Msg;
  Procedure Msg(A_Id In Number,A_Pa In Varchar2,A_Pb In Varchar2,A_Pc In Varchar2,A_Pd In Varchar2) Is
    V_Msg_Text    Msg_Data.Msg_Text%Type;
    V_Msg_Type    Msg_Data.Msg_Type%Type;
    V_Msg_Log     Msg_Data.Msg_Log%Type;
  Begin
    Begin
      Select Msg_Text,Msg_Type,Msg_Log
        Into V_Msg_Text,V_Msg_Type,V_Msg_Log
        From Msg_Data
       Where Msg_Id=A_Id;
      Exception When No_Data_Found Then
        Msg(1,A_Id);
    End;
    If A_Pa Is Not Null Then
      V_Msg_Text:=Substrb(V_Msg_Text,1,Instrb(V_Msg_Text,'%A',1,1)-1)||A_Pa||Substrb(V_Msg_Text,Instrb(V_Msg_Text,'%A',1,1)+2,Lengthb(V_Msg_Text)-Instrb(V_Msg_Text,'%A',1,1)-1);
    End If;
    If A_Pb Is Not Null Then
      V_Msg_Text:=Substrb(V_Msg_Text,1,Instrb(V_Msg_Text,'%B',1,1)-1)||A_Pb||Substrb(V_Msg_Text,Instrb(V_Msg_Text,'%B',1,1)+2,Lengthb(V_Msg_Text)-Instrb(V_Msg_Text,'%B',1,1)-1);
    End If;
    If A_Pc Is Not Null Then
      V_Msg_Text:=Substrb(V_Msg_Text,1,Instrb(V_Msg_Text,'%C',1,1)-1)||A_Pc||Substrb(V_Msg_Text,Instrb(V_Msg_Text,'%C',1,1)+2,Lengthb(V_Msg_Text)-Instrb(V_Msg_Text,'%C',1,1)-1);
    End If;
    If A_Pd Is Not Null Then
      V_Msg_Text:=Substrb(V_Msg_Text,1,Instrb(V_Msg_Text,'%D',1,1)-1)||A_Pd||Substrb(V_Msg_Text,Instrb(V_Msg_Text,'%D',1,1)+2,Lengthb(V_Msg_Text)-Instrb(V_Msg_Text,'%D',1,1)-1);
    End If;
    Raise_Application_Error(-20001,'^'||To_Char(A_Id)||'^'||V_Msg_Text||'^'||V_Msg_Type||'^'||V_Msg_Log);
  End Msg;
  Procedure Msg(A_Id In Number,A_Pa In Varchar2,A_Pb In Varchar2,A_Pc In Varchar2,A_Pd In Varchar2,A_Pe In Varchar2) Is
    V_Msg_Text    Msg_Data.Msg_Text%Type;
    V_Msg_Type    Msg_Data.Msg_Type%Type;
    V_Msg_Log     Msg_Data.Msg_Log%Type;
  Begin
    Begin
      Select Msg_Text,Msg_Type,Msg_Log
        Into V_Msg_Text,V_Msg_Type,V_Msg_Log
        From Msg_Data
       Where Msg_Id=A_Id;
      Exception When No_Data_Found Then
        Msg(1,A_Id);
    End;
    If A_Pa Is Not Null Then
      V_Msg_Text:=Substrb(V_Msg_Text,1,Instrb(V_Msg_Text,'%A',1,1)-1)||A_Pa||Substrb(V_Msg_Text,Instrb(V_Msg_Text,'%A',1,1)+2,Lengthb(V_Msg_Text)-Instrb(V_Msg_Text,'%A',1,1)-1);
    End If;
    If A_Pb Is Not Null Then
      V_Msg_Text:=Substrb(V_Msg_Text,1,Instrb(V_Msg_Text,'%B',1,1)-1)||A_Pb||Substrb(V_Msg_Text,Instrb(V_Msg_Text,'%B',1,1)+2,Lengthb(V_Msg_Text)-Instrb(V_Msg_Text,'%B',1,1)-1);
    End If;
    If A_Pc Is Not Null Then
      V_Msg_Text:=Substrb(V_Msg_Text,1,Instrb(V_Msg_Text,'%C',1,1)-1)||A_Pc||Substrb(V_Msg_Text,Instrb(V_Msg_Text,'%C',1,1)+2,Lengthb(V_Msg_Text)-Instrb(V_Msg_Text,'%C',1,1)-1);
    End If;
    If A_Pd Is Not Null Then
      V_Msg_Text:=Substrb(V_Msg_Text,1,Instrb(V_Msg_Text,'%D',1,1)-1)||A_Pd||Substrb(V_Msg_Text,Instrb(V_Msg_Text,'%D',1,1)+2,Lengthb(V_Msg_Text)-Instrb(V_Msg_Text,'%D',1,1)-1);
    End If;
    If A_Pe Is Not Null Then
      V_Msg_Text:=Substrb(V_Msg_Text,1,Instrb(V_Msg_Text,'%E',1,1)-1)||A_Pe||Substrb(V_Msg_Text,Instrb(V_Msg_Text,'%E',1,1)+2,Lengthb(V_Msg_Text)-Instrb(V_Msg_Text,'%E',1,1)-1);
    End If;
    Raise_Application_Error(-20001,'^'||To_Char(A_Id)||'^'||V_Msg_Text||'^'||V_Msg_Type||'^'||V_Msg_Log);
  End Msg;
  Function  Ins_Msg_Log(A_Log_Text In Varchar2) Return Number Is
    V_Log_Id     Msg_Log.Log_Id%Type;
  Begin
    Select Msg_Log_Seq.Nextval Into V_Log_Id From Dual;
    Insert Into Msg_Log Values(V_Log_Id,A_Log_Text);
    Dbms_Standard.Commit;
    Return V_Log_Id;
  End Ins_Msg_Log;
End Show_Msg;
/
CREATE OR REPLACE PACKAGE         USER_DDL IS
    PROCEDURE COMMIT;
    PROCEDURE ROLLBACK;
END;
/
CREATE OR REPLACE Package Body         USER_DDL IS
  PROCEDURE COMMIT IS
  BEGIN
   DBMS_STANDARD.COMMIT;
  END COMMIT;
    PROCEDURE ROLLBACK IS
  BEGIN
   DBMS_STANDARD.ROLLBACK_NR;
  END ROLLBACK;
END;
/

