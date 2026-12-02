import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === "localhost"
    ? "http://localhost:5272"
    : "https://api.rakhshkhodropars.com");

const emptyStats = {
  totalVehicles: 0,
  totalUsers: 0,
  activeUsers: 0,
  normalUsers: 0,
  admins: 0,
  totalMessages: 0,
  totalRecipients: 0,
  readMessages: 0,
  unreadMessages: 0,
};

const AdminDashboard = () => {
  const navigate = useNavigate();

  const username =
    localStorage.getItem("adminUsername");

  const role =
    localStorage.getItem("adminRole");

  const [stats, setStats] =
    useState(emptyStats);

  const [loadingStats, setLoadingStats] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  // =====================================================
  // Logout
  // =====================================================

  const handleLogout = useCallback(() => {
    localStorage.removeItem(
      "adminToken"
    );

    localStorage.removeItem(
      "adminUsername"
    );

    localStorage.removeItem(
      "adminRole"
    );

    navigate("/login");
  }, [navigate]);

  // =====================================================
  // Fetch Dashboard Stats
  // =====================================================

  const fetchStats = useCallback(
    async (isRefresh = false) => {
      const token =
        localStorage.getItem(
          "adminToken"
        );

      if (!token) {
        handleLogout();
        return;
      }

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoadingStats(true);
        }

        setError("");

        const response = await fetch(
          `${API_URL}/api/AdminDashboard/stats`,
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

        if (response.status === 401) {
          handleLogout();
          return;
        }

        if (response.status === 403) {
          setError(
            "شما دسترسی Admin ندارید."
          );
          return;
        }

        const data = await response
          .json()
          .catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.message ||
              "دریافت آمار داشبورد ناموفق بود."
          );
        }

        setStats({
          totalVehicles:
            Number(
              data?.totalVehicles ?? 0
            ),

          totalUsers:
            Number(
              data?.totalUsers ?? 0
            ),

          activeUsers:
            Number(
              data?.activeUsers ?? 0
            ),

          normalUsers:
            Number(
              data?.normalUsers ?? 0
            ),

          admins:
            Number(
              data?.admins ?? 0
            ),

          totalMessages:
            Number(
              data?.totalMessages ?? 0
            ),

          totalRecipients:
            Number(
              data?.totalRecipients ?? 0
            ),

          readMessages:
            Number(
              data?.readMessages ?? 0
            ),

          unreadMessages:
            Number(
              data?.unreadMessages ?? 0
            ),
        });
      } catch (err) {
        console.error(
          "Dashboard Stats Error:",
          err
        );

        setError(
          err.message ||
            "خطا در دریافت آمار داشبورد."
        );
      } finally {
        setLoadingStats(false);
        setRefreshing(false);
      }
    },
    [handleLogout]
  );

  // =====================================================
  // Initial Load
  // =====================================================

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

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
            ADMIN HEADER
        ================================================= */}

        <section
          className="
            mb-8
            rounded-3xl
            border
            border-white/10
            bg-white/[0.03]
            p-5
            md:p-7
          "
        >
          <div
            className="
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
                پنل مدیریت
              </h1>

              <p className="mt-2 text-sm text-white/40">
                خوش آمدید{" "}

                <span className="text-white/80">
                  {username || "Admin"}
                </span>
              </p>

              <div
                className="
                  mt-4
                  inline-flex
                  items-center
                  rounded-full
                  border
                  border-white/10
                  bg-white/[0.04]
                  px-3
                  py-1.5
                "
              >
                <span className="text-xs text-white/40">
                  سطح دسترسی:
                </span>

                <span className="mr-2 text-xs font-medium text-white">
                  {role || "Admin"}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">

              <button
                type="button"
                onClick={() =>
                  fetchStats(true)
                }
                disabled={refreshing}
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
                  hover:text-white
                  disabled:cursor-not-allowed
                  disabled:opacity-40
                "
              >
                {refreshing
                  ? "در حال بروزرسانی..."
                  : "بروزرسانی آمار"}
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate("/")
                }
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
                  hover:text-white
                "
              >
                مشاهده سایت
              </button>

              <button
                type="button"
                onClick={
                  handleLogout
                }
                className="
                  rounded-xl
                  border
                  border-red-500/20
                  bg-red-500/10
                  px-5
                  py-3
                  text-sm
                  text-red-300
                  transition
                  hover:bg-red-500/20
                "
              >
                خروج
              </button>

            </div>
          </div>
        </section>

        {/* =================================================
            ERROR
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

        {/* =================================================
            REAL STATS
        ================================================= */}

        <section className="mb-8">

          <div
            className="
              mb-5
              flex
              items-center
              justify-between
              gap-4
            "
          >
            <div>
              <h2 className="text-lg font-bold">
                آمار سیستم
              </h2>

              <p className="mt-1 text-xs text-white/30">
                اطلاعات لحظه‌ای دیتابیس
              </p>
            </div>

            {!loadingStats && (
              <div className="flex items-center gap-2">
                <span
                  className="
                    h-2
                    w-2
                    rounded-full
                    bg-green-400
                  "
                />

                <span className="text-xs text-green-300">
                  متصل
                </span>
              </div>
            )}
          </div>

          <div
            className="
              grid
              gap-4
              sm:grid-cols-2
              lg:grid-cols-3
              xl:grid-cols-5
            "
          >
            <StatCard
              title="خودروها"
              value={
                stats.totalVehicles
              }
              description="خودروهای ثبت‌شده"
              loading={loadingStats}
            />

            <StatCard
              title="کل کاربران"
              value={
                stats.totalUsers
              }
              description="تمام حساب‌ها"
              loading={loadingStats}
            />

            <StatCard
              title="کاربران عادی"
              value={
                stats.normalUsers
              }
              description="Role = User"
              loading={loadingStats}
            />

            <StatCard
              title="مدیران"
              value={
                stats.admins
              }
              description="Role = Admin"
              loading={loadingStats}
            />

            <StatCard
              title="پیام‌ها"
              value={
                stats.totalMessages
              }
              description="پیام‌های ارسال‌شده"
              loading={loadingStats}
            />
          </div>
        </section>

        {/* =================================================
            MESSAGE STATS
        ================================================= */}

        <section
          className="
            mb-8
            rounded-3xl
            border
            border-white/10
            bg-white/[0.03]
            p-5
            md:p-7
          "
        >
          <div
            className="
              mb-5
              flex
              flex-col
              gap-4
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <div>
              <h2 className="font-bold">
                وضعیت پیام‌ها
              </h2>

              <p className="mt-1 text-xs text-white/30">
                وضعیت دریافت و مشاهده پیام‌های کاربران
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate(
                  "/admin/messages"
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
                text-white/60
                transition
                hover:bg-white/10
                hover:text-white
              "
            >
              مدیریت پیام‌ها
            </button>
          </div>

          <div
            className="
              grid
              gap-3
              sm:grid-cols-2
              lg:grid-cols-4
            "
          >
            <MiniStat
              title="کل دریافت‌ها"
              value={
                stats.totalRecipients
              }
            />

            <MiniStat
              title="خوانده‌شده"
              value={
                stats.readMessages
              }
            />

            <MiniStat
              title="خوانده‌نشده"
              value={
                stats.unreadMessages
              }
            />

            <MiniStat
              title="کاربران فعال"
              value={
                stats.activeUsers
              }
            />
          </div>
        </section>

        {/* =================================================
            MANAGEMENT
        ================================================= */}

        <section className="mb-8">

          <div className="mb-5">
            <h2 className="text-lg font-bold">
              مدیریت
            </h2>

            <p className="mt-1 text-xs text-white/30">
              بخش مورد نظر را انتخاب کنید
            </p>
          </div>

          <div
            className="
              grid
              grid-cols-1
              gap-4
              md:grid-cols-2
              xl:grid-cols-3
            "
          >

            <DashboardCard
              icon={<DashboardIcon name="car" />}
              title="مدیریت خودروها"
              description="افزودن، ویرایش و حذف خودروها، تصاویر، ویدئو و کاتالوگ"
              buttonText="ورود به خودروها"
              onClick={() =>
                navigate(
                  "/admin/vehicles"
                )
              }
            />
            <DashboardCard
              icon={<DashboardIcon name="pin" />}
  title="مدیریت نمایندگی‌ها"
  description="افزودن، ویرایش، فعال یا غیرفعال کردن نمایندگی‌ها و مدیریت اطلاعات فروش و خدمات"
  buttonText="ورود به نمایندگی‌ها"
  onClick={() =>
    navigate(
      "/admin/dealerships"
    )
  }
/>

            <DashboardCard
              icon={<DashboardIcon name="user" />}
              title="مدیریت کاربران"
              description="ساخت کاربران، تعیین Role، تغییر رمز و مدیریت وضعیت حساب‌ها"
              buttonText="ورود به کاربران"
              onClick={() =>
                navigate(
                  "/admin/users"
                )
              }
            />

            <DashboardCard
              icon={<DashboardIcon name="document" />}
              title="مدیریت وبلاگ"
              description="ایجاد و ویرایش مقاله‌ها، دسته‌بندی‌ها، برچسب‌ها و تنظیمات SEO"
              buttonText="ورود به وبلاگ"
              onClick={() =>
                navigate(
                  "/blog-admin"
                )
              }
            />

            <DashboardCard
              icon={<DashboardIcon name="message" />}
              title="مدیریت پیام‌ها"
              description="ارسال پیام خصوصی یا همگانی و مشاهده وضعیت خوانده‌شدن"
              buttonText="ورود به پیام‌ها"
              onClick={() =>
                navigate(
                  "/admin/messages"
                )
              }
            />

            <DashboardCard
              icon={<DashboardIcon name="document" />}
              title="بخشنامه‌های فروش"
              description="ثبت، ویرایش و مدیریت شرایط فروش و فایل PDF بخشنامه‌ها"
              buttonText="مدیریت بخشنامه‌ها"
              onClick={() =>
                navigate(
                  "/admin/sales-circulars"
                )
              }
            />

          </div>
        </section>

        {/* =================================================
            FUTURE CUSTOMER TOOLS
        ================================================= */}

        <section className="mb-8">

          <div className="mb-5">
            <h2 className="text-lg font-bold">
              اطلاعات مشتریان
            </h2>

            <p className="mt-1 text-xs text-white/30">
              مدیریت اطلاعات مشتریان و گزارش‌گیری
            </p>
          </div>

          <div
            className="
              grid
              gap-4
              md:grid-cols-2
            "
          >

            <DashboardCard
              icon={<DashboardIcon name="customers" />}
              title="اطلاعات مشتریان"
              description="مشاهده اطلاعات هویتی، تماس، آدرس و مشخصات ثبت‌شده مشتریان"
              buttonText="ورود به مشتریان"
              onClick={() =>
                navigate(
                  "/admin/customers"
                )
              }
            />

            <DashboardCard
              icon={<DashboardIcon name="chart" />}
              title="گزارش و خروجی Excel"
              description="مشاهده لیست مشتریان و دریافت فایل Excel برای گزارش‌گیری و امور اداری"
              buttonText="مشاهده گزارش‌ها"
              onClick={() =>
                navigate(
                  "/admin/customers"
                )
              }
            />

          </div>
        </section>

        {/* =================================================
            QUICK ACTIONS
        ================================================= */}

        <section
          className="
            mb-8
            rounded-3xl
            border
            border-white/10
            bg-white/[0.03]
            p-5
            md:p-7
          "
        >
          <div className="mb-5">
            <h2 className="font-bold">
              دسترسی سریع
            </h2>

            <p className="mt-1 text-xs text-white/30">
              عملیات پرکاربرد پنل
            </p>
          </div>

          <div
            className="
              grid
              gap-3
              sm:grid-cols-2
              lg:grid-cols-3
              xl:grid-cols-6
            "
          >
            <QuickButton
              icon={<DashboardIcon name="plus" />}
              title="افزودن خودرو"
              onClick={() =>
                navigate(
                  "/admin/vehicles/new"
                )
              }
            />

            <QuickButton
              icon={<DashboardIcon name="car" />}
              title="لیست خودروها"
              onClick={() =>
                navigate(
                  "/admin/vehicles"
                )
              }
            />

            <QuickButton
              icon={<DashboardIcon name="pin" />}
              title="نمایندگی‌ها"
              onClick={() =>
                navigate(
                  "/admin/dealerships"
                )
              }
            />

            <QuickButton
              icon={<DashboardIcon name="user" />}
              title="کاربران"
              onClick={() =>
                navigate(
                  "/admin/users"
                )
              }
            />

            <QuickButton
              icon={<DashboardIcon name="message" />}
              title="ارسال پیام"
              onClick={() =>
                navigate(
                  "/admin/messages"
                )
              }
            />

            <QuickButton
              icon={<DashboardIcon name="document" />}
              title="مدیریت وبلاگ"
              onClick={() =>
                navigate(
                  "/blog-admin"
                )
              }
            />
          </div>
        </section>

        {/* =================================================
            SYSTEM STATUS
        ================================================= */}

        <section
          className="
            rounded-3xl
            border
            border-white/10
            bg-white/[0.03]
            p-5
            md:p-7
          "
        >
          <div
            className="
              mb-5
              flex
              items-center
              justify-between
            "
          >
            <div>
              <h3 className="font-bold">
                وضعیت سیستم
              </h3>

              <p className="mt-1 text-xs text-white/30">
                وضعیت سرویس‌های پنل مدیریت
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`
                  h-2
                  w-2
                  rounded-full

                  ${
                    error
                      ? "bg-red-400"
                      : "bg-green-400"
                  }
                `}
              />

              <span
                className={`
                  text-xs

                  ${
                    error
                      ? "text-red-300"
                      : "text-green-300"
                  }
                `}
              >
                {error
                  ? "خطا"
                  : "فعال"}
              </span>
            </div>
          </div>

          <div
            className="
              grid
              grid-cols-1
              gap-3
              md:grid-cols-3
            "
          >
            <StatusCard
              title="API"
              value={
                error
                  ? "Connection Error"
                  : "Connected"
              }
              hasError={Boolean(error)}
            />

            <StatusCard
              title="Authentication"
              value="JWT Active"
            />

            <StatusCard
              title="Role"
              value={role || "Admin"}
            />
          </div>
        </section>

      </div>
    </main>
  );
};

