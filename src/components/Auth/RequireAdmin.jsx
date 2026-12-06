import { Navigate, useLocation } from "react-router-dom";

export default function RequireAdmin({ isAuthenticated, isAdmin, authLoading, children }) {
  const location = useLocation();

  if (authLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}
