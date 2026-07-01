import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/Layout";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { PeriodSettingPage } from "./pages/PeriodSettingPage";
import { SystemParamPage } from "./pages/SystemParamPage";
import { DepositAppPage } from "./pages/DepositAppPage";
import { DepositTransferPage } from "./pages/DepositTransferPage";
import { DepositTransferDetailPage } from "./pages/DepositTransferDetailPage";
import { DepositReportPage } from "./pages/DepositReportPage";
import { BegPage } from "./pages/BegPage";
import { TxnPage } from "./pages/TxnPage";
import { ApuPage } from "./pages/ApuPage";
import { SettlementPage } from "./pages/SettlementPage";
import { BomPage } from "./pages/BomPage";
import { ExportTxnPage } from "./pages/ExportTxnPage";
import { ImportTxnPage } from "./pages/ImportTxnPage";
import { IepTxnPage } from "./pages/IepTxnPage";
import { PackagePage } from "./pages/PackagePage";
import { InvoicePage } from "./pages/InvoicePage";
import { MaterialExportPage } from "./pages/MaterialExportPage";
import { MaterialProductPage } from "./pages/MaterialProductPage";
import { MaterialTrxPage } from "./pages/MaterialTrxPage";
import { MachineInfoPage } from "./pages/MachineInfoPage";
import { MachineChangePage } from "./pages/MachineChangePage";
import { MachineScrapPage } from "./pages/MachineScrapPage";
import { ReleasePage } from "./pages/ReleasePage";
import { ReleaseApprovalPage } from "./pages/ReleaseApprovalPage";
import { OutDocuPage } from "./pages/OutDocuPage";
import { ReasonPage } from "./pages/ReasonPage";
import { OutDocuAppPage } from "./pages/OutDocuAppPage";
import { OutKitPage } from "./pages/OutKitPage";
import { FunPermissionPage } from "./pages/FunPermissionPage";
import { SchemaPage } from "./pages/SchemaPage";
import { DataCopyPage } from "./pages/DataCopyPage";
import { SubmitJobPage } from "./pages/SubmitJobPage";
import { MessagePage } from "./pages/MessagePage";
import { PrintPage } from "./pages/PrintPage";
import { ParamPage } from "./pages/ParamPage";
import { CustomerPage } from "./pages/CustomerPage";
import { DeptPage } from "./pages/DeptPage";
import { CurrencyPage } from "./pages/CurrencyPage";
import { PcmPage } from "./pages/PcmPage";

import { FcqPage } from "./pages/FcqPage";
import { TaxPage } from "./pages/TaxPage";
import { BomCqPage } from "./pages/BomCqPage";
import { BomAiPage } from "./pages/BomAiPage";
import { EndPage } from "./pages/EndPage";
import { BmuPage } from "./pages/BmuPage";
import { DadPage } from "./pages/DadPage";
import { MacBegPage } from "./pages/MacBegPage";
import { MsmPage } from "./pages/MsmPage";
import { MscPage } from "./pages/MscPage";
import { MtsPage } from "./pages/MtsPage";
import { RlscPage } from "./pages/RlscPage";
import { RlspPage } from "./pages/RlspPage";
import { RlsqPage } from "./pages/RlsqPage";
import { RlaqPage } from "./pages/RlaqPage";
import { StubPage } from "./components/StubPage";
import { menuGroups } from "./data/menu";

