
-->祘Α癬﹍砞﹚戈郎 (ONEILL)
CREATE TABLE BND_QUERY_PARAMETER(
FUN_NAME        VARCHAR2(50),
USERID          VARCHAR2(50),
COLUMN_NAME     VARCHAR2(255),
COLUMN_VALUE    VARCHAR2(255),
COLUMN_TYPE     VARCHAR2(50),      --CHAR,NUMBER,DATE,DATE_BETWEEN
BETWEEN_SDATE   VARCHAR2(50),
CURRENT_USED    VARCHAR2(50));

ALTER TABLE BND_QUERY_PARAMETER ADD(DESCRIPTION  VARCHAR2(255));


COMMENT ON TABLE  BND_QUERY_PARAMETER IS '祘Α癬﹍砞﹚戈郎';

COMMENT ON COLUMN BND_QUERY_PARAMETER.FUN_NAME
    IS '祘Α嘿';

COMMENT ON COLUMN BND_QUERY_PARAMETER.USERID
    IS 'ㄏノ';

COMMENT ON COLUMN BND_QUERY_PARAMETER.COLUMN_NAME
    IS '祘ΑBLOCK嘿.逆嘿';

COMMENT ON COLUMN BND_QUERY_PARAMETER.COLUMN_VALUE
    IS '癬﹍砞﹚';

COMMENT ON COLUMN BND_QUERY_PARAMETER.COLUMN_TYPE
    IS 'DATE_BETWEEN : ら戳搭砞﹚篈,ㄤぃ砞钡﹚';

COMMENT ON COLUMN BND_QUERY_PARAMETER.BETWEEN_SDATE
    IS 'DATE_BETWEEN : 璸衡膀非ら戳,硄盽 SYSDATE';

COMMENT ON COLUMN BND_QUERY_PARAMETER.CURRENT_USED
    IS '琌ㄏノ(Y/N)';

COMMENT ON COLUMN BND_QUERY_PARAMETER.DESCRIPTION
    IS '癬﹍砞﹚弧';

--------------------------------------------------------------
ALTER TABLE BND_PARAMETER ADD (DISPLAY_FLAG  VARCHAR2(10));
COMMENT ON COLUMN BND_PARAMETER.DISPLAY_FLAG
    IS '╰参把计陪琌';

-->╰参把计耴摸
INSERT INTO  BND_PARAMETER(ID,PARA_DESC,VALUE,DISPLAY_FLAG)
  VALUES(9003,'箇凝厨,笆闽超Reprots Background Engine','Y','Y');

ALTER TABLE BND_PARAMETER ADD (REFERENCE_PROG  VARCHAR2(255));
COMMENT ON COLUMN BND_PARAMETER.REFERENCE_PROG
    IS '┮妮祘Α絏戈,KEY_IN 祘Α嘿';

UPDATE BND_PARAMETER SET REFERENCE_PROG = ('GIB_SUBMIT_JOB')
WHERE ID =  10;

UPDATE BND_PARAMETER SET REFERENCE_PROG = ('GIB_CLV')
WHERE ID =  12;

UPDATE BND_PARAMETER SET REFERENCE_PROG = ('GIB_CLV')
WHERE ID =  14;

UPDATE BND_PARAMETER SET REFERENCE_PROG = ('GIB_BMU')
WHERE ID =  15;

UPDATE BND_PARAMETER SET REFERENCE_PROG = ('GIB_CLV')
WHERE ID =  25;

UPDATE BND_PARAMETER SET REFERENCE_PROG = ('GIB_BEG')
WHERE ID =  30;

UPDATE BND_PARAMETER SET REFERENCE_PROG = ('GIB_BEG')
WHERE ID =  31;

UPDATE BND_PARAMETER SET REFERENCE_PROG = ('GIB_BMU')
WHERE ID =  32;

UPDATE BND_PARAMETER SET REFERENCE_PROG = ('GIB_BMU')
WHERE ID =  33;

UPDATE BND_PARAMETER SET REFERENCE_PROG = ('GIB_BMI,GIB_BMC')
WHERE ID =  34;

UPDATE BND_PARAMETER SET REFERENCE_PROG = ('GIB_BOM')
WHERE ID =  35;

