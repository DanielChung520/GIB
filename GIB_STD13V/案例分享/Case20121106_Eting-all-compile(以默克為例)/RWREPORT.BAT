@echo off
@echo ┌────────────────────────────┐
@echo │ RWREPORT.BAT                                           │
@echo ├────────────────────────────┤
@echo │                                                        │
@echo │ 產生 REPORT 60 runtime REP from source RDF             │
@echo │ Will convert ALL of the RDF in the current direcotry   │
@echo │ 語法 : RWREPORT.BAT username/password@connect string   │
@echo │                                 拷貝來自 ORACLE 的FAQ  │
@echo │                                 20041112  BRIAN │
@echo └────────────────────────────┘
@echo
@echo Username/Password@connect_string = %1
@echo

IF %1 == "" GOTO END

@echo Removing old REP files

del *.REP
@echo Creating the new REP files

FOR %%F in (*.rdf) DO start /w rwcon60 userid=%1 STYPE=RDFFILE batch=YES DTYPE=REPFILE SOURCE=%%F

@echo
@echo Done!!! Remember to move the REP files into your runtime directory.
@echo
:END
