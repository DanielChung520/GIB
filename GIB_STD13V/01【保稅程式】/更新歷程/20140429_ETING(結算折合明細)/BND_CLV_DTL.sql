create or replace view BND_CLV_DTL AS 
SELECT M.PHY_NO,M.YEAR,M.BG_PRT_NO BG_PRT_NO,BND_LOOKUP.DOCU_NO(app_id,0) app_no,m.scr_no,
       /*decode(type,'SF','外銷','RF','復運進口-外銷','SI','內銷','RI','復運進口-內銷','報廢')*/ TYPE
       ,phy_qty,d.prt_no,bg_group_prt,exp_qty,qty_requ,otran_qty,bnd_ctrl
  FROM BND_FGC_M M,BND_FGC_D D
 WHERE M.ID = D.BFGM_ID ;
 