UPDATE BND_PARAMETER SET REFERENCE_PROG = ('GIB_DPST,GIB_DAD,GIB_DTX,GIB_APU')
WHERE ID  IN (41,42,43,44);

UPDATE BND_PARAMETER SET REFERENCE_PROG = ('GIB_PRT')
WHERE ID =  1000;

UPDATE BND_PARAMETER SET REFERENCE_PROG = ('RLS_RLAQ,RLS_RLSC')
WHERE ID =  8001;

UPDATE BND_PARAMETER SET REFERENCE_PROG = ('GIB_PRINT')
WHERE ID IN  (9001,9003);
COMMIT;
---------------------------------------------------------------


UPDATE BND_PARAMETER SET DISPLAY_FLAG = 'N'
WHERE ID IN (45,1001,1132,1133,1134,2001,9010);
COMMIT;

----------------------------------------------------------------
ALTER TABLE BND_PARAMETER ADD (PARA_GROUP   VARCHAR2(255));

COMMENT ON COLUMN BND_PARAMETER.PARA_GROUP 
    IS '╰参把计┮妮竤舱,耴妮';

--﹚竡 : '玂把计','堕跋把计','╰参把计','BOM把计','挡衡把计','る挡把计' '︽虫把计','秨眀把计'
INSERT INTO  BND_PARAMETER(ID,PARA_DESC,VALUE,DISPLAY_FLAG)
  VALUES(0,'╰参砞﹚玂ㄏノ(-1),堕跋ㄏノ(-2)','-1','');

INSERT INTO  BND_PARAMETER(ID,PARA_DESC,VALUE,DISPLAY_FLAG)
  VALUES(-1,'玂把计','玂把计','N');

INSERT INTO  BND_PARAMETER(ID,PARA_DESC,VALUE,DISPLAY_FLAG)
  VALUES(-2,'堕跋把计','堕跋把计','N');

INSERT INTO  BND_PARAMETER(ID,PARA_DESC,VALUE,DISPLAY_FLAG)
  VALUES(-3,'╰参把计','╰参把计','N');

INSERT INTO  BND_PARAMETER(ID,PARA_DESC,VALUE,DISPLAY_FLAG)
  VALUES(-4,'BOM把计','BOM把计','N');

INSERT INTO  BND_PARAMETER(ID,PARA_DESC,VALUE,DISPLAY_FLAG)
  VALUES(-5,'挡衡把计','挡衡把计','N');

INSERT INTO  BND_PARAMETER(ID,PARA_DESC,VALUE,DISPLAY_FLAG)
  VALUES(-7,'︽虫把计','︽虫把计','N');

INSERT INTO  BND_PARAMETER(ID,PARA_DESC,VALUE,DISPLAY_FLAG)
  VALUES(-8,'秨眀把计','秨眀把计','N');

INSERT INTO  BND_PARAMETER(ID,PARA_DESC,VALUE,DISPLAY_FLAG)
  VALUES(-9,'ず綪祅癘茂把计','ず綪祅癘茂把计','N');

INSERT INTO  BND_PARAMETER(ID,PARA_DESC,VALUE,DISPLAY_FLAG)
  VALUES(-10,'ㄤ','ㄤ','N');
commit;

UPDATE BND_PARAMETER SET PARA_GROUP = '╰参把计'
WHERE ID IN (0,1);

UPDATE BND_PARAMETER SET PARA_GROUP = '堕跋把计,╰参把计'
WHERE ID = 2;

UPDATE BND_PARAMETER SET PARA_GROUP = '╰参把计'
WHERE ID = 3;

UPDATE BND_PARAMETER SET PARA_GROUP = 'BOM把计,玂把计,堕跋把计'
WHERE ID = 4;

UPDATE BND_PARAMETER SET PARA_GROUP = '堕跋把计'
WHERE ID = 6;

UPDATE BND_PARAMETER SET PARA_GROUP = '╰参把计'
WHERE ID = 10;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计'
WHERE ID = 11;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,堕跋把计,挡衡把计'
WHERE ID = 12;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,堕跋把计'
WHERE ID = 13;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,堕跋把计,挡衡把计'
WHERE ID = 14;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,堕跋把计,BOM把计'
WHERE ID = 15;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,ず綪祅癘茂把计'
WHERE ID = 16;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,堕跋把计,ず綪祅癘茂把计'
WHERE ID = 17;

