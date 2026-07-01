CREATE OR REPLACE PACKAGE BODY itfc_import
IS
   PROCEDURE imp_inv (a_beg DATE, a_end DATE, a_type VARCHAR2)
   IS
      CURSOR r_inv
      IS
         SELECT row_id, txn_id, NO, txn_code, item_no, txn_date,
                DECODE (b.uom_rate,
                        NULL, txn_qty,
                        0, txn_qty,
                        1, txn_qty,
                        txn_qty * uom_rate
                       ) txn_qty,
                txn_type_desc, reason_code, source_name, source_id,
                warehouse, warehouse_gib, warehouse_desc, warehouse_txn,
                warehouse_txn_gib, warehouse_txn_desc, currency_code,
                exchange_rate, pass_gib, pass_flag, ''stauts, record_type,
                wo_no, a.dept_code, a.slip_type, a.slip_no_tran,
                a.slip_no_line_tran, b.prt_type
           FROM gib_transaction_v@ora a, bnd_prtmst b
          WHERE TRUNC (txn_date) BETWEEN TRUNC (a_beg) AND TRUNC (a_end)
            AND a.item_no = b.prt_no
            AND (b.bnd_ctrl = 'Y' OR b.bg_group_prt IS NOT NULL)
            AND pass_gib = 'N'
            AND b.prt_type LIKE a_type;

      v_cnt          NUMBER                     := 0;
      v_para_value   bnd_parameter.VALUE%TYPE;
   BEGIN
      /*V_PARA_VALUE :=BND_LOOKUP.PARA(3003,0);
      IF NVL(V_PARA_VALUE,'N') = 'Y' THEN
          IMP_INTERFACE.IMP_BON103(a_beg ,a_end);
      END IF;*/
      FOR a IN r_inv
      LOOP
         v_cnt := v_cnt + 1;

         BEGIN
            INSERT INTO bnd_inv_txn
                        (row_id, txn_id, NO, txn_code, item_no,
                         txn_date, txn_qty, txn_type_desc,
                         reason_code, source_name, source_id,
                         warehouse, warehouse_gib, warehouse_desc,
                         warehouse_txn, warehouse_txn_gib,
                         warehouse_txn_desc, currency_code,
                         exchange_rate, pass_gib, pass_flag, stauts,
                         record_type, create_user, create_date, maint_user,
                         maint_date, dept_code, wo_no, rls_date,
                         prt_type
                        )
                 VALUES (a.row_id, a.txn_id, a.NO, a.txn_code, a.item_no,
                         a.txn_date, a.txn_qty, a.txn_type_desc,
                         a.reason_code, a.source_name, a.source_id,
                         a.warehouse, a.warehouse_gib, a.warehouse_desc,
                         a.warehouse_txn, a.warehouse_txn_gib,
                         a.warehouse_txn_desc, a.currency_code,
                         a.exchange_rate, a.pass_gib, 'N', a.stauts,
                         'T', USER, SYSDATE, USER,
                         SYSDATE, a.dept_code, a.wo_no, a.txn_date,
                         a.prt_type
                        );

            oracle_itfc.update_pass_txn_flag (a.txn_id, 'Y');
         END;

         IF MOD (v_cnt, commit_cnt) = 0
         THEN
            DBMS_STANDARD.COMMIT;
         END IF;
      END LOOP;

      DBMS_STANDARD.COMMIT;
   END;

