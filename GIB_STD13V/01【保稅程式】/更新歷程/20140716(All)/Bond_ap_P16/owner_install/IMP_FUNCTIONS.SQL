CREATE OR REPLACE Function get_decimal_site(a_code in varchar,v_cur in varchar2) return varchar2 is
    v_site      bnd_decimal.site%type;
	v_1       varchar2(10);
	v_2       varchar2(10);
	v_mask    varchar2(20);
	v_comma   varchar2(1);
  BEGIN
   if a_code ='1' then
	     select comma_flag into v_comma from bnd_decimal
	       where code=a_code;
       begin
          select site into v_site from currency 
	        where code =v_cur;
	        begin 
	             select substr('0000000000',1,v_site) into v_1
                   from dual;
			exception  when others then 
			  v_1 :=null;
	        end;
	    exception when no_data_found then 
	      v_site :='1';
        end;
   else
    select site,comma_flag into v_site,v_comma from bnd_decimal
     where code = a_code;
	   begin 
	     select substr('0000000000',1,v_site) into v_1
          from dual;
	   end;
   end if;
    if  length(v_1)<>0 then 
	 v_2 :='.'||v_1;
	else 
       v_2 :=v_1;
	end if;
    if v_comma ='Y' then 
	 v_mask :='NNN,NNN,NNN,NN0'||v_2;
	else
     v_mask := 'NNNNNNNNN0'||v_2;
	end if;
     return v_mask;
   exception when no_data_found then
     v_mask:='';
    return v_mask;
END;
/
CREATE OR REPLACE Function         Get_Slip_No
             (v_type    in char,--單據別
              slip_date in date,--單據日期
         v_true     in char default 'Y')--是否要將單據別加入編碼中
              return char is
   v_slip_no  slip_ctl.slip_no%type;   --單號
   y_flag   slip_rule.year_flag%type;  --年旗標
   m_flag   slip_rule.mon_flag%type;   --月旗標
   d_flag   slip_rule.day_flag%type;   --日旗標
   v_init   slip_rule.init_no%type;    --初始號
   v_step   slip_rule.step%type;       --間格
   v_seq    slip_rule.seq%type;        --流水碼數
   v_id     slip_rule.id%type;         --編碼規則ID
   v_max    number(10);                --目前號碼
   v_date   varchar2(6);               --日期碼
   v_mask   slip_rule.mask_flag%type;  --遮罩旗標
   v_mask_f slip_rule.mask_format%type;--遮罩格式
   v_type1 varchar2(2);          --單據別
   v_check  slip_rule.check_code%type; --區別碼
  --Pragma Restrict_References(gloowner.Get_Slip_No,WNDS);
Begin
  begin
     --查詢編碼規則ID及相關資訊
    select year_flag,mon_flag,day_flag,init_no,step,seq,id,check_code,mask_format,mask_flag
      into y_flag,m_flag,d_flag,v_init,v_step,v_seq,v_id,v_check,v_mask_f,v_mask
      from slip_rule
     where slip_type = v_type;
-------update by dnaiel 11-01-1999
     if v_mask = 'N' then
        v_mask_f := '';
     end if;
    -- 組日期碼
   if y_flag = 'Y' then
         v_date :=to_char(to_number(to_char(slip_date,'yyyy'))-1911);
      if  m_flag = 'Y' then
           v_date :=to_char(to_number(to_char(slip_date,'yyyy'))-1911)||to_char(slip_date,'mm');
         if d_flag = 'Y' then
             v_date :=to_char(to_number(to_char(slip_date,'yyyy'))-1911)||to_char(slip_date,'mmdd');
         end if;
      end if;
   end if;
  exception when no_data_found then
     Raise_Application_Error(-23000,'找不到單據型態！！');
  end;
   --查詢目前單號
   begin
     select max_no into v_max from slip_ctl
      where sr_id = v_id
        and date_code = v_date;
      v_max := nvl(v_max,0) + v_step;
   exception when no_data_found then
      v_max := v_init;
   end ;
   --判斷單據別是否要加入編號中，Emily 03-15-1999
      select decode(v_true,'Y',v_type,'') into v_type1 from dual;
   --更新最新單號
      v_slip_no := v_check||v_mask_f||v_date||v_mask_f||lpad(to_char(v_max),v_seq,'0');
      update slip_ctl set max_no = v_max,slip_no = v_slip_no
       where sr_id = v_id
         and date_code = v_date;
   --若無就資料則新增
      if sql%notfound then
         insert into
           slip_ctl(sr_id,date_code,max_no,slip_no)
             values(v_id,v_date,v_max,v_slip_no);
      end if;
      return v_slip_no;
End Get_Slip_No;
/
CREATE OR REPLACE Function         get_ten_day(a_date in date) return number is
   v_number   number;
Begin
     v_number := to_number(substr(to_char(a_date,'dd'),1,1)+1);
	 if v_number>3 then v_number := 3; end if;
	 return v_number ;
end;
/

