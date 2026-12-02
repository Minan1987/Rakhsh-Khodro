import React, {
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (
    window.location.hostname === "localhost"
      ? "http://localhost:5272"
      : "https://api.rakhshkhodropars.com"
  );

const emptyCreateForm = {
  username: "",
  password: "",
  role: "User",
  isActive: true,
};

const emptyStats = {
  totalUsers: 0,
  activeUsers: 0,
  inactiveUsers: 0,
  admins: 0,
  normalUsers: 0,
  blogEditors: 0,
};

const emptyPagination = {
  page: 1,
  pageSize: 25,
  totalCount: 0,
  totalPages: 1,
  hasPreviousPage: false,
  hasNextPage: false,
};

const AdminUsers = () => {
  const navigate = useNavigate();

  const [users, setUsers] =
    useState([]);

  const [stats, setStats] =
    useState(emptyStats);

  const [pagination, setPagination] =
    useState(emptyPagination);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [workingId, setWorkingId] =
    useState(null);

  const [creating, setCreating] =
    useState(false);

  const [showCreateForm, setShowCreateForm] =
    useState(false);

  const [createForm, setCreateForm] =
    useState(emptyCreateForm);

  const [passwordUser, setPasswordUser] =
    useState(null);

  const [newPassword, setNewPassword] =
    useState("");

  const [searchInput, setSearchInput] =
    useState("");

  const [appliedSearch, setAppliedSearch] =
    useState("");

  const [roleFilter, setRoleFilter] =
    useState("all");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [page, setPage] =
    useState(1);

  const [pageSize, setPageSize] =
    useState(25);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  // =====================================================
  // Auth
  // =====================================================

  const logout = () => {
    localStorage.removeItem(
      "adminToken"
    );

    localStorage.removeItem(
      "adminUsername"
    );

    localStorage.removeItem(
      "adminRole"
    );

    navigate("/admin/login");
  };

  const getToken = () => {
    const token =
      localStorage.getItem(
        "adminToken"
      );

    if (!token) {
      logout();
      return null;
    }

    return token;
  };

  // =====================================================
  // API Helper
  // =====================================================

  const adminFetch = async (
    path,
    options = {}
  ) => {
    const token = getToken();

    if (!token) {
      throw new Error(
        "توکن ورود موجود نیست."
      );
    }

    const response = await fetch(
      `${API_URL}${path}`,
      {
        ...options,

        headers: {
          ...(options.body
            ? {
                "Content-Type":
                  "application/json",
              }
            : {}),

          Authorization:
            `Bearer ${token}`,

          ...(options.headers || {}),
        },
      }
    );

    if (response.status === 401) {
      logout();

      throw new Error(
        "نشست شما منقضی شده است."
      );
    }

    if (response.status === 403) {
      throw new Error(
        "شما دسترسی Admin ندارید."
      );
    }

    return response;
  };

  // =====================================================
  // Fetch Users
  // GET /api/User/query
  // =====================================================

  const fetchUsers = async (
    isRefresh = false
  ) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const params =
        new URLSearchParams();

      if (appliedSearch) {
        params.set(
          "search",
          appliedSearch
        );
      }

      params.set(
        "role",
        roleFilter
      );

      params.set(
        "status",
        statusFilter
      );

      params.set(
        "page",
        String(page)
      );

      params.set(
        "pageSize",
        String(pageSize)
      );

      const response =
        await adminFetch(
          `/api/User/query?${params.toString()}`
        );

      const data =
        await response
          .json()
          .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "دریافت کاربران ناموفق بود."
        );
      }

      setUsers(
        Array.isArray(
          data?.items
        )
          ? data.items
          : []
      );

      setStats({
        totalUsers:
          Number(
            data?.stats
              ?.totalUsers ?? 0
          ),

        activeUsers:
          Number(
            data?.stats
              ?.activeUsers ?? 0
          ),

        inactiveUsers:
          Number(
            data?.stats
              ?.inactiveUsers ?? 0
          ),

        admins:
          Number(
            data?.stats
              ?.admins ?? 0
          ),

        normalUsers:
          Number(
            data?.stats
              ?.normalUsers ?? 0
          ),

        blogEditors:
          Number(
            data?.stats
              ?.blogEditors ?? 0
          ),
      });

      const nextPagination = {
        page:
          Number(
            data?.pagination
              ?.page ?? page
          ),

        pageSize:
          Number(
            data?.pagination
              ?.pageSize ??
              pageSize
          ),

        totalCount:
          Number(
            data?.pagination
              ?.totalCount ?? 0
          ),

        totalPages:
          Number(
            data?.pagination
              ?.totalPages ?? 1
          ),

        hasPreviousPage:
          Boolean(
            data?.pagination
              ?.hasPreviousPage
          ),

        hasNextPage:
          Boolean(
            data?.pagination
              ?.hasNextPage
          ),
      };

      setPagination(
        nextPagination
      );

      if (
        nextPagination.page !==
        page
      ) {
        setPage(
          nextPagination.page
        );
      }
    } catch (err) {
      console.error(
        "Fetch Users Error:",
        err
      );

      setError(
        err.message ||
          "خطا در دریافت کاربران."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // =====================================================
  // Load On Query Change
  // =====================================================

  useEffect(() => {
    fetchUsers();
  }, [
    appliedSearch,
    roleFilter,
    statusFilter,
    page,
    pageSize,
  ]);

  // =====================================================
  // Search
  // =====================================================

  const handleSearch = (
    event
  ) => {
    event.preventDefault();

    setPage(1);

    setAppliedSearch(
      searchInput.trim()
    );
  };

  const clearSearch = () => {
    setSearchInput("");
    setAppliedSearch("");
    setPage(1);
  };

  const resetFilters = () => {
    setSearchInput("");
    setAppliedSearch("");
    setRoleFilter("all");
    setStatusFilter("all");
    setPage(1);
    setPageSize(25);
  };

  // =====================================================
  // Create User
  // POST /api/User
  // =====================================================

  const handleCreateUser = async (
    event
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const username =
      createForm.username.trim();

    const password =
      createForm.password;

    if (!username) {
      setError(
        "نام کاربری را وارد کنید."
      );
      return;
    }

    if (!password) {
      setError(
        "رمز عبور را وارد کنید."
      );
      return;
    }

    if (password.length < 6) {
      setError(
        "رمز عبور باید حداقل ۶ کاراکتر باشد."
      );
      return;
    }

    try {
      setCreating(true);

      const response =
        await adminFetch(
          "/api/User",
          {
            method: "POST",

            body: JSON.stringify({
              username,
              password,
              role:
                createForm.role,
              isActive:
                createForm.isActive,
            }),
          }
        );

      const data =
        await response
          .json()
          .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "ساخت کاربر ناموفق بود."
        );
      }

      setCreateForm(
        emptyCreateForm
      );

      setShowCreateForm(
        false
      );

      setSuccess(
        "کاربر جدید با موفقیت ساخته شد."
      );

      setPage(1);

      if (page === 1) {
        await fetchUsers(
          true
        );
      }
    } catch (err) {
      console.error(
        "Create User Error:",
        err
      );

      setError(
        err.message ||
          "خطا در ساخت کاربر."
      );
    } finally {
      setCreating(false);
    }
  };

  // =====================================================
  // Change User Role
  // PATCH /api/User/{id}/role
  // =====================================================

  const changeUserRole = async (
    user,
    newRole
  ) => {
    if (user.isCurrentUser) {
      setError(
        "امکان تغییر نقش حساب خودتان وجود ندارد."
      );

      return;
    }

    if (
      user.role === newRole
    ) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      setWorkingId(
        user.id
      );

      const response =
        await adminFetch(
          `/api/User/${user.id}/role`,
          {
            method: "PATCH",

            body:
              JSON.stringify({
                role:
                  newRole,
              }),
          }
        );

      const data =
        await response
          .json()
          .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "تغییر نقش کاربر ناموفق بود."
        );
      }

      setSuccess(
        `نقش ${user.username} به ${newRole} تغییر کرد.`
      );

      await fetchUsers(
        true
      );
    } catch (err) {
      console.error(
        "Change User Role Error:",
        err
      );

      setError(
        err.message ||
          "خطا در تغییر نقش کاربر."
      );
    } finally {
      setWorkingId(null);
    }
  };

  // =====================================================
  // Enable / Disable User
  // PATCH /api/User/{id}/status
  // =====================================================

  const toggleUserStatus = async (
    user
  ) => {
    if (user.isCurrentUser) {
      setError(
        "امکان غیرفعال کردن حساب خودتان وجود ندارد."
      );

      return;
    }

    setError("");
    setSuccess("");

    try {
      setWorkingId(
        user.id
      );

      const response =
        await adminFetch(
          `/api/User/${user.id}/status`,
          {
            method: "PATCH",

            body:
              JSON.stringify({
                isActive:
                  !user.isActive,
              }),
          }
        );

      const data =
        await response
          .json()
          .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "تغییر وضعیت کاربر ناموفق بود."
        );
      }

      setSuccess(
        !user.isActive
          ? "کاربر فعال شد."
          : "کاربر غیرفعال شد."
      );

      await fetchUsers(
        true
      );
    } catch (err) {
      console.error(
        "Toggle User Status Error:",
        err
      );

      setError(
        err.message ||
          "خطا در تغییر وضعیت کاربر."
      );
    } finally {
      setWorkingId(null);
    }
  };

  // =====================================================
  // Change Password
  // PUT /api/User/{id}/password
  // =====================================================

  const changePassword = async (
    event
  ) => {
    event.preventDefault();

    if (!passwordUser) {
      return;
    }

    setError("");
    setSuccess("");

    if (!newPassword) {
      setError(
        "رمز عبور جدید را وارد کنید."
      );

      return;
    }

    if (
      newPassword.length < 6
    ) {
      setError(
        "رمز عبور جدید باید حداقل ۶ کاراکتر باشد."
      );

      return;
    }

    try {
      setWorkingId(
        passwordUser.id
      );

      const response =
        await adminFetch(
          `/api/User/${passwordUser.id}/password`,
          {
            method: "PUT",

            body:
              JSON.stringify({
                newPassword,
              }),
          }
        );

      const data =
        await response
          .json()
          .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "تغییر رمز عبور ناموفق بود."
        );
      }

      const username =
        passwordUser.username;

      setPasswordUser(
        null
      );

      setNewPassword("");

      setSuccess(
        `رمز عبور ${username} با موفقیت تغییر کرد.`
      );
    } catch (err) {
      console.error(
        "Change Password Error:",
        err
      );

      setError(
        err.message ||
          "خطا در تغییر رمز عبور."
      );
    } finally {
      setWorkingId(null);
    }
  };

  // =====================================================
  // Delete User
  // DELETE /api/User/{id}
  // =====================================================

  const deleteUser = async (
    user
  ) => {
    if (user.isCurrentUser) {
      setError(
        "امکان حذف حساب خودتان وجود ندارد."
      );

      return;
    }

    const confirmed =
      window.confirm(
        `آیا از حذف کاربر "${user.username}" مطمئن هستید؟`
      );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      setWorkingId(
        user.id
      );

      const response =
        await adminFetch(
          `/api/User/${user.id}`,
          {
            method: "DELETE",
          }
        );

      const data =
        await response
          .json()
          .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "حذف کاربر ناموفق بود."
        );
      }

      setSuccess(
        "کاربر با موفقیت حذف شد."
      );

      if (
        users.length === 1 &&
        page > 1
      ) {
        setPage(
          (prev) =>
            prev - 1
        );
      } else {
        await fetchUsers(
          true
        );
      }
    } catch (err) {
      console.error(
        "Delete User Error:",
        err
      );

      setError(
        err.message ||
          "خطا در حذف کاربر."
      );
    } finally {
      setWorkingId(null);
    }
  };

  // =====================================================
  // Loading
  // =====================================================

  if (
    loading &&
    users.length === 0
  ) {
    return (
      <main
        dir="rtl"
        className="
          flex
          min-h-screen
          items-center
          justify-center
          bg-[#050505]
          text-white
        "
      >
        <div className="text-center">

          <div
            className="
              mx-auto
              mb-5
              h-10
              w-10
              animate-spin
              rounded-full
              border-2
              border-white/10
              border-t-white
            "
          />

          <p className="text-sm text-white/40">
            در حال دریافت کاربران...
          </p>

        </div>
      </main>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <main
      dir="rtl"
      className="
        min-h-screen
        bg-[#050505]
        px-4
        pb-10
        pt-24
        text-white
        md:px-8
        md:pt-28
      "
    >
      <div className="mx-auto max-w-7xl">

        {/* =================================================
            HEADER
        ================================================= */}

        <div
          className="
            mb-8
            flex
            flex-col
            gap-5
            md:flex-row
            md:items-center
            md:justify-between
          "
        >
          <div>
            <p className="mb-2 text-[11px] tracking-[0.35em] text-white/30">
              RAKHSH KHODRO ADMIN
            </p>

            <h1 className="text-2xl font-bold md:text-3xl">
              مدیریت کاربران
            </h1>

            <p className="mt-2 text-sm text-white/35">
              جستجو، فیلتر، ساخت کاربران و مدیریت سطح دسترسی
            </p>
          </div>

          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              onClick={() =>
                fetchUsers(true)
              }
              disabled={
                refreshing
              }
              className="
                rounded-xl
                border
                border-white/10
                bg-white/[0.04]
                px-5
                py-3
                text-sm
                text-white/70
                transition
                hover:bg-white/10
                hover:text-white
                disabled:opacity-40
              "
            >
              {refreshing
                ? "در حال بروزرسانی..."
                : "بروزرسانی"}
            </button>

            <button
              type="button"
              onClick={() =>
                navigate("/admin")
              }
              className="
                rounded-xl
                border
                border-white/10
                bg-white/[0.04]
                px-5
                py-3
                text-sm
                text-white/70
                transition
                hover:bg-white/10
                hover:text-white
              "
            >
              بازگشت
            </button>

            <button
              type="button"
              onClick={() => {
                setShowCreateForm(
                  (prev) =>
                    !prev
                );

                setError("");
                setSuccess("");
              }}
              className="
                rounded-xl
                bg-white
                px-5
                py-3
                text-sm
                font-semibold
                text-black
                transition
                hover:bg-white/90
              "
            >
              + کاربر جدید
            </button>

          </div>
        </div>

        {/* =================================================
            ALERTS
        ================================================= */}

        {error && (
          <div
            className="
              mb-6
              rounded-2xl
              border
              border-red-500/20
              bg-red-500/10
              px-5
              py-4
              text-sm
              text-red-300
            "
          >
            {error}
          </div>
        )}

        {success && (
          <div
            className="
              mb-6
              rounded-2xl
              border
              border-green-500/20
              bg-green-500/10
              px-5
              py-4
              text-sm
              text-green-300
            "
          >
            {success}
          </div>
        )}

        {/* =================================================
            STATS
        ================================================= */}

        <section
          className="
            mb-6
            grid
            gap-4
            sm:grid-cols-2
            lg:grid-cols-3
            xl:grid-cols-6
          "
        >
          <StatCard
            title="کل کاربران"
            value={
              stats.totalUsers
            }
          />

          <StatCard
            title="User"
            value={
              stats.normalUsers
            }
          />

          <StatCard
            title="BlogEditor"
            value={
              stats.blogEditors
            }
          />

          <StatCard
            title="Admin"
            value={
              stats.admins
            }
          />

          <StatCard
            title="فعال"
            value={
              stats.activeUsers
            }
          />

          <StatCard
            title="غیرفعال"
            value={
              stats.inactiveUsers
            }
          />
        </section>

        {/* =================================================
            CREATE USER
        ================================================= */}

        {showCreateForm && (
          <section
            className="
              mb-6
              rounded-3xl
              border
              border-white/10
              bg-white/[0.03]
              p-5
              md:p-7
            "
          >
            <div className="mb-6">
              <h2 className="text-lg font-bold">
                ساخت کاربر جدید
              </h2>

              <p className="mt-1 text-xs text-white/30">
                سطح دسترسی را مشخص کنید: User برای کاربر عادی، BlogEditor فقط برای مدیریت وبلاگ و Admin برای دسترسی کامل.
              </p>
            </div>

            <form
              onSubmit={
                handleCreateUser
              }
            >
              <div className="grid gap-5 md:grid-cols-3">

                <TextInput
                  label="نام کاربری"
                  value={
                    createForm.username
                  }
                  onChange={(event) =>
                    setCreateForm(
                      (prev) => ({
                        ...prev,

                        username:
                          event.target
                            .value,
                      })
                    )
                  }
                  placeholder="مثلاً nima"
                />

                <PasswordInput
                  label="رمز عبور"
                  value={
                    createForm.password
                  }
                  onChange={(event) =>
                    setCreateForm(
                      (prev) => ({
                        ...prev,

                        password:
                          event.target
                            .value,
                      })
                    )
                  }
                  placeholder="حداقل ۶ کاراکتر"
                />

                <div>
                  <label className={labelClass}>
                    نقش کاربر
                  </label>

                  <select
                    value={
                      createForm.role
                    }
                    onChange={(event) =>
                      setCreateForm(
                        (prev) => ({
                          ...prev,

                          role:
                            event.target
                              .value,
                        })
                      )
                    }
                    className={
                      inputClass
                    }
                  >
                    <option
                      value="User"
                      className="bg-[#111]"
                    >
                      User
                    </option>

                    <option
                      value="BlogEditor"
                      className="bg-[#111]"
                    >
                      BlogEditor — مدیر وبلاگ
                    </option>

                    <option
                      value="Admin"
                      className="bg-[#111]"
                    >
                      Admin — دسترسی کامل
                    </option>
                  </select>
                </div>

              </div>

              <label
                className="
                  mt-5
                  flex
                  w-fit
                  cursor-pointer
                  items-center
                  gap-3
                  rounded-xl
                  border
                  border-white/10
                  bg-white/[0.025]
                  px-4
                  py-3
                "
              >
                <input
                  type="checkbox"
                  checked={
                    createForm.isActive
                  }
                  onChange={(event) =>
                    setCreateForm(
                      (prev) => ({
                        ...prev,
                        isActive:
                          event.target
                            .checked,
                      })
                    )
                  }
                  className="
                    h-4
                    w-4
                    accent-white
                  "
                />

                <span className="text-sm text-white/60">
                  حساب فعال باشد
                </span>
              </label>

              <div
                className="
                  mt-5
                  flex
                  flex-col
                  gap-3
                  sm:flex-row
                "
              >
                <button
                  type="submit"
                  disabled={
                    creating
                  }
                  className="
                    rounded-xl
                    bg-white
                    px-6
                    py-3
                    text-sm
                    font-semibold
                    text-black
                    transition
                    hover:bg-white/90
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >
                  {creating
                    ? "در حال ساخت..."
                    : "ساخت کاربر"}
                </button>

                <button
                  type="button"
                  disabled={
                    creating
                  }
                  onClick={() => {
                    setShowCreateForm(
                      false
                    );

                    setCreateForm(
                      emptyCreateForm
                    );
                  }}
                  className="
                    rounded-xl
                    border
                    border-white/10
                    bg-white/[0.04]
                    px-6
                    py-3
                    text-sm
                    text-white/60
                    transition
                    hover:bg-white/10
                    disabled:opacity-50
                  "
                >
                  انصراف
                </button>

              </div>
            </form>
          </section>
        )}

        {/* =================================================
            SEARCH + FILTERS
        ================================================= */}

        <section
          className="
            mb-6
            rounded-3xl
            border
            border-white/10
            bg-white/[0.03]
            p-5
            md:p-6
          "
        >
          <form
            onSubmit={
              handleSearch
            }
            className="
              grid
              gap-3
              lg:grid-cols-[1fr_auto_auto_auto]
            "
          >
            <input
              type="text"
              value={
                searchInput
              }
              onChange={(event) =>
                setSearchInput(
                  event.target.value
                )
              }
              placeholder="جستجو با نام کاربری یا ID..."
              className={
                inputClass
              }
            />

            <select
              value={
                roleFilter
              }
              onChange={(event) => {
                setRoleFilter(
                  event.target.value
                );

                setPage(1);
              }}
              className={inputClass}
            >
              <option
                value="all"
                className="bg-[#111]"
              >
                همه نقش‌ها
              </option>

              <option
                value="User"
                className="bg-[#111]"
              >
                User
              </option>

              <option
                value="BlogEditor"
                className="bg-[#111]"
              >
                BlogEditor
              </option>

              <option
                value="Admin"
                className="bg-[#111]"
              >
                Admin
              </option>
            </select>

            <select
              value={
                statusFilter
              }
              onChange={(event) => {
                setStatusFilter(
                  event.target.value
                );

                setPage(1);
              }}
              className={inputClass}
            >
              <option
                value="all"
                className="bg-[#111]"
              >
                همه وضعیت‌ها
              </option>

              <option
                value="active"
                className="bg-[#111]"
              >
                فعال
              </option>

              <option
                value="inactive"
                className="bg-[#111]"
              >
                غیرفعال
              </option>
            </select>

            <button
              type="submit"
              className="
                rounded-xl
                bg-white
                px-6
                py-3
                text-sm
                font-semibold
                text-black
                transition
                hover:bg-white/90
              "
            >
              جستجو
            </button>
          </form>

          <div
            className="
              mt-4
              flex
              flex-wrap
              items-center
              justify-between
              gap-3
            "
          >
            <div
              className="
                flex
                flex-wrap
                items-center
                gap-2
              "
            >
              {(appliedSearch ||
                roleFilter !==
                  "all" ||
                statusFilter !==
                  "all") && (
                <button
                  type="button"
                  onClick={
                    resetFilters
                  }
                  className="
                    rounded-xl
                    border
                    border-white/10
                    bg-white/[0.04]
                    px-4
                    py-2
                    text-xs
                    text-white/60
                    transition
                    hover:bg-white/10
                    hover:text-white
                  "
                >
                  پاک کردن همه فیلترها
                </button>
              )}

              {appliedSearch && (
                <button
                  type="button"
                  onClick={
                    clearSearch
                  }
                  className="
                    rounded-xl
                    border
                    border-white/10
                    px-4
                    py-2
                    text-xs
                    text-white/40
                    transition
                    hover:text-white
                  "
                >
                  حذف جستجو: {appliedSearch}
                </button>
              )}
            </div>

            <div
              className="
                flex
                items-center
                gap-2
                text-xs
                text-white/40
              "
            >
              <span>
                نمایش در هر صفحه:
              </span>

              <select
                value={
                  pageSize
                }
                onChange={(event) => {
                  setPageSize(
                    Number(
                      event.target
                        .value
                    )
                  );

                  setPage(1);
                }}
                className="
                  rounded-lg
                  border
                  border-white/10
                  bg-[#111]
                  px-3
                  py-2
                  text-xs
                  text-white/70
                  outline-none
                "
              >
                <option value={25}>
                  25
                </option>

                <option value={50}>
                  50
                </option>

                <option value={100}>
                  100
                </option>
              </select>
            </div>
          </div>
        </section>

        {/* =================================================
            USERS LIST
        ================================================= */}

        <section
          className="
            overflow-hidden
            rounded-3xl
            border
            border-white/10
            bg-white/[0.03]
          "
        >
          <div
            className="
              flex
              flex-col
              gap-3
              border-b
              border-white/10
              p-5
              sm:flex-row
              sm:items-center
              sm:justify-between
              md:p-7
            "
          >
            <div>
              <h2 className="font-bold">
                کاربران
              </h2>

              <p className="mt-1 text-xs text-white/30">
                {pagination.totalCount} نتیجه
                {" · "}
                صفحه {pagination.page} از {pagination.totalPages}
              </p>
            </div>

            {loading && (
              <span className="text-xs text-white/30">
                در حال دریافت...
              </span>
            )}
          </div>

          {users.length === 0 ? (
            <div
              className="
                px-5
                py-16
                text-center
                text-sm
                text-white/30
              "
            >
              کاربری مطابق جستجو و فیلترها پیدا نشد.
            </div>
          ) : (
            <div className="divide-y divide-white/10">

              {users.map(
                (user) => {
                  const busy =
                    workingId ===
                    user.id;

                  return (
                    <div
                      key={
                        user.id
                      }
                      className={`
                        flex
                        flex-col
                        gap-5
                        p-5
                        transition
                        md:flex-row
                        md:items-center
                        md:justify-between
                        md:p-6

                        ${
                          user.isCurrentUser
                            ? "bg-white/[0.025]"
                            : ""
                        }
                      `}
                    >
                      {/* USER INFO */}

                      <div className="flex items-center gap-4">

                        <div
                          className={`
                            flex
                            h-12
                            w-12
                            flex-shrink-0
                            items-center
                            justify-center
                            rounded-full
                            border
                            text-lg
                            font-bold

                            ${
                              user.isCurrentUser
                                ? "border-white/25 bg-white text-black"
                                : "border-white/10 bg-white/[0.04]"
                            }
                          `}
                        >
                          {user.username
                            ?.charAt(0)
                            ?.toUpperCase()}
                        </div>

                        <div>

                          <div className="flex flex-wrap items-center gap-2">

                            <h3 className="font-semibold">
                              {
                                user.username
                              }
                            </h3>

                            {user.isCurrentUser && (
                              <span
                                className="
                                  rounded-full
                                  bg-white
                                  px-2.5
                                  py-1
                                  text-[10px]
                                  font-semibold
                                  text-black
                                "
                              >
                                حساب شما
                              </span>
                            )}

                            <span
                              className={`
                                rounded-full
                                px-2.5
                                py-1
                                text-[10px]
                                font-medium

                                ${
                                  user.role ===
                                  "Admin"
                                    ? "bg-purple-500/10 text-purple-300"
                                    : user.role ===
                                        "BlogEditor"
                                      ? "bg-amber-500/10 text-amber-300"
                                      : "bg-blue-500/10 text-blue-300"
                                }
                              `}
                            >
                              {
                                user.role
                              }
                            </span>

                            <span
                              className={`
                                rounded-full
                                px-2
                                py-1
                                text-[10px]

                                ${
                                  user.isActive
                                    ? "bg-green-500/10 text-green-300"
                                    : "bg-red-500/10 text-red-300"
                                }
                              `}
                            >
                              {user.isActive
                                ? "فعال"
                                : "غیرفعال"}
                            </span>

                          </div>

                          <p className="mt-2 text-xs text-white/30">
                            ID: {user.id}
                          </p>

                          {user.createdAt && (
                            <p className="mt-1 text-xs text-white/20">
                              ایجاد:{" "}
                              {new Date(
                                user.createdAt
                              ).toLocaleString(
                                "fa-IR"
                              )}
                            </p>
                          )}

                        </div>
                      </div>

                      {/* ACTIONS */}

                      <div
                        className="
                          flex
                          flex-wrap
                          items-center
                          gap-2
                        "
                      >

                        {!user.isCurrentUser ? (
                          <select
                            value={
                              user.role
                            }
                            disabled={
                              busy
                            }
                            onChange={(event) =>
                              changeUserRole(
                                user,
                                event
                                  .target
                                  .value
                              )
                            }
                            className="
                              rounded-xl
                              border
                              border-white/10
                              bg-white/[0.04]
                              px-4
                              py-2.5
                              text-xs
                              text-white/70
                              outline-none
                              transition
                              hover:bg-white/10
                              disabled:cursor-not-allowed
                              disabled:opacity-40
                            "
                          >
                            <option
                              value="User"
                              className="bg-[#111]"
                            >
                              User
                            </option>

                            <option
                              value="BlogEditor"
                              className="bg-[#111]"
                            >
                              BlogEditor
                            </option>

                            <option
                              value="Admin"
                              className="bg-[#111]"
                            >
                              Admin
                            </option>
                          </select>
                        ) : (
                          <div
                            className="
                              rounded-xl
                              border
                              border-white/10
                              bg-white/[0.025]
                              px-4
                              py-2.5
                              text-xs
                              text-white/30
                            "
                          >
                            نقش:{" "}
                            {user.role}
                          </div>
                        )}

                        <button
                          type="button"
                          disabled={
                            busy
                          }
                          onClick={() => {
                            setPasswordUser(
                              user
                            );

                            setNewPassword(
                              ""
                            );

                            setError("");
                            setSuccess("");
                          }}
                          className="
                            rounded-xl
                            border
                            border-white/10
                            bg-white/[0.04]
                            px-4
                            py-2.5
                            text-xs
                            text-white/70
                            transition
                            hover:bg-white/10
                            hover:text-white
                            disabled:opacity-40
                          "
                        >
                          تغییر رمز
                        </button>

                        {!user.isCurrentUser && (
                          <>
                            <button
                              type="button"
                              disabled={
                                busy
                              }
                              onClick={() =>
                                toggleUserStatus(
                                  user
                                )
                              }
                              className={`
                                rounded-xl
                                border
                                px-4
                                py-2.5
                                text-xs
                                transition
                                disabled:opacity-40

                                ${
                                  user.isActive
                                    ? "border-orange-500/20 bg-orange-500/10 text-orange-300 hover:bg-orange-500/20"
                                    : "border-green-500/20 bg-green-500/10 text-green-300 hover:bg-green-500/20"
                                }
                              `}
                            >
                              {busy
                                ? "..."
                                : user.isActive
                                ? "غیرفعال کردن"
                                : "فعال کردن"}
                            </button>

                            <button
                              type="button"
                              disabled={
                                busy
                              }
                              onClick={() =>
                                deleteUser(
                                  user
                                )
                              }
                              className="
                                rounded-xl
                                border
                                border-red-500/20
                                bg-red-500/10
                                px-4
                                py-2.5
                                text-xs
                                text-red-300
                                transition
                                hover:bg-red-500/20
                                disabled:opacity-40
                              "
                            >
                              {busy
                                ? "..."
                                : "حذف"}
                            </button>
                          </>
                        )}

                      </div>
                    </div>
                  );
                }
              )}

            </div>
          )}

          {/* Pagination */}

          <div
            className="
              flex
              flex-col
              gap-4
              border-t
              border-white/10
              p-5
              sm:flex-row
              sm:items-center
              sm:justify-between
              md:p-6
            "
          >
            <p className="text-xs text-white/30">
              {pagination.totalCount === 0
                ? "بدون نتیجه"
                : `نمایش ${
                    (pagination.page - 1) *
                      pagination.pageSize +
                    1
                  } تا ${Math.min(
                    pagination.page *
                      pagination.pageSize,
                    pagination.totalCount
                  )} از ${pagination.totalCount}`}
            </p>

            <div
              className="
                flex
                flex-wrap
                items-center
                gap-2
              "
            >
              <button
                type="button"
                disabled={
                  !pagination
                    .hasPreviousPage ||
                  loading
                }
                onClick={() =>
                  setPage(
                    (prev) =>
                      Math.max(
                        1,
                        prev - 1
                      )
                  )
                }
                className={
                  paginationButtonClass
                }
              >
                قبلی
              </button>

              <span
                className="
                  rounded-xl
                  border
                  border-white/10
                  bg-white/[0.04]
                  px-4
                  py-2.5
                  text-xs
                  text-white/60
                "
              >
                {pagination.page} / {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={
                  !pagination
                    .hasNextPage ||
                  loading
                }
                onClick={() =>
                  setPage(
                    (prev) =>
                      prev + 1
                  )
                }
                className={
                  paginationButtonClass
                }
              >
                بعدی
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* =================================================
          PASSWORD MODAL
      ================================================= */}

      {passwordUser && (
        <div
          className="
            fixed
            inset-0
            z-[80]
            flex
            items-center
            justify-center
            bg-black/75
            px-4
            backdrop-blur-sm
          "
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setPasswordUser(
                null
              );

              setNewPassword("");
            }
          }}
        >
          <div
            className="
              w-full
              max-w-md
              rounded-3xl
              border
              border-white/10
              bg-[#111]
              p-6
              shadow-2xl
            "
          >
            <h2 className="text-lg font-bold">
              تغییر رمز عبور
            </h2>

            <p className="mt-2 text-sm text-white/40">
              کاربر:{" "}

              <span className="text-white">
                {
                  passwordUser.username
                }
              </span>

              {passwordUser.isCurrentUser && (
                <span className="mr-2 text-white/30">
                  (حساب شما)
                </span>
              )}
            </p>

            <form
              onSubmit={
                changePassword
              }
              className="mt-6"
            >
              <PasswordInput
                label="رمز عبور جدید"
                value={
                  newPassword
                }
                onChange={(event) =>
                  setNewPassword(
                    event.target.value
                  )
                }
                placeholder="حداقل ۶ کاراکتر"
              />

              <div className="mt-6 flex gap-3">

                <button
                  type="submit"
                  disabled={
                    workingId ===
                    passwordUser.id
                  }
                  className="
                    flex-1
                    rounded-xl
                    bg-white
                    px-5
                    py-3
                    text-sm
                    font-semibold
                    text-black
                    transition
                    hover:bg-white/90
                    disabled:opacity-50
                  "
                >
                  {workingId ===
                  passwordUser.id
                    ? "در حال ذخیره..."
                    : "ذخیره رمز"}
                </button>

                <button
                  type="button"
                  disabled={
                    workingId ===
                    passwordUser.id
                  }
                  onClick={() => {
                    setPasswordUser(
                      null
                    );

                    setNewPassword(
                      ""
                    );
                  }}
                  className="
                    rounded-xl
                    border
                    border-white/10
                    bg-white/[0.04]
                    px-5
                    py-3
                    text-sm
                    text-white/60
                    transition
                    hover:bg-white/10
                    disabled:opacity-50
                  "
                >
                  انصراف
                </button>

              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

// =====================================================
// Styles
// =====================================================

const labelClass =
  "mb-2 block text-sm text-white/60";

const inputClass = `
  w-full
  rounded-xl
  border
  border-white/10
  bg-white/[0.04]
  px-4
  py-3
  text-sm
  text-white
  outline-none
  transition
  placeholder:text-white/20
  focus:border-white/30
  focus:bg-white/[0.06]
`;

const paginationButtonClass = `
  rounded-xl
  border
  border-white/10
  bg-white/[0.04]
  px-4
  py-2.5
  text-xs
  text-white/60
  transition
  hover:bg-white/10
  hover:text-white
  disabled:cursor-not-allowed
  disabled:opacity-30
`;

// =====================================================
// Components
// =====================================================

const StatCard = ({
  title,
  value,
}) => (
  <div
    className="
      rounded-3xl
      border
      border-white/10
      bg-white/[0.04]
      p-5
    "
  >
    <p className="text-xs text-white/35">
      {title}
    </p>

    <p className="mt-3 text-3xl font-bold">
      {value}
    </p>
  </div>
);

const TextInput = ({
  label,
  value,
  onChange,
  placeholder = "",
}) => (
  <div>
    <label className={labelClass}>
      {label}
    </label>

    <input
      type="text"
      value={value ?? ""}
      onChange={onChange}
      placeholder={placeholder}
      className={inputClass}
    />
  </div>
);

const PasswordInput = ({
  label,
  value,
  onChange,
  placeholder = "",
}) => (
  <div>
    <label className={labelClass}>
      {label}
    </label>

    <input
      type="password"
      value={value ?? ""}
      onChange={onChange}
      placeholder={placeholder}
      autoComplete="new-password"
      className={inputClass}
    />
  </div>
);

export default AdminUsers;
