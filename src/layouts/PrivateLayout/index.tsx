import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../../hooks";

export default function PrivateLayout() {
    const { isAuthenticated } = useAppSelector(state => state.auth);

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}