---=================================================================================
   PROCEDURE imp_rcv (a_beg DATE, a_end DATE, a_type VARCHAR2)
   IS
      CURSOR r_rcv
      IS
         SELECT row_id, txn_id, rcv_no, rcv_line, TRIM (txn_code) txn_code,
                a.prt_no,
                DECODE (b.uom_rate,
                        NULL, unit_price,
                        0, unit_price,
                        1, unit_price,
                        unit_price / b.uom_rate
                       ) unit_price,
                txn_date,
                DECODE (b.uom_rate,
                        NULL, txn_qty,
                        0, txn_qty,
                        1, txn_qty,
                        txn_qty * uom_rate
                       ) txn_qty,
                dept_code, gib_type, vendor_name, currency_code, exch_rate,
                a.nt_price, nt_amount, pass_gib, pass_flag, stauts,
                record_type, a.app_code, a.app_no, bond_no, a.slip_no,
                a.slip_line, a.po_num, a.wo_no, b.prt_type
           FROM gib_rcv_txn_v@ora a, bnd_prtmst b
          WHERE TRUNC (txn_date) BETWEEN TRUNC (a_beg) AND TRUNC (a_end)
            AND a.prt_no = b.prt_no
            AND (b.bnd_ctrl = 'Y' OR b.bg_group_prt IS NOT NULL)
            AND pass_gib = 'N'
            AND b.prt_type LIKE a_type;

      v_cnt          NUMBER                     := 0;
      v_para_value   bnd_parameter.VALUE%TYPE;
   BEGIN
      NULL;

      FOR a IN r_rcv
      LOOP
         v_cnt := v_cnt + 1;

         BEGIN
            INSERT INTO bnd_rcv_txn
                        (row_id, txn_id, rcv_no, rcv_line,
                         txn_code, prt_no, unit_price, txn_date,
                         txn_qty, dept_code, gib_type, vendor_name,
                         currency_code, exch_rate, nt_price,
                         nt_amount, pass_gib, pass_flag, stauts,
                         record_type, create_user, create_date, maint_user,
                         maint_date, app_no, prt_type, rls_date,
                         app_code, app_type, po_num, bond_no
                        )
                 VALUES (a.row_id, a.txn_id, a.rcv_no, a.rcv_line,
                         a.txn_code, a.prt_no, a.unit_price, a.txn_date,
                         a.txn_qty, a.dept_code, a.gib_type, a.vendor_name,
                         a.currency_code, a.exch_rate, a.nt_price,
                         a.nt_amount, a.pass_gib, 'N', a.stauts,
                         'T', USER, SYSDATE, USER,
                         SYSDATE, a.app_no, a.prt_type, a.txn_date,
                         a.app_code, 'I', a.po_num, a.bond_no
                        );

            oracle_itfc.update_pass_rcv_flag (a.txn_id, 'Y');
         END;

         IF MOD (v_cnt, commit_cnt) = 0
         THEN
            DBMS_STANDARD.COMMIT;
         END IF;
      END LOOP;

      DBMS_STANDARD.COMMIT;
   END;

---=================================================================================
   PROCEDURE imp_ship (a_beg DATE, a_end DATE, a_type VARCHAR2)
   IS
      CURSOR r_ship
      IS
         SELECT org_id, ID, packing_no, so_no, packing_line, tr_type,
                tr_code, order_item,
                DECODE (b.uom_rate,
                        NULL, unit_price,
                        0, unit_price,
                        1, unit_price,
                        unit_price / b.uom_rate
                       ) unit_price,
                curr_val, sub_lot, shipment_date, seq,
                DECODE (b.uom_rate,
                        NULL, ship_qty,
                        0, ship_qty,
                        1, ship_qty,
                        ship_qty * uom_rate
                       ) ship_qty,
                b.bnd_ctrl bnd_flag, cust_no, shipto_customer_id,
                line_ship_to, LOCATION, pass_rls, pass_gib, pass_wc,
                conversion_rate, bond_no, a.app_no, a.app_code, b.prt_type
           FROM gib_shipment_v@ora a, bnd_prtmst b
          WHERE TRUNC (shipment_date) BETWEEN TRUNC (a_beg) AND TRUNC (a_end)
            AND a.order_item = b.prt_no
            AND (b.bnd_ctrl = 'Y' OR b.bg_group_prt IS NOT NULL)
            AND pass_gib = 'N'
            AND b.prt_type LIKE a_type;

      v_cnt                  NUMBER                     := 0;
      v_x_out                NUMBER;
      v_bnd_tran_type_code   bnd_tran_type.code%TYPE;
      v_desc                 bnd_custs.NAME%TYPE;
      v_para_value           bnd_parameter.VALUE%TYPE;
   BEGIN
      FOR a IN r_ship
      LOOP
         v_cnt := v_cnt + 1;

         BEGIN
            SELECT DECODE (MAX (export_type), 'I', 'SI', 'SF'), MAX (NAME)
              INTO v_bnd_tran_type_code, v_desc
              FROM bnd_custs
             WHERE head_custs_code = LTRIM (RTRIM (a.shipto_customer_id))
               AND code = LTRIM (RTRIM (a.line_ship_to));
         EXCEPTION
            WHEN OTHERS
            THEN
               NULL;
         END;

         v_x_out := TO_NUMBER (NULL);

         BEGIN
            INSERT INTO bnd_ship_txn
                        (org_id, ID, packing_no, so_no,
                         packing_line, tr_type,
                         tr_code,
                         order_item, unit_price, curr_val, sub_lot,
                         shipment_date, seq, ship_qty, bnd_flag,
                         cust_no, shipto_customer_id,
                         line_ship_to,
                         LOCATION, pass_rls, pass_gib,
                         pass_wc, record_type, create_user, create_date,
                         maint_user, maint_date, pass_flag, exch_rate,
                         x_out,
                         nt_price,
                         nt_amount,
                         bond_no, app_code, app_no, rls_date,
                         app_type, prt_type
                        )
                 VALUES (a.org_id, a.ID, a.packing_no, a.so_no,
                         a.packing_line, a.tr_type,
                         NVL (v_bnd_tran_type_code, a.tr_code),
                         a.order_item, a.unit_price, a.curr_val, a.sub_lot,
                         a.shipment_date, a.seq, a.ship_qty, a.bnd_flag,
                         a.cust_no, a.shipto_customer_id,
                         NVL (a.line_ship_to, a.shipto_customer_id),
                         NVL (a.LOCATION, v_desc), a.pass_rls, a.pass_gib,
                         a.pass_wc, 'T', USER, SYSDATE,
                         USER, SYSDATE, 'N', a.conversion_rate,
                         v_x_out,
                         NVL (a.conversion_rate, 0) * NVL (a.unit_price, 0),
                           NVL (a.conversion_rate, 0)
                         * NVL (a.unit_price, 0)
                         * NVL (a.ship_qty, 0),
                         a.bond_no, a.app_code, a.app_no, a.shipment_date,
                         'O', a.prt_type
                        );

            oracle_itfc.update_pass_fg_flag (a.ID, 'Y');
         END;

         IF MOD (v_cnt, commit_cnt) = 0
         THEN
            DBMS_STANDARD.COMMIT;
         END IF;
      END LOOP;

      DBMS_STANDARD.COMMIT;
   END;

