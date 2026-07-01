@echo %0 %1 %2 %3 %4 %5 %6 %7 %8 %9 
shift /0
%0 %1 %2 %3 %4 %5 %6 %7 %8 %9 


if %5=="" goto :E1
SQLPLUS %2/%3@%0 @EXE\create_user.SQL %5
imp  %2/%3@%0 fromuser=%4 touser=%5 file=DATA\%1.DMP  LOG=IMP\%1_MANAGER.LOG 
SQLPLUSW %5/%5@%0  @EXE\compile %1 %5 
:E1
if %8=="" goto :E2
SQLPLUS %2/%3@%0 @EXE\create_user.SQL %7 
imp  %2/%3@%0 fromuser=%6 touser=%7 file=DATA\%1.DMP  LOG=IMP\%1_ORAUSER.LOG
SQLPLUSW %7/%7@%0  @EXE\compile %1 %7 
:E2
if %9=="" goto :E3
SQLPLUS %2/%3@%0 @EXE\create_user.SQL %9
imp  %2/%3@%0 fromuser=%8 touser=%9 file=DATA\%1.DMP  LOG=IMP\%1_GIBUSER.LOG
SQLPLUSW %9/%9@%0  @EXE\compile %1 %9 
:E3
SQLPLUS %7/%7@%0 @EXE\UPDATE_TABLE %4 %5 %6 %7 %8 %9
@ECHO PAUSE