UPDATE BND_PARAMETER SET PARA_GROUP = '╰参把计'
WHERE ID = 18;

UPDATE BND_PARAMETER SET PARA_GROUP = '╰参把计'
WHERE ID = 22;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,堕跋把计,挡衡把计'
WHERE ID = 25;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,堕跋把计,秨眀把计'
WHERE ID = 30;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,堕跋把计,秨眀把计'
WHERE ID = 31;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,堕跋把计,BOM把计'
WHERE ID = 32;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,堕跋把计,BOM把计'
WHERE ID = 33;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,堕跋把计,BOM把计'
WHERE ID = 34;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,堕跋把计,BOM把计'
WHERE ID = 35;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,堕跋把计,BOM把计'
WHERE ID = 40;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,堕跋把计,ず綪祅癘茂把计'
WHERE ID  IN (41,42,43,44) ;

UPDATE BND_PARAMETER SET PARA_GROUP = 'ㄤ'
WHERE ID = 45;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,堕跋把计'
WHERE ID = 1000;

UPDATE BND_PARAMETER SET PARA_GROUP = 'ㄤ'
WHERE ID IN (1001,1132,1133,1134,2001);

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,堕跋把计,BOM把计'
WHERE ID = 1014;

UPDATE BND_PARAMETER SET PARA_GROUP = '玂把计,堕跋把计,︽虫把计'
WHERE ID = 8001;

UPDATE BND_PARAMETER SET PARA_GROUP = '╰参把计'
WHERE ID IN (9001,9003,9002);

UPDATE BND_PARAMETER SET PARA_GROUP = 'ㄤ'
WHERE ID = (9010);

commit;
------------------------------------------------------------------
--20031017 oneill edit

INSERT INTO BND_PARAMETER
SELECT '3001','Y:ㄌ酚る厨眀戳ソ箂 N:腹郎 玻ネ絃翴戈','Y','Y:ㄌ酚る厨眀戳ソ箂 N:腹郎 玻ネ絃翴戈',
        'GIB_PCM','Y','ㄤ,' FROM DUAL;
INSERT INTO BND_PARAMETER
SELECT '3002','Y:絃翴腹ㄌ腹-->眀摸玻ネ N:絃翴腹ㄌ眀摸-->腹玻ネ','Y','Y:絃翴腹ㄌ腹-->眀摸玻ネ N:絃翴腹ㄌ眀摸-->腹玻ネ',
        'GIB_PCM','Y','ㄤ,' FROM DUAL;

 INSERT INTO BND_PARAMETER
  SELECT 8001,'︽虫穨だ紅の堕跋砞﹚','Y','︽虫穨だ紅の堕跋砞﹚','Y','RLS_RLAQ,RLS_RLSC,RLS_RLSP','︽虫把计' FROM DUAL;
COMMIT;



CREATE OR REPLACE Package BND_BOM is
  /* 璸衡甶秨计秖 */
   FUNCTION FGC_QTY (v_pre in number,v_qty in number)RETURN number;
  /*Θ珇ч计秖(顶)*/
   Procedure  BND_FGC_TMP (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                           v_seq in number,v_level in number,v_id in out number,
                           v_qty_per in number,v_qty_loss in number,v_app_id in number);
  /* Θ珇ч计秖仓璸 */
   PROCEDURE FGC_TTL (v_id in number,v_prt in varchar2,v_qty in number,v_exp_qty in number,
                      v_group_prt in varchar2,v_priority in varchar2);
  /* Θ珇ч(顶) */
   PROCEDURE BOM_FGC (v_bg_prt_no in varchar2,v_app_id in number,v_type in varchar2,
                      v_phy_qty in number,v_year in number);
  /* Θ珇ч(顶)---竤舱 */
 --  PROCEDURE BOM_FGC_GRP (v_prod in varchar2,v_group in varchar2,v_rev in number,v_type in varchar2,
 --                         v_phy_qty in number,v_year in number,v_id in number,v_line in number);
  /* 絃翴Θ珇ч参璸 */
   PROCEDURE BOM_STOCK_TYPE (v_phy_no in varchar2,v_prt_no in varchar2,v_prt_type in varchar2,
                             v_stk_type in varchar2,v_phy_qty in number,v_stk_id in number,
                             v_stk_no in varchar2,v_group_prt in varchar2);
  /* 絃翴Θ珇ч(顶) */
   PROCEDURE BOM_STOCK_FGC (v_phy_no in varchar2,v_prt_no in varchar2,
                            v_prt_type in varchar2,v_stk_type in varchar2,
                            v_phy_qty in number,v_stk_id in number,v_stk_no in varchar2,
                            v_seq in number,v_group_prt in varchar2);
  /* 絃翴Θ珇ч(顶) */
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

     /* ゼビ叫BOM */                 
   Procedure  BND_FGC_TMP02 (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                           v_seq in number,v_level in number,v_id in out number,
                           v_qty_per in number,v_qty_loss in number,v_Q_dATE in DATE,V_KEY_ID IN NUMBER,
                           V_QTY_PER_N IN NUMBER,V_QTY_LOSS_N IN NUMBER);
