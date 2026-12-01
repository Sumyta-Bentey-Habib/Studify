import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../contexts/authcontext/AuthContext";
import { getDashboardPathForRole } from "../../utils/utils";

const DashboardIndex = () => {
  const { user } = useAuth();
  return <Navigate to={getDashboardPathForRole(user?.role)} replace />;
};

export default DashboardIndex;
