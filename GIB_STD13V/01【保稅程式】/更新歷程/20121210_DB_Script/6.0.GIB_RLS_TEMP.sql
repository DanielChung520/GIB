DROP VIEW "GIB_RLS_TEMP";

/* Formatted on 12/10/2012 ¤U¤È 12:04:15 (QP5 v5.163.1008.3004) */
CREATE OR REPLACE FORCE VIEW "GIB_RLS_TEMP"
AS
   SELECT b.prt_no || ' : ' || b.prt_edesc prt,
          b.prt_uom,
          a.tran_qty ship_qty,
          ROUND (
               NVL (a.original_price, 0)
             * NVL (a.tran_qty, 0)
             * NVL (curr_rate, 1))
             amt,
          a.txn_id ID,
          '' packing_no,
          TO_NUMBER (0) packing_line,
          '' inv_no,
          ' ' wo_no,
          b.prt_no,
          a.original_price unit_price,    -- NVL (a.unit_price, 0) unit_price,
          a.curr_rate exch_rate,       --NVL (a.conversion_rate, 1) exch_rate,
          a.currency curr_val,
          a.tran_date shipment_date,
          a.cust_code cust_no,
          '' shipto_customer_id,
          '' line_ship_to,
          '' LOCATION,
          a.pass_rls,
          a.app_no,
          '3' rls_type
     FROM itfc_txn_v a, bnd_prtmst b
    WHERE a.prt_no = b.prt_no AND a.pass_rls = 'N' AND source_type = 'SHP';
