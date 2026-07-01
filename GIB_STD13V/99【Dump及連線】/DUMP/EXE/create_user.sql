--SPOOL &1
DROP USER &1 CASCADE;
------------------------------------------------------------------
CREATE USER &1 IDENTIFIED BY &1
 DEFAULT  TABLESPACE "USERS" TEMPORARY TABLESPACE "TEMP";
GRANT CONNECT,RESOURCE,DBA TO &1;

exit;

