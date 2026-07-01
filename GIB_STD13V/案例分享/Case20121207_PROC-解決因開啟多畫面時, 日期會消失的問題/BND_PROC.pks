CREATE OR REPLACE package BND_PROC is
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

