const API_URL =
  import.meta.env.VITE_API_URL ||
  (
    window.location.hostname === "localhost"
      ? "http://localhost:5272"
      : "https://api.rakhshkhodropars.com"
  );

// =====================================================
// Resolve Blog Admin Token
//
// Main Admin gets priority when an Admin session exists.
// Otherwise use the dedicated Blog Admin / BlogEditor session.
// =====================================================

export const getBlogAdminToken = () => {
  const adminToken =
    localStorage.getItem(
      "adminToken"
    );

  const adminRole =
    localStorage.getItem(
      "adminRole"
    );

  if (
    adminToken &&
    adminRole === "Admin"
  ) {
    return adminToken;
  }

  const blogToken =
    localStorage.getItem(
      "blogAdminToken"
    );

  const blogRole =
    localStorage.getItem(
      "blogAdminRole"
    );

  if (
    blogToken &&
    (
      blogRole === "Admin" ||
      blogRole === "BlogEditor"
    )
  ) {
    return blogToken;
  }

  return null;
};

export const getBlogAdminRole = () => {
  const adminToken =
    localStorage.getItem(
      "adminToken"
    );

  const adminRole =
    localStorage.getItem(
      "adminRole"
    );

  if (
    adminToken &&
    adminRole === "Admin"
  ) {
    return "Admin";
  }

  const blogToken =
    localStorage.getItem(
      "blogAdminToken"
    );

  const blogRole =
    localStorage.getItem(
      "blogAdminRole"
    );

  if (
    blogToken &&
    (
      blogRole === "Admin" ||
      blogRole === "BlogEditor"
    )
  ) {
    return blogRole;
  }

  return null;
};

export const blogAdminFetch =
  async (
    path,
    options = {}
  ) => {
    const token =
      getBlogAdminToken();

    if (!token) {
      const error =
        new Error(
          "نشست مدیریت وبلاگ معتبر نیست. دوباره وارد شوید."
        );

      error.status = 401;
      throw error;
    }

    const headers =
      new Headers(
        options.headers || {}
      );

    if (
      !(options.body instanceof FormData) &&
      !headers.has(
        "Content-Type"
      )
    ) {
      headers.set(
        "Content-Type",
        "application/json"
      );
    }

    headers.set(
      "Authorization",
      `Bearer ${token}`
    );

    const response =
      await fetch(
        `${API_URL}${path}`,
        {
          ...options,
          headers,
        }
      );

    const data =
      await response
        .json()
        .catch(
          () => null
        );

    if (!response.ok) {
      let message =
        data?.message ||
        "خطایی در ارتباط با سرور رخ داد.";

      if (
        response.status === 401
      ) {
        message =
          "نشست شما منقضی شده است. دوباره وارد شوید.";
      }

      if (
        response.status === 403
      ) {
        message =
          "این حساب اجازه دسترسی به مدیریت وبلاگ را ندارد.";
      }

      const error =
        new Error(message);

      error.status =
        response.status;

      throw error;
    }

    return data;
  };

export const publicBlogFetch =
  async (
    path,
    options = {}
  ) => {
    const response =
      await fetch(
        `${API_URL}${path}`,
        options
      );

    const data =
      await response
        .json()
        .catch(
          () => null
        );

    if (!response.ok) {
      throw new Error(
        data?.message ||
          "خطایی در ارتباط با سرور رخ داد."
      );
    }

    return data;
  };

export { API_URL };
