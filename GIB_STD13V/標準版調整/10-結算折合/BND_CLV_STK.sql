CREATE OR REPLACE VIEW BND_CLV_STK AS 
SELECT S.ID,S.PHY_NO,S.STK_NO,S.PRT_NO BG_PRT_NO,CASE WHEN S.PRT_TYPE = 'FG' AND STK_TYPE = 1 THEN 
                                                       'PFG'
                                                  WHEN S.PRT_TYPE = 'FG' AND STK_TYPE = 2 THEN
                                                       'WFG'
                                                  WHEN S.PRT_TYPE = 'SF' AND STK_TYPE = 1 THEN
                                                       'PSF'
                                                  WHEN S.PRT_TYPE = 'SF' AND STK_TYPE = 2 THEN
                                                     'WSF'  
                                                  WHEN S.PRT_TYPE = 'RM' AND STK_TYPE = 1 THEN 
                                                     'PRM'
                                                  ELSE 'WRM'  END TYPE
       ,STK_QTY PHY_QTY,BND_LOOKUP.DOCU_NO(S.APP_ID,0) APP_NO,
       F.PRT_NO,F.QTY_REQU,F.GROUP_PRT BG_GROUP_PRT,F.EXP_QTY,F.OTRAN_QTY,BND_LOOKUP.Prt_Ctrl(F.PRT_NO) BND_CTRL
  FROM BND_STOCK S,BND_STOCK_FGC F
 WHERE S.PHY_NO = F.PHY_NO
   AND S.ID = F.STK_ID;
  
