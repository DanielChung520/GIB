CREATE OR REPLACE procedure sum_dom_qty(v_id in number) is
  v_si_qty number;
  v_mr_qty number;
 begin
   BEGIN
     select sum(nvl(tran_qty,0))
       into v_si_qty
      from bnd_trans a,bnd_prtmst c,bnd_parameter d
      where a.prt_no=c.prt_no
        and substr(tran_code,1,2) ='SI'
        and a.status = 'O'
        and d.id=17
		and c.prt_type in ('SF','FG')
        and a.period_id=v_id;
   EXCEPTION WHEN OTHERS THEN NULL;
   END;
   BEGIN
   select sum(nvl(tran_qty,0))
      into  v_mr_qty
      from bnd_trans a,bnd_prtmst c,bnd_parameter d
      where  a.prt_no=c.prt_no
        and substr(tran_code,1,2) in ('MR','FI')
        and a.status = 'O'
		and a.prt_type IN('SF','FG')
        and d.id=17
		and c.bnd_ctrl='Y'
		and a.period_id=v_id;
   EXCEPTION WHEN OTHERS THEN NULL;
   END;
   BEGIN
		 insert into dom_temp(id,si_total_qty,mr_total_qty)
		             values(v_id,NVL(v_si_qty,0),NVL(v_mr_qty,0));
		  commit;
   EXCEPTION WHEN OTHERS THEN NULL;
   END;
 end;
/