END;
/
CREATE OR REPLACE PACKAGE BODY         BND_BOM is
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
CREATE OR REPLACE Package BND_BOM is
  /* 璸衡甶秨计秖 */
   FUNCTION FGC_QTY (v_pre in number,v_qty in number)RETURN number;
  /*Θ珇ч计秖(顶)*/
   Procedure  BND_FGC_TMP (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                           v_seq in number,v_level in number,v_id in out number,
                           v_qty_per in number,v_qty_loss in number,v_app_id in number);
  /* Θ珇ч计秖仓璸 */
   PROCEDURE FGC_TTL (v_id in number,v_prt in varchar2,v_qty in number,v_exp_qty in number,
                      v_group_prt in varchar2,v_priority in varchar2);
  /* Θ珇ч(顶) */
   PROCEDURE BOM_FGC (v_bg_prt_no in varchar2,v_app_id in number,v_type in varchar2,
                      v_phy_qty in number,v_year in number);
  /* Θ珇ч(顶)---竤舱 */
 --  PROCEDURE BOM_FGC_GRP (v_prod in varchar2,v_group in varchar2,v_rev in number,v_type in varchar2,
 --                         v_phy_qty in number,v_year in number,v_id in number,v_line in number);
  /* 絃翴Θ珇ч参璸 */
   PROCEDURE BOM_STOCK_TYPE (v_phy_no in varchar2,v_prt_no in varchar2,v_prt_type in varchar2,
                             v_stk_type in varchar2,v_phy_qty in number,v_stk_id in number,
                             v_stk_no in varchar2,v_group_prt in varchar2);
  /* 絃翴Θ珇ч(顶) */
   PROCEDURE BOM_STOCK_FGC (v_phy_no in varchar2,v_prt_no in varchar2,
                            v_prt_type in varchar2,v_stk_type in varchar2,
                            v_phy_qty in number,v_stk_id in number,v_stk_no in varchar2,
                            v_seq in number,v_group_prt in varchar2);
  /* 絃翴Θ珇ч(顶) */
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

     /* ゼビ叫BOM */                 
   Procedure  BND_FGC_TMP02 (v_fg_prt in varchar2,v_prt in varchar2,v_qty in number,
                           v_seq in number,v_level in number,v_id in out number,
                           v_qty_per in number,v_qty_loss in number,v_Q_dATE in DATE,V_KEY_ID IN NUMBER,
                           V_QTY_PER_N IN NUMBER,V_QTY_LOSS_N IN NUMBER);
