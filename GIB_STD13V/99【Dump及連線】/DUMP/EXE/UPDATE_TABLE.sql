update SC_SCHEMA_PWD ssp set 
 ssp.schema_username=replace(ssp.schema_username,'&1','&2')
,ssp.schema_password=replace(ssp.schema_password,'&1','&2');
update SC_SCHEMA_PWD ssp set 
 ssp.schema_username=replace(ssp.schema_username,'&3','&4')
,ssp.schema_password=replace(ssp.schema_password,'&3','&4');
update SC_SCHEMA_PWD ssp set 
 ssp.schema_username=replace(ssp.schema_username,'&5','&6')
,ssp.schema_password=replace(ssp.schema_password,'&5','&6');

update SC_LOV sl set  sl.table_scama=replace(sl.table_scama,'&1','&2');
commit;
exit;
