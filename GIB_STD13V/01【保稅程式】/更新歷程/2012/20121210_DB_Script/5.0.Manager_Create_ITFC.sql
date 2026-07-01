drop synonym Itfc_Vendor_v;
create synonym Itfc_Vendor_v for orauser_std11v.ora_vendor_itfc;

drop synonym Itfc_customer_v;
create synonym Itfc_customer_v for orauser_std11v.ora_customer_itfc;

drop synonym Itfc_txn_v;
create synonym Itfc_txn_v for orauser_std11v.ora_txn_itfc;

select * from  Itfc_txn_v;