---=========================================
   PROCEDURE rev_inv (a_beg DATE, a_end DATE, a_type VARCHAR2)
   IS
      CURSOR r_inv
      IS
         SELECT txn_id
           FROM bnd_inv_txn
          WHERE TRUNC (txn_date) BETWEEN TRUNC (a_beg) AND TRUNC (a_end)
            AND pass_flag <> 'Y'
            AND prt_type LIKE a_type;
   BEGIN
      FOR a IN r_inv
      LOOP
         oracle_itfc.update_pass_txn_flag (a.txn_id, 'N');

         DELETE      bnd_inv_txn
               WHERE txn_id = a.txn_id;
      END LOOP;

      DBMS_STANDARD.COMMIT;
   END;

---=========================================
   PROCEDURE rev_rcv (a_beg DATE, a_end DATE, a_type VARCHAR2)
   IS
      CURSOR r_rcv
      IS
         SELECT txn_id
           FROM bnd_rcv_txn
          WHERE TRUNC (txn_date) BETWEEN TRUNC (a_beg) AND TRUNC (a_end)
            AND pass_flag <> 'Y'
            AND prt_type LIKE a_type;
   BEGIN
      FOR a IN r_rcv
      LOOP
         oracle_itfc.update_pass_rcv_flag (a.txn_id, 'N');

         DELETE      bnd_rcv_txn
               WHERE txn_id = a.txn_id;
      END LOOP;

      DBMS_STANDARD.COMMIT;
   END;

---=========================================
   PROCEDURE rev_ship (a_beg DATE, a_end DATE, a_type VARCHAR2)
   IS
      CURSOR r_ship
      IS
         SELECT ID
           FROM bnd_ship_txn
          WHERE TRUNC (shipment_date) BETWEEN TRUNC (a_beg) AND TRUNC (a_end)
            AND pass_flag <> 'Y'
            AND prt_type LIKE a_type;
   BEGIN
      FOR a IN r_ship
      LOOP
         oracle_itfc.update_pass_fg_flag (a.ID, 'N');

         DELETE      bnd_ship_txn
               WHERE ID = a.ID;
      END LOOP;

      DBMS_STANDARD.COMMIT;
   END;