END;
/
CREATE OR REPLACE PACKAGE BODY         BND_BOM is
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
                 AND A.APP_ID IS NOT NULL  --(σ納)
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
  /*Θ珇ч计秖(顶)*/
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
      if c1.group_prt is null then--獶拒ㄏノ
         FGC_TTL (v_fgc_id,c1.prt_no,c1.exp_qty,c1.qty_per+c1.qty_loss,c1.group_prt,null);
      elsif c1.group_prt is not null then--------------拒ㄏノ
         if v_value = 'B' then--蹦虫腹ч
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
               v_exp_qty    number;-------讽顶甶秨计秖
             begin
               select count(1) into v_cnt
                 from bnd_prtmst
                where bg_group_prt = c1.group_prt;
                v_qty := c1.exp_qty;
               for q1 in bnd_option loop
                  v_cnt1 := nvl(v_cnt1,0) + 1;
                if nvl(v_cnt1,0) <> nvl(v_cnt,0) then
                  if v_qty is null or v_qty > 0 then
                     v_qty := nvl(v_qty,c1.exp_qty);-----璸衡讽顶ㄏノ秖
                     v_exp_qty := c1.qty_per+c1.qty_loss;-------讽顶甶秨计秖
                     begin
                       select nvl(fgc_bal_qty,0) into v_option_qty--讽逞緇ч计
                         from bnd_phy_analysis
                        where phy_no = v_phy_no
                          and prt_no = q1.prt_no;
                       exception when no_data_found then
                         v_option_qty := 0;
                     end;
                     if v_option_qty > 0 then-----﹟Τ緇计ч
                        if v_qty < v_option_qty then----腹ぇ逞緇ч计 >= 惠―秖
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
                 else   ------程聋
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
                if v_bal > 0 then-----眀计 > 絃翴计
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
                 AND A.APP_ID IS NOT NULL  --(σ納)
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
                 
              /*   AND A.APP_ID IS NOT NULL  --(σ納)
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

--ALTER TABLE BND_REASON ADD (OUT_FLAG   VARCHAR2(10),
--                            DISPLAY_AMT_FLAG  VARCHAR2(10));

ALTER TABLE BND_REASON ADD (OUT_FLAG   VARCHAR2(10));

UPDATE BND_REASON  SET DISPLAY_AMT_FLAG = 'N';
COMMIT;

----------------------------------------------------------------------
INSERT INTO SC_ELASTIC_COLUMNS ( FUNID, FUN_NAME, P_TAB_NAME, P_KEY_COL_NAME, P_ELASTIC_COL_NAME,
P_COLUMN_VALUE, P_SEQ, P_PARAMETER, DESCRIPTION, PROPT, DISPLAY_SIZE, DESCRIPTION_SIZE, TOKEN,
DISPLAY_YES_OR_NO, REMARK, CREATE_DATE, CREATE_USER, MAINT_DATE,
MAINT_USER ) VALUES ( 
157, 'GIB_CUS', 'BND_CUSTS_M', 'CUST_CODE', 'ATTRIBUTE01', NULL, 1, NULL, NULL, 'め参絪'
, 255, 255, NULL, 'YES', NULL, NULL, NULL, NULL, NULL); 
INSERT INTO SC_ELASTIC_COLUMNS ( FUNID, FUN_NAME, P_TAB_NAME, P_KEY_COL_NAME, P_ELASTIC_COL_NAME,
P_COLUMN_VALUE, P_SEQ, P_PARAMETER, DESCRIPTION, PROPT, DISPLAY_SIZE, DESCRIPTION_SIZE, TOKEN,
DISPLAY_YES_OR_NO, REMARK, CREATE_DATE, CREATE_USER, MAINT_DATE,
MAINT_USER ) VALUES ( 
157, 'GIB_CUS', 'BND_CUSTS_M', 'CUST_CODE', 'ATTRIBUTE02', NULL, 2, NULL, NULL, 'め筿杠'
, 255, 255, NULL, 'YES', NULL, NULL, NULL, NULL, NULL); 
INSERT INTO SC_ELASTIC_COLUMNS ( FUNID, FUN_NAME, P_TAB_NAME, P_KEY_COL_NAME, P_ELASTIC_COL_NAME,
P_COLUMN_VALUE, P_SEQ, P_PARAMETER, DESCRIPTION, PROPT, DISPLAY_SIZE, DESCRIPTION_SIZE, TOKEN,
DISPLAY_YES_OR_NO, REMARK, CREATE_DATE, CREATE_USER, MAINT_DATE,
MAINT_USER ) VALUES ( 
157, 'GIB_CUS', 'BND_CUSTS_M', 'CUST_CODE', 'ATTRIBUTE03', NULL, 3, NULL, NULL, 'め肚痷'
, 255, 255, NULL, 'YES', NULL, NULL, NULL, NULL, NULL); 
commit;