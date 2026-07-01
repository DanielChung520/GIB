CREATE OR REPLACE PACKAGE BODY bnd_proc IS
    FUNCTION eng_to_chi  (eng_date IN DATE)
      RETURN    number
  IS
      chi_date number(20);
      v_year   number(10);
  BEGIN
      v_year := TO_NUMBER(TO_CHAR(eng_date,'YYYY'))-1911;
      if v_year < 0 then
  	 v_year := v_year + 1911;
      end if;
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
      out_date    CHAR(11);
  BEGIN
      IF Length(IN_DATE) = 7 THEN
       out_date := substr(in_date,1,3)||'/'||substr(in_date,4,2)||'/'||substr(in_date,6,2);
      ELSE
       out_date := substr(in_date,1,2)||'/'||substr(in_date,3,2)||'/'||substr(in_date,5,2);
      END IF;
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