function isAuthenticated(): boolean {
  return !!localStorage.getItem("gib-user");
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  return isAuthenticated() ? <>{children}</> : <Navigate to="/login" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="dis-prd" element={<PeriodSettingPage />} />
          <Route path="dis-dpa" element={<DepositAppPage />} />
          <Route path="dis-dtr" element={<DepositTransferPage />} />
          <Route path="dis-dtrp" element={<DepositTransferDetailPage />} />
          <Route path="dis-spf020" element={<DepositReportPage />} />
          <Route path="std-para" element={<SystemParamPage />} />
          <Route path="gib-beg" element={<BegPage />} />
          <Route path="gib-txn" element={<TxnPage />} />
          <Route path="gib-apu" element={<ApuPage />} />
          <Route path="gib-clv" element={<SettlementPage />} />
          <Route path="gib-bom" element={<BomPage />} />
          <Route path="gib-bom-ai" element={<BomAiPage />} />
          <Route path="iep-etxn" element={<ExportTxnPage />} />
          <Route path="iep-itxn" element={<ImportTxnPage />} />
          <Route path="iep-txn" element={<IepTxnPage />} />
          <Route path="iep-pkg" element={<PackagePage />} />
          <Route path="iep-inv" element={<InvoicePage />} />
          <Route path="iep-mex" element={<MaterialExportPage />} />
          <Route path="iep-mprd" element={<MaterialProductPage />} />
          <Route path="iep-mtrx" element={<MaterialTrxPage />} />
          <Route path="mac-mci" element={<MachineInfoPage />} />
          <Route path="mac-mhq" element={<MachineChangePage />} />
          <Route path="mac-mlv" element={<MachineScrapPage />} />
          <Route path="rls-rls" element={<ReleasePage />} />
          <Route path="rls-rla" element={<ReleaseApprovalPage />} />
          <Route path="out-docu" element={<OutDocuPage />} />
          <Route path="out-docu-app" element={<OutDocuAppPage />} />
          <Route path="out-kit" element={<OutKitPage />} />
          <Route path="ssc-sfun" element={<FunPermissionPage />} />
          <Route path="ssc-schema" element={<SchemaPage />} />
          <Route path="ssc-copy" element={<DataCopyPage />} />
          <Route path="gib-submit-job" element={<SubmitJobPage />} />
          <Route path="gib-message" element={<MessagePage />} />
          <Route path="gib-prt" element={<PrintPage />} />
          <Route path="gib-prm" element={<ParamPage />} />
          <Route path="gib-cus" element={<CustomerPage />} />
          <Route path="gib-dpt" element={<DeptPage />} />
          <Route path="gib-cur" element={<CurrencyPage />} />
          <Route path="gib-pcm" element={<PcmPage />} />
          <Route path="gib-rsn" element={<ReasonPage />} />

          <Route path="gib-fcq" element={<FcqPage />} />
          <Route path="gib-tax" element={<TaxPage />} />
          <Route path="gib-bom-cq" element={<BomCqPage />} />
          <Route path="gib-end" element={<EndPage />} />
          <Route path="gib-bmu" element={<BmuPage />} />
          <Route path="gib-dad" element={<DadPage />} />
          <Route path="mac-beg" element={<MacBegPage />} />
          <Route path="mac-msm" element={<MsmPage />} />
          <Route path="mac-msc" element={<MscPage />} />
          <Route path="mac-mts" element={<MtsPage />} />
          <Route path="rls-rlsc" element={<RlscPage />} />
          <Route path="rls-rlsp" element={<RlspPage />} />
          <Route path="rls-rlsq" element={<RlsqPage />} />
          <Route path="rls-rlaq" element={<RlaqPage />} />
          {menuGroups.flatMap((group) =>
            group.items
              .filter((item) =>
                item.path !== "/" &&
                item.path !== "/dis-prd" &&
                item.path !== "/dis-dpa" &&
                item.path !== "/dis-dtr" &&
                item.path !== "/dis-dtrp" &&
                item.path !== "/dis-spf020" &&
                item.path !== "/std-para" &&
                item.path !== "/gib-beg" &&
                item.path !== "/gib-txn" &&
                item.path !== "/gib-apu" &&
                item.path !== "/gib-clv" &&
                item.path !== "/gib-bom" &&
                item.path !== "/gib-bom-ai" &&
                item.path !== "/iep-etxn" &&
                item.path !== "/iep-itxn" &&
                item.path !== "/iep-txn" &&
                item.path !== "/iep-pkg" &&
                item.path !== "/iep-inv" &&
                item.path !== "/iep-mex" &&
                item.path !== "/iep-mprd" &&
                item.path !== "/iep-mtrx" &&
                item.path !== "/mac-mci" &&
                item.path !== "/mac-mhq" &&
                item.path !== "/mac-mlv" &&
                item.path !== "/rls-rls" &&
                item.path !== "/rls-rla" &&
                item.path !== "/out-docu" &&
                item.path !== "/out-docu-app" &&
                item.path !== "/out-kit" &&
                item.path !== "/ssc-sfun" &&
                item.path !== "/ssc-schema" &&
                item.path !== "/ssc-copy" &&
                item.path !== "/gib-submit-job" &&
                item.path !== "/gib-message" &&
                item.path !== "/gib-prt" &&
                item.path !== "/gib-prm" &&
                item.path !== "/gib-cus" &&
                item.path !== "/gib-dpt" &&
                item.path !== "/gib-cur" &&
                item.path !== "/gib-pcm" &&
                item.path !== "/gib-rsn" &&
                item.path !== "/gib-fcq" &&
                item.path !== "/gib-tax" &&
                item.path !== "/gib-bom-cq" &&
                item.path !== "/gib-end" &&
                item.path !== "/gib-bmu" &&
                item.path !== "/gib-dad" &&
                item.path !== "/mac-beg" &&
                item.path !== "/mac-msm" &&
                item.path !== "/mac-msc" &&
                item.path !== "/mac-mts" &&
                item.path !== "/rls-rlsc" &&
                item.path !== "/rls-rlsp" &&
                item.path !== "/rls-rlsq" &&
                item.path !== "/rls-rlaq"
              )
              .map((item) => (
                <Route
                  key={item.id}
                  path={item.path.replace("/", "")}
                  element={
                    <StubPage title={item.label} formId={item.id.toUpperCase()} />
                  }
                />
              ))
          )}
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
