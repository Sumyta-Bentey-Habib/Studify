import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/authcontext/AuthContext";
import Loading from "../components/common/Loading";
import { getDashboardPathForRole, normalizeRole } from "../utils/utils";

const expandAllowedRoles = (allowed) => {
  const list = (Array.isArray(allowed) ? allowed : [allowed]).map(normalizeRole);
  if (list.includes("mentor") && !list.includes("tutor")) list.push("tutor");
  if (list.includes("tutor") && !list.includes("mentor")) list.push("mentor");
  return list;
};

const PrivateRoute = ({ children, requiredRole, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loading />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const targetRoles = allowedRoles || requiredRole;
  if (targetRoles) {
    const userRole = normalizeRole(user.role);
    const permitted = expandAllowedRoles(targetRoles);
    if (!permitted.includes(userRole)) {
      return <Navigate to={getDashboardPathForRole(userRole)} replace />;
    }
  }

  return children;
};

export default PrivateRoute;
