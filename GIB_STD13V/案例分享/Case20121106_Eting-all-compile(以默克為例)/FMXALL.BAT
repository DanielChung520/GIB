@echo off
@echo ┌────────────────────────────┐
@echo │ FMXGNALL.BAT                                           │
@echo ├────────────────────────────┤
@echo │                                                        │
@echo │ 產生 Form 60 runtime FMXs from source FMBs             │
@echo │ Will convert ALL of the fmbs in the current direcotry  │
@echo │ 語法 : FMXALL.BAT username/password@connect string     │
@echo │                                 拷貝來自 ORACLE 的FAQ  │
@echo │                                 1998.11.17      YUkI   │
@echo └────────────────────────────┘
@echo
@echo Username/Password@connect_string = %1
@echo

IF %1 == "" GOTO END

@echo Removing old FMX files

del *.fmx
@echo Creating the new FMX files

FOR %%F in (*.fmb) DO start /w ifcmp60 userid=%1 batch=YES module=%%F

@echo
@echo Done!!! Remember to move the FMX files into your runtime directory.
@echo
:END
