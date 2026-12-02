import React from "react";
import {
  Navigate,
  useLocation,
} from "react-router-dom";

const BlogAdminRoute = ({
  children,
}) => {
  const location =
    useLocation();

  const blogToken =
    localStorage.getItem(
      "blogAdminToken"
    );

  const blogRole =
    localStorage.getItem(
      "blogAdminRole"
    );

  const adminToken =
    localStorage.getItem(
      "adminToken"
    );

  const adminRole =
    localStorage.getItem(
      "adminRole"
    );

  const hasBlogSession =
    Boolean(blogToken) &&
    (
      blogRole === "Admin" ||
      blogRole === "BlogEditor"
    );

  // Main Admin JWT is also valid for BlogAdmin policy.
  // This lets an Admin enter the blog panel from /admin
  // without logging in a second time.
  const hasMainAdminSession =
    Boolean(adminToken) &&
    adminRole === "Admin";

  if (
    !hasBlogSession &&
    !hasMainAdminSession
  ) {
    return (
      <Navigate
        to="/blog-admin/login"
        replace
        state={{
          from:
            location.pathname,
        }}
      />
    );
  }

  return children;
};

export default BlogAdminRoute;
