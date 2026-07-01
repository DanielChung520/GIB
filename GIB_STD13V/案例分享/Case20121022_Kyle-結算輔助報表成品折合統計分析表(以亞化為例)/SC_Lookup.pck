CREATE OR REPLACE Package SC_Lookup IS
   --回傳使用使用者姓名
   Function Get_UserName(a_user in varchar2)--使用者帳號
      return varchar2;
   --回傳角色
   Function Get_RoleName(a_role in varchar2)--使用者帳號
      return varchar2;
  --回傳使用只是否有輸入的角色,回傳 Y or N
   Function Check_Role(a_user in varchar2,--使用者帳號
                       a_role in varchar2)--要檢查的角色
        return varchar2;
  --回傳使用只是否有執行檔案的權限,回傳 Y or N
   Function Check_Exe_Func_Priv(a_user in varchar2,--使用者帳號
                       a_function in varchar2,--檢查權限程式
                       a_role     in varchar2)--角色
        return varchar2;
   --回傳目前使用有效執行檔案,回傳檔案名稱
   Function GET_File(a_file in varchar2) return varchar2;
  --回傳目前使用有效執行檔案,回傳檔案名稱
   Function File(a_file in varchar2) return varchar2;
  --回傳目前使用者部門代碼
   Function Get_Dept(a_user in varchar2) return varchar2;
  --Begin Add By Kyle20121022 
  --回傳程式功能名稱 
  FUNCTION Get_Fun_Desc(p_Fun_Name IN VARCHAR2) RETURN VARCHAR2; 
  --End  Add By Kyle20121022   
END;
/
CREATE OR REPLACE Package Body SC_LookUp IS
--=====================================================================
   --回傳使用使用者姓名
   Function Get_UserName(a_user in varchar2) return varchar2 is
     v_name  Sc_Users.UserName%Type;
   Begin
     Select UserName into v_name from Sc_Users
      where upper(Userid) = upper(a_user);
     return v_name;
   Exception when No_Data_Found then return null;
   End Get_UserName;
--=====================================================================
   --回傳角色
   Function Get_RoleName(a_role in varchar2)--使用者帳號
      return varchar2 is
	  v_desc    Sc_Group_M.DESCRIPTION%Type;
   Begin
     Select Description into v_desc from Sc_Group_M
      where upper(group_code) = upper(a_role)
	    and Group_Type=1;
     return v_desc;
   Exception when No_Data_Found then return null;
   End Get_RoleName;
--=====================================================================
  --回傳使用只是否有輸入的角色,回傳 Y or N
   Function Check_Role(a_user in varchar2,a_role  in varchar2) return varchar2 is
     Cursor R_Role is
       select  Group_code,level from Sc_Group_M
        where level >1
      connect by prior Group_id=Group_Fun_Parent
        start with upper(Group_Code)=upper(a_user);
     v_check    varchar2(1):='N';
   Begin
     for a in R_Role loop
         if upper(a.group_code) =upper(a_role) then
            v_check := 'Y' ;
            Exit;
         end if;
     end loop;
     return v_check;
   End Check_Role;
--=====================================================================
  --回傳使用只是否有執行檔案的權限,回傳 Y or N
   Function Check_Exe_Func_Priv(a_user in varchar2,a_function in varchar2,a_role in varchar2)
        return varchar2 is
     v_check varchar2(1):='N';
   Begin
     select 'Y' into v_check
       from Sc_User_Funs
      where Userid=a_user;
   End Check_Exe_Func_Priv;
--=====================================================================
  --回傳目前使用有效執行檔案,回傳檔案名稱
   Function GET_File(a_file in varchar2) return varchar2 is
	 v_funid  number;
	 v_fun_name varchar2(255);
	 v_fun_type varchar2(10);
	 v_menu_type varchar2(10);
	 v_sys    varchar2(20);
  Begin
   select funid,segment1||segment2||ver_type||b.fun_name,fun_type,meun_type,substr(b.fun_name,1,instr(b.fun_name,'_')-1)
	    into v_funid,v_fun_name,v_fun_type,v_menu_type,v_sys
	    from sc_funs a,sc_funs_version b
	   where a.fun_name=upper(a_file)
	     and a.fun_name=b.fun_name
	     and nvl(active_flag,'N')='Y'
		 and a.MEUN_TYPE='E';
		 RETURN v_fun_name;
	exception when no_data_found then
	  select fun_name,fun_type,meun_type ,substr(fun_name,1,instr(fun_name,'_')-1)
	    into v_fun_name,v_fun_type,v_menu_type,v_sys
	    from sc_funs
	   where funid=v_funid;
	   RETURN v_fun_name;
   End;
--=====================================================================
  --回傳目前使用有效執行檔案,回傳檔案名稱
   Function File(a_file in varchar2) return varchar2 is
	 v_funid  number;
	 v_fun_name varchar2(255);
	 v_fun_type varchar2(10);
	 v_menu_type varchar2(10);
	 v_sys    varchar2(20);
  Begin
   select funid,segment1||segment2||ver_type||b.fun_name,fun_type,meun_type,substr(b.fun_name,1,instr(b.fun_name,'_')-1)
	    into v_funid,v_fun_name,v_fun_type,v_menu_type,v_sys
	    from sc_funs a,sc_funs_version b
	   where a.fun_name=upper(a_file)
	     and a.fun_name=b.fun_name
	     and nvl(active_flag,'N')='Y'
		 and a.MEUN_TYPE='E';
		 RETURN v_fun_name;
	exception when no_data_found then
	  select fun_name,fun_type,meun_type ,substr(fun_name,1,instr(fun_name,'_')-1)
	    into v_fun_name,v_fun_type,v_menu_type,v_sys
	    from sc_funs
	   where funid=v_funid;
	   RETURN v_fun_name;
   End;
  --回傳目前使用者部門代碼
   Function Get_Dept(a_user in varchar2) return varchar2 is
     v_dept Sc_Users.dept_code%type;
   Begin
     select dept_Code into v_dept
	   from Sc_Users
	  where Dept_code=a_user;
	  return v_dept;
   Exception When No_Data_Found then
      return null;
   End;
  --Begin Add By Kyle20121022
  --回傳程式功能名稱
  FUNCTION Get_Fun_Desc(p_Fun_Name IN VARCHAR2) RETURN VARCHAR2 IS
    v_Fun_Desc Sc_Funs.Description%TYPE;
  BEGIN
    SELECT Sf.Description
      INTO v_Fun_Desc
      FROM Sc_Funs Sf
     WHERE Sf.Fun_Name = p_Fun_Name;
    RETURN v_Fun_Desc;
  EXCEPTION
    WHEN No_Data_Found THEN
      RETURN NULL;
  END;   
  --End Add By Kyle20121022  
END;
/
