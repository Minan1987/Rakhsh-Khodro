import React, {
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

const API_URL =
  import.meta.env.VITE_API_URL;

const UserDashboard = () => {
  const navigate = useNavigate();

  const username =
    localStorage.getItem(
      "adminUsername"
    );

  const [
    unreadCount,
    setUnreadCount,
  ] = useState(0);

  const [
    loadingMessages,
    setLoadingMessages,
  ] = useState(true);

  // =====================================================
  // Logout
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

  // =====================================================
  // Unread Messages
  // =====================================================

  useEffect(() => {
    const fetchUnreadCount =
      async () => {
        try {
          const token =
            localStorage.getItem(
              "adminToken"
            );

          if (!token) {
            logout();
            return;
          }

          const response =
            await fetch(
              `${API_URL}/api/MyMessages/unread-count`,
              {
                headers: {
                  Authorization:
                    `Bearer ${token}`,
                },
              }
            );

          if (
            response.status === 401
          ) {
            logout();
            return;
          }

          if (!response.ok) {
            return;
          }

          const data =
            await response.json();

          setUnreadCount(
            Number(
              data?.count ?? 0
            )
          );
        } catch (err) {
          console.error(
            "Unread Count Error:",
            err
          );
        } finally {
          setLoadingMessages(
            false
          );
        }
      };

    fetchUnreadCount();
  }, []);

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
      <div className="mx-auto max-w-5xl">

        {/* =================================================
            HEADER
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
              <p
                className="
                  mb-2
                  text-[11px]
                  tracking-[0.35em]
                  text-white/30
                "
              >
                RAKHSH KHODRO
              </p>

              <h1
                className="
                  text-2xl
                  font-bold
                  md:text-3xl
                "
              >
                پنل کاربری
              </h1>

              <p
                className="
                  mt-2
                  text-sm
                  text-white/40
                "
              >
                خوش آمدید{" "}

                <span className="text-white/80">
                  {username || "User"}
                </span>
              </p>
            </div>

            <div
              className="
                flex
                flex-wrap
                gap-3
              "
            >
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
                onClick={logout}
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
            CARDS
        ================================================= */}

        <div
          className="
            grid
            gap-5
            md:grid-cols-2
          "
        >

          {/* =================================================
              MESSAGES
          ================================================= */}

          <button
            type="button"
            onClick={() =>
              navigate(
                "/user/messages"
              )
            }
            className="
              group
              relative
              overflow-hidden
              rounded-3xl
              border
              border-white/10
              bg-white/[0.03]
              p-6
              text-right
              transition
              duration-300
              hover:-translate-y-1
              hover:border-white/20
              hover:bg-white/[0.06]
            "
          >

            {unreadCount > 0 && (
              <div
                className="
                  absolute
                  left-5
                  top-5
                  flex
                  min-h-7
                  min-w-7
                  items-center
                  justify-center
                  rounded-full
                  bg-white
                  px-2
                  text-xs
                  font-bold
                  text-black
                "
              >
                {unreadCount}
              </div>
            )}

            {/* Message Icon */}

            <CardIcon>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="
                  h-5
                  w-5
                "
              >
                <rect
                  x="3.75"
                  y="5.25"
                  width="16.5"
                  height="13.5"
                  rx="2.25"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />

                <path
                  d="M5.5 7.5L12 12.25L18.5 7.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </CardIcon>

            <p className="text-sm text-white/40">
              پیام‌های شما
            </p>

            <h2
              className="
                mt-3
                text-xl
                font-bold
              "
            >
              صندوق پیام‌ها
            </h2>

            <p
              className="
                mt-2
                text-sm
                leading-6
                text-white/30
              "
            >
              پیام‌های خصوصی و اطلاعیه‌های
              مدیریت را مشاهده کنید.
            </p>

            <div className="mt-5">
              {loadingMessages ? (
                <span className="text-xs text-white/30">
                  در حال بررسی پیام‌ها...
                </span>
              ) : unreadCount > 0 ? (
                <span className="text-sm text-white/70">
                  {unreadCount} پیام جدید
                  دارید
                </span>
              ) : (
                <span className="text-sm text-white/40">
                  پیام خوانده‌نشده ندارید
                </span>
              )}
            </div>

            <CardAction>
              مشاهده پیام‌ها
            </CardAction>
          </button>

          {/* =================================================
              ACCOUNT
          ================================================= */}

          <button
            type="button"
            onClick={() =>
              navigate(
                "/user/profile"
              )
            }
            className="
              group
              relative
              overflow-hidden
              rounded-3xl
              border
              border-white/10
              bg-white/[0.03]
              p-6
              text-right
              transition
              duration-300
              hover:-translate-y-1
              hover:border-white/20
              hover:bg-white/[0.06]
            "
          >

            {/* User Icon */}

            <CardIcon>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="
                  h-5
                  w-5
                "
              >
                <circle
                  cx="12"
                  cy="8"
                  r="3.25"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />

                <path
                  d="M5.5 19C6.15 15.3 8.55 13.4 12 13.4C15.45 13.4 17.85 15.3 18.5 19"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </CardIcon>

            <p className="text-sm text-white/40">
              حساب کاربری
            </p>

            <h2
              className="
                mt-3
                text-xl
                font-bold
              "
            >
              {username || "User"}
            </h2>

            <div
              className="
                mt-4
                inline-flex
                rounded-full
                border
                border-white/10
                bg-white/[0.05]
                px-3
                py-1.5
                text-xs
                text-white/50
              "
            >
              کاربر رخش خودرو
            </div>

            <p
              className="
                mt-5
                text-sm
                leading-6
                text-white/30
              "
            >
              مشاهده اطلاعات حساب و تغییر
              رمز عبور
            </p>

            <CardAction>
              مدیریت حساب
            </CardAction>
          </button>

          {/* =================================================
              DELIVERY TRACKING
          ================================================= */}

          <button
            type="button"
            onClick={() =>
              navigate(
                "/user/delivery-tracking"
              )
            }
            className="
              group
              relative
              overflow-hidden
              rounded-3xl
              border
              border-white/10
              bg-white/[0.03]
              p-6
              text-right
              transition
              duration-300
              hover:-translate-y-1
              hover:border-white/20
              hover:bg-white/[0.06]
            "
          >
            {/* Coming Soon */}

            <div
              className="
                absolute
                left-5
                top-5
                rounded-full
                border
                border-orange-500/20
                bg-orange-500/10
                px-3
                py-1
                text-[10px]
                text-orange-300
              "
            >
              به‌زودی
            </div>

            {/* Delivery Icon */}

            <CardIcon>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="
                  h-5
                  w-5
                "
              >
                <path
                  d="M3.5 7.25H14V16H3.5V7.25Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />

                <path
                  d="M14 10H17.25L20.5 13.25V16H14V10Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />

                <path
                  d="M5 16H19"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />

                <circle
                  cx="7"
                  cy="17.5"
                  r="1.5"
                  fill="#050505"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />

                <circle
                  cx="17.5"
                  cy="17.5"
                  r="1.5"
                  fill="#050505"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </CardIcon>

            <p className="text-sm text-white/40">
              وضعیت سفارش
            </p>

            <h2
              className="
                mt-3
                text-xl
                font-bold
              "
            >
              پیگیری تحویل خودرو
            </h2>

            <p
              className="
                mt-2
                text-sm
                leading-6
                text-white/30
              "
            >
              مشاهده مراحل آماده‌سازی،
              تخصیص، صدور مدارک و تحویل
              خودرو
            </p>

            <CardAction>
              مشاهده وضعیت
            </CardAction>
          </button>

          {/* =================================================
              DEALERSHIPS
          ================================================= */}

          <button
            type="button"
            onClick={() =>
              navigate(
                "/dealerships"
              )
            }
            className="
              group
              relative
              overflow-hidden
              rounded-3xl
              border
              border-white/10
              bg-white/[0.03]
              p-6
              text-right
              transition
              duration-300
              hover:-translate-y-1
              hover:border-white/20
              hover:bg-white/[0.06]
            "
          >

            {/* Location Icon */}

            <CardIcon>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="
                  h-5
                  w-5
                "
              >
                <path
                  d="M12 21C12 21 18.5 16.25 18.5 9.5C18.5 5.91 15.59 3 12 3C8.41 3 5.5 5.91 5.5 9.5C5.5 16.25 12 21 12 21Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                <circle
                  cx="12"
                  cy="9.5"
                  r="2.25"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </CardIcon>

            <p className="text-sm text-white/40">
              شبکه فروش و خدمات
            </p>

            <h2
              className="
                mt-3
                text-xl
                font-bold
              "
            >
              نمایندگی‌ها
            </h2>

            <p
              className="
                mt-2
                text-sm
                leading-6
                text-white/30
              "
            >
              مشاهده اطلاعات تماس، آدرس
              نمایندگی‌های فروش و مراکز
              خدمات پس از فروش
            </p>

            <CardAction>
              مشاهده نمایندگی‌ها
            </CardAction>
          </button>
        </div>

        {/* =================================================
            QUICK LINKS
        ================================================= */}

        <section
          className="
            mt-6
            rounded-3xl
            border
            border-white/10
            bg-white/[0.03]
            p-5
            md:p-7
          "
        >
          <h2 className="font-bold">
            دسترسی سریع
          </h2>

          <div
            className="
              mt-5
              grid
              gap-3
              sm:grid-cols-2
            "
          >
            <button
              type="button"
              onClick={() =>
                navigate(
                  "/user/messages"
                )
              }
              className="
                group
                flex
                items-center
                justify-between
                rounded-2xl
                border
                border-white/10
                bg-white/[0.04]
                px-5
                py-4
                text-sm
                text-white/60
                transition
                hover:bg-white/[0.08]
                hover:text-white
              "
            >
              <span>
                پیام‌های من
              </span>

              <ArrowIcon />
            </button>

            <button
              type="button"
              onClick={() =>
                navigate("/")
              }
              className="
                group
                flex
                items-center
                justify-between
                rounded-2xl
                border
                border-white/10
                bg-white/[0.04]
                px-5
                py-4
                text-sm
                text-white/60
                transition
                hover:bg-white/[0.08]
                hover:text-white
              "
            >
              <span>
                بازگشت به سایت
              </span>

              <ArrowIcon />
            </button>
          </div>
        </section>

      </div>
    </main>
  );
};

// =====================================================
// Card Icon
// =====================================================

const CardIcon = ({
  children,
}) => {
  return (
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
        border-white/10
        bg-white/[0.055]
        text-white/65
        shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]
        transition
        duration-300
        group-hover:border-white/20
        group-hover:bg-white/[0.08]
        group-hover:text-white
      "
    >
      {children}
    </div>
  );
};

// =====================================================
// Card Action
// =====================================================

const CardAction = ({
  children,
}) => {
  return (
    <div
      className="
        mt-5
        flex
        items-center
        gap-2
        text-sm
        font-medium
        text-white/60
        transition
        group-hover:text-white
      "
    >
      <span>
        {children}
      </span>

      <span
        className="
          transition-transform
          duration-300
          group-hover:-translate-x-1
        "
      >
        ←
      </span>
    </div>
  );
};

// =====================================================
// Arrow Icon
// =====================================================

const ArrowIcon = () => {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="
        h-4
        w-4
        text-white/25
        transition
        duration-300
        group-hover:-translate-x-1
        group-hover:text-white/70
      "
    >
      <path
        d="M15 6L9 12L15 18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default UserDashboard;