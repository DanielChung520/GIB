set pages 1000
set head off
set feedback off
spool EXE\compile_list.sql
select 'alter '
       ||decode(object_type,'PACKAGE BODY','PACKAGE',object_type)
       ||' '||owner||'.'||object_name||' '
       ||decode(object_type,'PACKAGE BODY','compile body','compile')||';'
from dba_objects
where status='INVALID'
and owner = '&2'
order by owner,object_name;
spool off
spool IMP\&1
@EXE\compile_list.sql
spool off
exit;


