INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'IN', '保稅進口入庫', 1, '保稅進口入庫', 'Y'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'MR', '退料', 1, '退料', 'Y'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'MR-', '退料調整', -1, '退料調整', 'N'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'SI', '課稅內銷', -1, '課稅內銷', 'Y'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'SI-', '課稅內銷調整', 1, '課稅內銷調整', 'N'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'SF', '外銷(含視同)出口', -1, '外銷(含視同)出口', 'Y'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'SF-', '外銷(含視同)出口調整', 1, '外銷(含視同)出口調整', 'N'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'RI', '復運進口--課稅內銷', 1, '復運進口--課稅內銷', 'Y'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'RI-', '復運進口調整--課稅內銷', -1, '復運進口調整--課稅內銷', 'N'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'RS', '復運出口', -1, '復運出口', 'Y'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'RS-', '復運出口調整', 1, '復運出口調整', 'N'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'SC', '報廢出庫', -1, '報廢出庫', 'Y'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'SC-', '報廢出庫調整', 1, '報廢出庫調整', 'N'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'NI', '非保稅進口入庫', 1, '非保稅進口入庫', 'Y'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'NI-', '非保稅進口入庫調整', -1, '非保稅進口入庫調整', 'N'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'MI', '領料', -1, '領料', 'Y'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'MI-', '領料調整', 1, '領料調整', 'N'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'RF', '復運進口--外銷(含視同)出口', 1, '復運進口--外銷(含視同)出口', 'Y'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'RF-', '復運進口調整--外銷(含視同)出口', -1, '復運進口調整--外銷(含視同)出口', 'N'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'IN-', '保稅進口入庫調整', -1, '保稅進口入庫調整', 'N'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'WI-', '委外回倉調整', -1, '委外回倉調整', 'N'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'WO', '委外出倉', -1, '委外出倉', 'Y'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'WO-', '委外出倉調整', 1, '委外出倉調整', 'N'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'TI', '調撥入廠', 1, '調撥入廠', 'Y'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'TI-', '調撥入廠調整', -1, '調撥入廠調整', 'N'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'TO', '調撥出廠', -1, '調撥出廠', 'Y'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'TO-', '調撥出廠調整', 1, '調撥出廠調整', 'N'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'WI', '委外回倉', 1, '委外回倉', 'Y'); 
INSERT INTO BND_TRAN_TYPE ( CODE, TRAN_DESC, A_OR_D, USER_CODE, FLAG ) VALUES ( 
'FU', '機器期滿除帳', -1, 'FU', NULL); 
commit;
 