---=========================================
   PROCEDURE imp_distribution (a_beg DATE, a_end DATE)
   IS
      CURSOR r_ship
      IS
         SELECT org_id, ID, packing_no, so_no, packing_line, tr_type,
                tr_code, order_item, unit_price, curr_val, sub_lot,
                shipment_date, seq, ship_qty, bnd_flag, cust_no,
                shipto_customer_id, line_ship_to, LOCATION, pass_rls,
                pass_gib, pass_wc, conversion_rate
           FROM gib_shipment1_v@ora
          WHERE TRUNC (shipment_date) BETWEEN TRUNC (a_beg) AND TRUNC (a_end)
            AND pass_wc = 'N'
            AND order_item IN (SELECT prt_no
                                 FROM bnd_prtmst
                                WHERE bnd_prtmst.prt_no = order_item)
            AND (shipto_customer_id, LOCATION) IN (
                                        SELECT head_custs_code, NAME
                                          FROM bnd_custs
                                         WHERE NVL (ship_center_flag, 'N') =
                                                                           'Y');

      v_cnt   NUMBER        := 0;
      v_d2    VARCHAR2 (30);
      v_d3    VARCHAR2 (30);

      CURSOR c_import_account
      IS
         SELECT 'I' v_type
           FROM DUAL
         UNION ALL
         SELECT 'O' v_type
           FROM bnd_parameter
          WHERE ID = 1133 AND VALUE = 'IMPORT';
   BEGIN
      FOR a IN r_ship
      LOOP
         v_cnt := v_cnt + 1;
         v_d2 := get_slip_no ('D2', SYSDATE, 'Y');
         v_d3 := get_slip_no ('D3', SYSDATE, 'Y');

         FOR t1 IN c_import_account
         LOOP
            BEGIN
               INSERT INTO bnd_dis_temp
                           (txn_id, org_id, so_no,
                            cust_no, shipment_date, ship_qty,
                            order_item, prod_code,
                            tran_code, packing_no,
                            packing_line, ship_txn_id, ship_to,
                            unit_price,
                            application_no_temp,
                            application_no_wh, shipping_center_code,
                            net_weight, gross_weight, cust_lot, maint_date,
                            maint_user, create_date, create_user,
                            record_type, tran_flag, ship_to_desc,
                            conversion_rate, curr_code, org_unit_price,
                            org_dis_amt,
                            dis_amt,
                            tran_type
                           )
                    VALUES (bnd_dis_itfc_seq.NEXTVAL, a.org_id, a.so_no,
                            a.cust_no, a.shipment_date, a.ship_qty,
                            a.order_item, a.order_item,
                            NVL (t1.v_type, a.tr_type), a.packing_no,
                            a.packing_line, a.ID, a.line_ship_to,
                            a.unit_price * NVL (a.conversion_rate, 1),
                            DECODE (t1.v_type, 'I', v_d2, 'O', v_d3),
                            DECODE (t1.v_type, 'I', v_d3, 'O', v_d2), '1',
                            0, 0, a.sub_lot, SYSDATE,
                            USER, SYSDATE, USER,
                            'T', 'N', a.LOCATION,
                            a.conversion_rate, a.curr_val, a.unit_price,
                            a.unit_price * a.ship_qty,
                            ROUND (  a.unit_price
                                   * a.ship_qty
                                   * NVL (a.conversion_rate, 1)
                                  ),
                            'SF'
                           );

               IF t1.v_type = 'I'
               THEN
                  oracle_itfc.update_pass_wh_flag (a.ID, 'Y');
               END IF;
            END;
         END LOOP;

         IF MOD (v_cnt, commit_cnt) = 0
         THEN
            DBMS_STANDARD.COMMIT;
         END IF;
      END LOOP;

      DBMS_STANDARD.COMMIT;
   END;

