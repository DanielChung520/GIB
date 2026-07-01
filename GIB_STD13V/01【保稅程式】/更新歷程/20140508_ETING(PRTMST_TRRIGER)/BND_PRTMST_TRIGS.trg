CREATE OR REPLACE TRIGGER "BND_PRTMST_TRIGS" BEFORE INSERT OR UPDATE OF PRT_NO, BND_CTRL,BG_GROUP_PRT ON BND_PRTMST REFERENCING NEW AS NEW OLD AS OLD FOR EACH ROW
declare
Begin
  IF :NEW.YEAR_DISPLAY = 'N' THEN
       :NEW.CLV_FLAG := 'Y';
  ELSE
       :NEW.CLV_FLAG := 'N';
  END IF;
  If Updating Then
  --      A : 修改帳冊型態, B: 非保稅 => 保稅 , C :  保稅 => 非保稅, D: 修改保稅生效日期
   --  E :無生效日 =>有生效日 --F: 群組變更
     if :new.prt_type <> :old.prt_type then
	    insert into bnd_prtmst_log(maint_user,maint_date,prt_no,status,org_date,new_date,type,cur_bnd_ctrl,bg_group_prt)
		          values(userenv('CLIENT_INFO'),sysdate,:new.prt_no,:old.prt_type||'=>'||:new.prt_type,:old.beg_date,:new.beg_date,'A',:old.bnd_ctrl,:old.bg_group_prt ||'=>'||:new.bg_group_prt);
	 end if;
     if :new.bnd_ctrl ='Y' and :old.bnd_ctrl='N' then
	     insert into bnd_prtmst_log(maint_user,maint_date,prt_no,status,org_date,new_date,type,cur_bnd_ctrl,bg_group_prt)
    		        values(userenv('CLIENT_INFO'),sysdate,:new.prt_no,:old.bnd_ctrl||'=>'||:new.bnd_ctrl,:old.beg_date,:new.beg_date,'B',:old.bnd_ctrl,:old.bg_group_prt ||'=>'||:new.bg_group_prt);
	 elsif :new.bnd_ctrl ='N'  and :old.bnd_ctrl='Y' then
	      insert into bnd_prtmst_log(maint_user,maint_date,prt_no,status,org_date,new_date,type,cur_bnd_ctrl,bg_group_prt)
    		        values(userenv('CLIENT_INFO'),sysdate,:new.prt_no,:old.bnd_ctrl||'=>'||:new.bnd_ctrl,:old.beg_date,:new.beg_date,'C',:old.bnd_ctrl,:old.bg_group_prt ||'=>'||:new.bg_group_prt);
	 end if;
	 if  :new.beg_date <> :old.beg_date then
	     insert into bnd_prtmst_log(maint_user,maint_date,prt_no,status,org_date,new_date,type,cur_bnd_ctrl,bg_group_prt)
		            values(userenv('CLIENT_INFO'),sysdate,:new.prt_no,'ORG_DATE=>NEW_DATE',:old.beg_date,:new.beg_date,'D',:old.bnd_ctrl,:old.bg_group_prt ||'=>'||:new.bg_group_prt);
	 else
	    insert into bnd_prtmst_log(maint_user,maint_date,prt_no,status,org_date,new_date,type,cur_bnd_ctrl,bg_group_prt)
		            values(userenv('CLIENT_INFO'),sysdate,:new.prt_no,'   =>NEW_DATE',:old.beg_date,:new.beg_date,'E',:old.bnd_ctrl,:old.bg_group_prt ||'=>'||:new.bg_group_prt);
	 end if;
   If :old.bg_group_prt <> :new.bg_group_prt then
     insert into bnd_prtmst_log(maint_user,maint_date,prt_no,status,org_date,new_date,type,cur_bnd_ctrl,bg_group_prt)
       values(userenv('CLIENT_INFO'),sysdate,:new.prt_no,'GROUP_PRT: '||:OLD.bg_group_prt || ' => ' || :new.bg_group_prt ,:old.beg_date,:new.beg_date,'F',:old.bnd_ctrl,:old.bg_group_prt ||'=>'||:new.bg_group_prt);
     insert into bnd_group_change values(:new.prt_no,:old.bg_group_prt,:new.bg_group_prt,'Y')  ;
   End if;
  End if;
End;
/