// =====================================================
// Stat Card
// =====================================================

const StatCard = ({
  title,
  value,
  description,
  loading,
}) => {
  return (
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

      {loading ? (
        <div
          className="
            mt-4
            h-8
            w-16
            animate-pulse
            rounded-lg
            bg-white/10
          "
        />
      ) : (
        <p className="mt-3 text-3xl font-bold">
          {value}
        </p>
      )}

      <p className="mt-2 text-[11px] text-white/25">
        {description}
      </p>
    </div>
  );
};

// =====================================================
// Mini Stat
// =====================================================

const MiniStat = ({
  title,
  value,
}) => (
  <div
    className="
      rounded-2xl
      border
      border-white/10
      bg-white/[0.03]
      p-4
    "
  >
    <p className="text-xs text-white/30">
      {title}
    </p>

    <p className="mt-2 text-xl font-bold">
      {value}
    </p>
  </div>
);

// =====================================================
// Dashboard Card
// =====================================================

const DashboardCard = ({
  icon,
  title,
  description,
  buttonText,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="
        group
        rounded-3xl
        border
        border-white/10
        bg-white/[0.04]
        p-6
        text-right
        transition-all
        duration-300
        hover:-translate-y-1
        hover:border-white/20
        hover:bg-white/[0.07]
      "
    >
      <div
        className="
          mb-5
          flex
          h-12
          w-12
          items-center
          justify-center
          rounded-2xl
          border
          border-white/[0.08]
          bg-white/[0.06]
          text-white/70
          transition
          group-hover:border-white/[0.16]
          group-hover:bg-white/10
          group-hover:text-white
        "
      >
        {icon}
      </div>

      <h3 className="mb-2 text-lg font-bold">
        {title}
      </h3>

      <p
        className="
          min-h-[48px]
          text-sm
          leading-6
          text-white/40
        "
      >
        {description}
      </p>

      <div
        className="
          mt-5
          text-sm
          text-white/60
          transition
          group-hover:text-white
        "
      >
        {buttonText} ←
      </div>
    </button>
  );
};