--===========================================
   PROCEDURE rma_distribution (a_beg DATE, a_end DATE)
   IS
      CURSOR r_ship
      IS
         SELECT org_id, ID, packing_no, so_no, packing_line, tr_type,
                tr_code, order_item, unit_price, curr_val, sub_lot,
                shipment_date, seq, ship_qty, bnd_flag, cust_no,
                shipto_customer_id, line_ship_to, LOCATION, pass_gib,
                pass_wc, conversion_rate
           FROM gib_dis_rma_view
          WHERE TRUNC (shipment_date) BETWEEN TRUNC (a_beg) AND TRUNC (a_end)
            AND pass_wc = 'N'
            AND order_item IN (SELECT prt_no
                                 FROM bnd_prtmst
                                WHERE bnd_prtmst.prt_no = order_item)
            AND (shipto_customer_id, LOCATION) IN (
                                        SELECT head_custs_code, NAME
                                          FROM bnd_custs
                                         WHERE NVL (ship_center_flag, 'N') =
                                                                           'Y');

      v_cnt   NUMBER        := 0;
      v_d2    VARCHAR2 (30);
      v_d3    VARCHAR2 (30);

      CURSOR c_import_account
      IS
         SELECT 'I' v_type
           FROM DUAL
         UNION ALL
         SELECT 'O' v_type
           FROM bnd_parameter
          WHERE ID = 1134 AND VALUE = 'IMPORT';
   BEGIN
      FOR a IN r_ship
      LOOP
         v_cnt := v_cnt + 1;
         v_d2 := get_slip_no ('D2', SYSDATE, 'Y');
         v_d3 := get_slip_no ('D3', SYSDATE, 'Y');

         FOR t1 IN c_import_account
         LOOP
            BEGIN
               INSERT INTO bnd_dis_temp
                           (txn_id, org_id, so_no,
                            cust_no, shipment_date, ship_qty,
                            order_item, prod_code,
                            tran_code, packing_no,
                            packing_line, ship_txn_id, ship_to,
                            unit_price,
                            application_no_temp,
                            application_no_wh, shipping_center_code,
                            net_weight, gross_weight, cust_lot, maint_date,
                            maint_user, create_date, create_user,
                            record_type, tran_flag, ship_to_desc,
                            conversion_rate, curr_code, org_unit_price,
                            org_dis_amt,
                            dis_amt,
                            tran_type
                           )
                    VALUES (bnd_dis_itfc_seq.NEXTVAL, a.org_id, a.so_no,
                            a.cust_no, a.shipment_date, a.ship_qty,
                            a.order_item, a.order_item,
                            NVL (t1.v_type, a.tr_type), a.packing_no,
                            a.packing_line, a.ID, a.line_ship_to,
                            a.unit_price * NVL (a.conversion_rate, 1),
                            DECODE (t1.v_type, 'I', v_d2, 'O', v_d3),
                            DECODE (t1.v_type, 'I', v_d3, 'O', v_d2), '1',
                            0, 0, a.sub_lot, SYSDATE,
                            USER, SYSDATE, USER,
                            'T', 'N', a.LOCATION,
                            a.conversion_rate, a.curr_val, a.unit_price,
                            a.unit_price * a.ship_qty,
                              a.unit_price
                            * a.ship_qty
                            * NVL (a.conversion_rate, 1),
                            'RM'
                           );

               IF t1.v_type = 'I'
               THEN
                  oracle_itfc.update_pass_rma_flag (a.ID, 'Y');
               END IF;
            END;
         END LOOP;

         IF MOD (v_cnt, commit_cnt) = 0
         THEN
            DBMS_STANDARD.COMMIT;
         END IF;
      END LOOP;

      DBMS_STANDARD.COMMIT;
   END;

---=========================================
   PROCEDURE rev_distribution (a_beg DATE, a_end DATE)
   IS
      CURSOR r_ship
      IS
         SELECT ship_txn_id ID
           FROM bnd_dis_temp
          WHERE TRUNC (shipment_date) BETWEEN TRUNC (a_beg) AND TRUNC (a_end)
            AND tran_flag <> 'Y';
   BEGIN
      FOR a IN r_ship
      LOOP
         oracle_itfc.update_pass_wh_flag (a.ID, 'N');
      END LOOP;

      DBMS_STANDARD.COMMIT;
   END;

---=========================================
  procedure imp_wo is
  begin
   -- select itfc_seq_s.nextval into v_seq from dual;
    delete bnd_woio_temp_x ;--where seq_id <> v_seq;
    insert into bnd_woio_temp_x
      select '1' v_seq,
             txn_id,
             wo_no wo_no,
             wo_date,
             W.VENDOR_CODE vendor_code,
             W.fg_prt_no FG_PRT_nO,
             D.APPR_QTY plan_qty,
             tran_type,
             prt_no,
             tran_qty,
             qty_loss,
             undo_sf,
             qty_sc,
             tran_date,
             slip_no,
             slip_line,
             D.DOCU_NO app_no,
             null remark,
             'N' pass_flag,
             '' rls_no,
             MOVEN_TYPE
        --from bnd_woio_temp_v;
        from BND_WOIO_VIEW W ,BND_WO_DOCU D
       WHERE W.VENDOR_CODE = D.VENDOR_CODE
         AND W.fg_prt_no = D.FG_PRT_NO;
--         AND W.WO_NO = D.DOCU_NO;
       --where trim(wo_no) is not null;
    commit;
  end;
END;
/

