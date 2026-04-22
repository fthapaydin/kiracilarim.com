import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../../hooks";

export default function PublicLayout() {
    const { isAuthenticated } = useAppSelector(state => state.auth);

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}