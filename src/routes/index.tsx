import { Suspense, lazy } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import Root from "./root";
import RouteError from "./error";
import { PATHS } from "./paths";

// Lazy loading pages
const HomePage = lazy(() => import("@/pages/home"));
const TenantsPage = lazy(() => import("@/pages/tenants"));
const TenantDetailPage = lazy(() => import("@/pages/tenant-detail"));
const PropertiesPage = lazy(() => import("@/pages/properties"));
const ExpensesPage = lazy(() => import("@/pages/expenses"));
const DuesPage = lazy(() => import("@/pages/dues"));
const TenantModePage = lazy(() => import("@/pages/tenant-mode"));
const LoginPage = lazy(() => import("@/pages/login"));
const RegisterPage = lazy(() => import("@/pages/register"));
const ForgotPasswordPage = lazy(() => import("@/pages/forgot-password"));
const SubscriptionPage = lazy(() => import("@/pages/subscription"));
const OrdersPage = lazy(() => import("@/pages/orders"));
const SupportPage = lazy(() => import("@/pages/support"));
const TicketDetailPage = lazy(() => import("@/pages/support/TicketDetail"));
const NotificationsPage = lazy(() => import("@/pages/notifications"));
const RentIncreasePage = lazy(() => import("@/pages/tools/RentIncreasePage"));
const ReceiptPage = lazy(() => import("@/pages/tools/ReceiptPage"));
const SettingsPage = lazy(() => import("@/pages/settings"));
const PrivateLayout = lazy(() => import("@/layouts/PrivateLayout"));
const PublicLayout = lazy(() => import("@/layouts/PublicLayout"));

export const router = createBrowserRouter([
    {
        path: PATHS.ROOT,
        errorElement: <RouteError />,
        element: (
            <Suspense fallback={null}>
                <Root />
            </Suspense>
        ),
        children: [
            {
                element: <PrivateLayout />,
                children: [
                    {
                        path: PATHS.HOME,
                        element: <TenantsPage />
                    },
                    {
                        path: PATHS.REPORTS,
                        element: <HomePage />
                    },
                    {
                        path: PATHS.TENANTS,
                        element: <TenantsPage />
                    },
                    {
                        path: PATHS.TENANT_DETAIL,
                        element: <TenantDetailPage />
                    },
                    {
                        path: PATHS.PROPERTIES,
                        element: <PropertiesPage />
                    },
                    {
                        path: PATHS.EXPENSES,
                        element: <ExpensesPage />
                    },
                    {
                        path: PATHS.DUES,
                        element: <DuesPage />
                    },
                    {
                        path: PATHS.TENANT_MODE,
                        element: <TenantModePage />
                    },
                    {
                        path: PATHS.SUBSCRIPTION,
                        element: <SubscriptionPage />
                    },
                    {
                        // Plans are bought in the mobile app now; the old IBAN checkout is closed.
                        path: PATHS.CHECKOUT,
                        element: <Navigate to={PATHS.SUBSCRIPTION} replace />
                    },
                    {
                        path: PATHS.ORDERS,
                        element: <OrdersPage />
                    },
                    {
                        path: PATHS.SUPPORT,
                        element: <SupportPage />
                    },
                    {
                        path: PATHS.SUPPORT_DETAIL,
                        element: <TicketDetailPage />
                    },
                    {
                        path: PATHS.NOTIFICATIONS,
                        element: <NotificationsPage />
                    },
                    {
                        path: PATHS.SETTINGS,
                        element: <SettingsPage />
                    }
                ]
            },
            {
                element: <PublicLayout />,
                children: [
                    {
                        path: PATHS.LOGIN,
                        element: <LoginPage />
                    },
                    {
                        path: PATHS.REGISTER,
                        element: <RegisterPage />
                    },
                    {
                        path: PATHS.FORGOT_PASSWORD,
                        element: <ForgotPasswordPage />
                    },
                    {
                        // The landing page is "/" for signed-out visitors (PrivateLayout).
                        path: PATHS.LANDING,
                        element: <Navigate to={PATHS.HOME} replace />
                    }
                ]
            },
            {
                path: PATHS.RENT_INCREASE,
                element: <RentIncreasePage />
            },
            {
                path: PATHS.RECEIPT,
                element: <ReceiptPage />
            },
            {
                path: PATHS.NOT_FOUND,
                element: <Navigate to={PATHS.ROOT} replace />
            }
        ]
    }
]);