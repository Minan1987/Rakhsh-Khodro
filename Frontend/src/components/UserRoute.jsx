import React from "react";
import { Navigate } from "react-router-dom";

const UserRoute = ({ children }) => {
  const token = localStorage.getItem("adminToken");
  const role = localStorage.getItem("adminRole");

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  if (role === "Admin") {
    return <Navigate to="/admin" replace />;
  }

  if (role !== "User") {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default UserRoute;