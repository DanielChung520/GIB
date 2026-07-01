CREATE OR REPLACE PACKAGE Itfc_Import is
  Procedure Imp_Inv(a_beg  date ,a_end date,a_type varchar2) ;
  Procedure Imp_Rcv(a_beg  date ,a_end date,a_type varchar2) ;
  Procedure Imp_Ship(a_beg  date ,a_end date,a_type varchar2) ;
  Procedure Rev_Inv(a_beg  date ,a_end date,a_type varchar2) ;
  Procedure Rev_Rcv(a_beg  date ,a_end date,a_type varchar2) ;
  Procedure Rev_Ship(a_beg  date ,a_end date,a_type varchar2) ;
  Procedure Imp_Distribution(a_beg  date ,a_end date) ;
  Procedure Rev_Distribution(a_beg  date ,a_end date) ;
  Procedure RMA_Distribution(a_beg  date ,a_end date) ;
  Procedure imp_wo; --©e¥~¤¶­±
  commit_cnt number:= Itfc_LookUp.GET_COMMIT_COUNT('TXN');
  v_org_id   number:= Bnd_lookUp.PARA(1,0);
END;
/

