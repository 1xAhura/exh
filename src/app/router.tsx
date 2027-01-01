import { HashRouter, Route, Routes } from "react-router-dom";
import { AppLayout } from "@/layouts/app-layout";
import { DashboardPage } from "@/features/dashboard/dashboard-page";
import { ContractsPage } from "@/features/contracts/contracts-page";
import { NewContractPage } from "@/features/contracts/new-contract-page";
import { ContractDetailPage } from "@/features/contracts/contract-detail-page";
import { PaymentsPage } from "@/features/payments/payments-page";
import { OperatingExpensesPage } from "@/features/operating-expenses/operating-expenses-page";
import { PeoplePage } from "@/features/people/people-page";
import { VehiclesPage } from "@/features/vehicles/vehicles-page";
import { InventoryReportPage } from "@/features/reports/inventory-report-page";
import { ExpensesReportPage } from "@/features/reports/expenses-report-page";
import { CommissionsReportPage } from "@/features/reports/commissions-report-page";
import { NotFoundPage } from "@/app/not-found-page";

/**
 * HashRouter keeps deep links working inside the Tauri webview, which serves
 * a single index.html and has no server-side route fallback.
 */
export function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="contracts" element={<ContractsPage />} />
          <Route path="contracts/new" element={<NewContractPage />} />
          <Route path="contracts/:id" element={<ContractDetailPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="expenses" element={<OperatingExpensesPage />} />
          <Route path="people" element={<PeoplePage />} />
          <Route path="vehicles" element={<VehiclesPage />} />
          <Route path="reports/inventory" element={<InventoryReportPage />} />
          <Route path="reports/expenses" element={<ExpensesReportPage />} />
          <Route path="reports/commissions" element={<CommissionsReportPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
