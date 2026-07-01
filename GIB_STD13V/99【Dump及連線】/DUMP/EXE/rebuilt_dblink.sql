DROP DATABASE LINK "STD.NEOSOLARPOWER.COM";

CREATE DATABASE LINK STD
 CONNECT TO ORAUSER_HS
 IDENTIFIED BY ORAUSER_HS
 USING 'GIB_JACKY';
 

select * from  scr_temp

select * from all_synonyms where synonym_name='SCR_TEMP'
  AND OWNER LIKE '%HS'

select * from scr_view

