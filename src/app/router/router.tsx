/**
 * Route table (hash router — safe for Tauri's custom protocol).
 * `handle.crumb` strings feed the breadcrumb trail; titles are Persian-only.
 */

import { createHashRouter } from "react-router-dom";
import type { RouteObject } from "react-router-dom";
import { RootLayout } from "@/layouts/root-layout";
import { RouteErrorPage } from "@/components/common/route-error";
import { DashboardPage } from "@/features/dashboard/pages/dashboard-page";
import { ContractsListPage } from "@/features/contracts/pages/contracts-list-page";
import { ContractCreatePage } from "@/features/contracts/pages/contract-create-page";
import { ContractDetailPage } from "@/features/contracts/pages/contract-detail-page";
import { PeoplePage } from "@/features/people/pages/people-page";
import { VehiclesPage } from "@/features/vehicles/pages/vehicles-page";
import { NotFoundPage } from "@/components/common/not-found-page";

export const routes: RouteObject[] = [
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        index: true,
        element: <DashboardPage />,
        handle: { crumb: "داشبورد" },
      },
      {
        path: "contracts",
        handle: { crumb: "قراردادها" },
        children: [
          { index: true, element: <ContractsListPage /> },
          {
            path: "new",
            element: <ContractCreatePage />,
            handle: { crumb: "ثبت قرارداد جدید" },
          },
          {
            path: ":id",
            element: <ContractDetailPage />,
            handle: { crumb: "جزئیات قرارداد" },
          },
        ],
      },
      {
        path: "people",
        element: <PeoplePage />,
        handle: { crumb: "اشخاص" },
      },
      {
        path: "vehicles",
        element: <VehiclesPage />,
        handle: { crumb: "وسایل نقلیه" },
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

export const router = createHashRouter(routes);
