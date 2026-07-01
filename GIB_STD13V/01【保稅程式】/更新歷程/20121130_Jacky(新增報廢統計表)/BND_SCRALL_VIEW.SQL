DROP VIEW BND_SCRALL_VIEW;

/* Formatted on 2012/11/30 ¤U¤È 12:53:52 (QP5 v5.163.1008.3004) */
CREATE OR REPLACE FORCE VIEW BND_SCRALL_VIEW
(
   SC_TYPE,
   YEAR,
   PRT_NO,
   PRT_EDESC,
   PRT_UOM,
   SC_QTY,
   FGC_QTY
)
AS
     SELECT '1',
            year,
            b.prt_no,
            c.prt_edesc,
            c.prt_uom,
            ROUND (SUM (b.sc_qty), 3),
            0
       FROM bnd_scr_m a,
            bnd_scr_d b,
            bnd_prtmst c,
            bnd_period d
      WHERE     no = bscrm_no
            AND b.prt_no = c.prt_no
            AND NVL (a.status, 'O') = 'C'
            AND c.prt_type IN ('RM', 'MA')
            AND NVL (b.sc_flag, 'N') = 'Y'
            AND TRUNC (A.sc_date) BETWEEN d.start_date AND d.end_date
   GROUP BY year,
            b.prt_no,
            c.prt_edesc,
            c.prt_uom
   UNION ALL
     SELECT '2',
            year,
            b.prt_no,
            prt_edesc,
            prt_uom,
            0,
            ROUND (SUM (qty_requ), 3)
       FROM bnd_fgc_m a, bnd_fgc_d b, bnd_prtmst c
      WHERE id = bfgm_id AND b.prt_no = c.prt_no AND TYPE = 'SC'
   GROUP BY year,
            b.prt_no,
            prt_edesc,
            prt_uom;
