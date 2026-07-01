ALTER TABLE ERRORS
 DROP PRIMARY KEY CASCADE;

DROP TABLE ERRORS CASCADE CONSTRAINTS;

CREATE TABLE ERRORS
(
  CODE  NUMBER,
  MSG   VARCHAR2(800 BYTE), 
  CREATE_DATE  DATE DEFAULT SYSDATE
  
)
TABLESPACE USERS
PCTUSED    0
PCTFREE    10
INITRANS   1
MAXTRANS   255
STORAGE    (
            INITIAL          64K
            NEXT             1M
            MINEXTENTS       1
            MAXEXTENTS       UNLIMITED
            PCTINCREASE      0
            BUFFER_POOL      DEFAULT
           )
LOGGING 
NOCOMPRESS 
NOCACHE
NOPARALLEL
MONITORING;

COMMENT ON TABLE ERRORS IS '系統錯誤訊息檔';

COMMENT ON COLUMN ERRORS.CODE IS '錯誤代碼';

COMMENT ON COLUMN ERRORS.MSG IS '錯誤訊息';



CREATE UNIQUE INDEX ERRORS_PK ON ERRORS
(CODE)
LOGGING
TABLESPACE USERS
PCTFREE    10
INITRANS   2
MAXTRANS   255
STORAGE    (
            INITIAL          64K
            NEXT             1M
            MINEXTENTS       1
            MAXEXTENTS       UNLIMITED
            PCTINCREASE      0
            BUFFER_POOL      DEFAULT
           )
NOPARALLEL;


ALTER TABLE ERRORS ADD (
  CONSTRAINT ERRORS_PK
  PRIMARY KEY
  (CODE)
  USING INDEX ERRORS_PK);
 
  insert into errors(code,msg)
 values(20000,'無定義系統錯誤碼 !!');

  insert into errors(code,msg)
 values(20001 ,'系統異常，請洽系統管理員  !');

  insert into errors(code,msg)
 values(20002 ,'資料異常，請洽系統管理員  !');
 
 commit;
 
select * from ERRORS;