// =====================================================
// Coming Soon
// =====================================================

const ComingSoonCard = ({
  icon,
  title,
  description,
}) => (
  <div
    className="
      relative
      overflow-hidden
      rounded-3xl
      border
      border-white/10
      bg-white/[0.025]
      p-6
    "
  >
    <span
      className="
        absolute
        left-4
        top-4
        rounded-full
        border
        border-white/10
        bg-white/[0.04]
        px-3
        py-1
        text-[10px]
        text-white/30
      "
    >
      به‌زودی
    </span>

    <div
      className="
        mb-5
        flex
        h-12
        w-12
        items-center
        justify-center
        rounded-2xl
        bg-white/10
        text-2xl
      "
    >
      {icon}
    </div>

    <h3 className="text-lg font-bold">
      {title}
    </h3>

    <p className="mt-2 text-sm leading-6 text-white/35">
      {description}
    </p>
  </div>
);

// =====================================================
// Quick Button
// =====================================================

const QuickButton = ({
  icon,
  title,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="
      group
      flex
      items-center
      justify-center
      gap-2.5
      rounded-2xl
      border
      border-white/10
      bg-white/[0.04]
      px-5
      py-4
      text-sm
      text-white/60
      transition
      hover:border-white/20
      hover:bg-white/[0.08]
      hover:text-white
    "
  >
    <span
      className="
        flex
        h-7
        w-7
        items-center
        justify-center
        rounded-lg
        bg-white/[0.06]
        text-white/55
        transition
        group-hover:bg-white/10
        group-hover:text-white
      "
    >
      {icon}
    </span>

    <span>{title}</span>
  </button>
);

// =====================================================
// Dashboard Icons
// =====================================================

const DashboardIcon = ({ name }) => {
  const commonProps = {
    viewBox: "0 0 24 24",
    fill: "none",
    className: "h-5 w-5",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  switch (name) {
    case "car":
      return (
        <svg {...commonProps}>
          <path d="M5.5 16.5h13" />
          <path d="M6.5 16.5 5 12.5l2-4h10l2 4-1.5 4" />
          <path d="M8 8.5 9.2 5.8h5.6L16 8.5" />
          <path d="M7.5 12.5h2M14.5 12.5h2" />
          <path d="M7 16.5V19M17 16.5V19" />
        </svg>
      );

    case "pin":
      return (
        <svg {...commonProps}>
          <path d="M12 21s6-4.8 6-11a6 6 0 1 0-12 0c0 6.2 6 11 6 11Z" />
          <circle cx="12" cy="10" r="2.2" />
        </svg>
      );

    case "user":
      return (
        <svg {...commonProps}>
          <circle cx="12" cy="8" r="3" />
          <path d="M5.5 20c.6-4 3-6 6.5-6s5.9 2 6.5 6" />
        </svg>
      );

    case "message":
      return (
        <svg {...commonProps}>
          <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7A2.5 2.5 0 0 1 17.5 16H10l-4.5 3v-3.5A2.5 2.5 0 0 1 4 13.2Z" />
          <path d="M8 9.5h8M8 12.5h5" />
        </svg>
      );

    case "document":
      return (
        <svg {...commonProps}>
          <path d="M7 3.5h7l4 4V20H7Z" />
          <path d="M14 3.5v4h4M9.5 12h5M9.5 15h5" />
        </svg>
      );

    case "customers":
      return (
        <svg {...commonProps}>
          <circle cx="9" cy="8" r="2.5" />
          <path d="M4.5 18c.4-3.2 2.1-5 4.5-5s4.1 1.8 4.5 5" />
          <path d="M15 6.5a2.3 2.3 0 0 1 0 4.5M15.5 13c2.2.2 3.6 1.8 4 4.5" />
        </svg>
      );

    case "chart":
      return (
        <svg {...commonProps}>
          <path d="M5 20V10M12 20V4M19 20v-7" />
          <path d="M3 20h18" />
        </svg>
      );

    case "plus":
      return (
        <svg {...commonProps}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );

    default:
      return null;
  }
};

// =====================================================
// Status
// =====================================================

const StatusCard = ({
  title,
  value,
  hasError = false,
}) => (
  <div
    className="
      rounded-2xl
      bg-white/[0.04]
      p-4
    "
  >
    <p className="text-xs text-white/30">
      {title}
    </p>

    <p
      className={`
        mt-2
        text-sm
        font-medium

        ${
          hasError
            ? "text-red-300"
            : "text-green-300"
        }
      `}
    >
      {value}
    </p>
  </div>
);

export default AdminDashboard;