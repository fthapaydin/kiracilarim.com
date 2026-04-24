import { Suspense, lazy } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import Root from "./root";
import { PATHS } from "./paths";

// Lazy loading pages
const HomePage = lazy(() => import("@/pages/home"));
const TenantsPage = lazy(() => import("@/pages/tenants"));
const LoginPage = lazy(() => import("@/pages/login"));
const RegisterPage = lazy(() => import("@/pages/register"));
const ForgotPasswordPage = lazy(() => import("@/pages/forgot-password"));
const PrivateLayout = lazy(() => import("@/layouts/PrivateLayout"));
const PublicLayout = lazy(() => import("@/layouts/PublicLayout"));

import PageLoader from "@/components/PageLoader";

export const router = createBrowserRouter([
    {
        path: PATHS.ROOT,
        element: (
            <Suspense fallback={<PageLoader />}>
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
                    }
                ]
            },
            {
                path: PATHS.NOT_FOUND,
                element: <Navigate to={PATHS.ROOT} replace />
            }
        ]
    }
]);