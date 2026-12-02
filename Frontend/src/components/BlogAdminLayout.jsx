import React, {
  useState,
} from "react";

import {
  NavLink,
  useNavigate,
} from "react-router-dom";

const navItems = [
  {
    to: "/blog-admin",
    label: "داشبورد",
    end: true,
  },
  {
    to: "/blog-admin/posts",
    label: "مقالات",
  },
  {
    to: "/blog-admin/posts/new",
    label: "مقاله جدید",
  },
  {
    to: "/blog-admin/categories",
    label: "دسته‌بندی‌ها",
  },
  {
    to: "/blog-admin/tags",
    label: "برچسب‌ها",
  },
];

const BlogAdminLayout = ({
  children,
  title,
  description,
  action,
}) => {
  const navigate =
    useNavigate();

  const [
    mobileMenuOpen,
    setMobileMenuOpen,
  ] = useState(false);

  // =====================================================
  // Session detection
  // =====================================================

  const adminToken =
    localStorage.getItem(
      "adminToken"
    );

  const adminRole =
    localStorage.getItem(
      "adminRole"
    );

  const blogToken =
    localStorage.getItem(
      "blogAdminToken"
    );

  const blogRole =
    localStorage.getItem(
      "blogAdminRole"
    );

  const usingMainAdminSession =
    Boolean(adminToken) &&
    adminRole === "Admin";

  const usingBlogSession =
    Boolean(blogToken) &&
    (
      blogRole === "Admin" ||
      blogRole === "BlogEditor"
    );

  const username =
    usingMainAdminSession
      ? (
          localStorage.getItem(
            "adminUsername"
          ) ||
          "Admin"
        )
      : (
          localStorage.getItem(
            "blogAdminUsername"
          ) ||
          "Editor"
        );

  const role =
    usingMainAdminSession
      ? "Admin"
      : (
          usingBlogSession
            ? blogRole
            : "BlogEditor"
        );

  // =====================================================
  // Exit / Back
  // =====================================================

  const logout = () => {
    if (
      usingMainAdminSession
    ) {
      navigate(
        "/admin",
        {
          replace: true,
        }
      );

      return;
    }

    localStorage.removeItem(
      "blogAdminToken"
    );

    localStorage.removeItem(
      "blogAdminUsername"
    );

    localStorage.removeItem(
      "blogAdminRole"
    );

    navigate(
      "/blog-admin/login",
      {
        replace: true,
      }
    );
  };

  return (
    <div
      dir="rtl"
      className="
        min-h-screen
        bg-[#050505]
        text-white
      "
    >
      <div
        aria-hidden="true"
        className="
          pointer-events-none
          fixed
          inset-0
          overflow-hidden
        "
      >
        <div
          className="
            absolute
            right-[-220px]
            top-[-120px]
            h-[520px]
            w-[520px]
            rounded-full
            bg-white/[0.025]
            blur-[140px]
          "
        />

        <div
          className="
            absolute
            bottom-[-220px]
            left-[-180px]
            h-[520px]
            w-[520px]
            rounded-full
            bg-white/[0.02]
            blur-[150px]
          "
        />
      </div>

      <header
        className="
          fixed
          inset-x-0
          top-0
          z-50
          border-b
          border-white/[0.08]
          bg-black/75
          backdrop-blur-2xl
        "
      >
        <div
          className="
            mx-auto
            flex
            h-16
            max-w-[1600px]
            items-center
            justify-between
            gap-4
            px-4
            sm:px-6
          "
        >
          <div
            className="
              flex
              items-center
              gap-3
            "
          >
            <button
              type="button"
              onClick={() =>
                setMobileMenuOpen(
                  (prev) =>
                    !prev
                )
              }
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-xl
                border
                border-white/[0.08]
                bg-white/[0.04]
                lg:hidden
              "
              aria-label="منوی مدیریت وبلاگ"
            >
              ☰
            </button>

            <button
              type="button"
              onClick={() =>
                navigate(
                  "/blog-admin"
                )
              }
              className="
                flex
                items-center
                gap-3
              "
            >
              <img
                src="/rakhsh-logo.svg"
                alt="رخش خودرو پارس"
                className="
                  h-8
                  w-auto
                  opacity-90
                "
              />

              <span
                className="
                  hidden
                  text-xs
                  text-white/40
                  sm:block
                "
              >
                مدیریت محتوای رخش
              </span>
            </button>
          </div>

          <div
            className="
              flex
              items-center
              gap-3
            "
          >
            <div
              className="
                hidden
                text-left
                sm:block
              "
            >
              <p
                className="
                  text-xs
                  text-white/70
                "
              >
                {username}
              </p>

              <p
                className="
                  mt-0.5
                  text-[10px]
                  text-white/25
                "
              >
                {role ===
                "Admin"
                  ? "مدیر اصلی"
                  : "ویرایشگر وبلاگ"}
              </p>
            </div>

            <button
              type="button"
              onClick={
                logout
              }
              className="
                rounded-xl
                border
                border-red-500/15
                bg-red-500/[0.06]
                px-3
                py-2
                text-xs
                text-red-300
                transition
                hover:bg-red-500/10
              "
            >
              {usingMainAdminSession
                ? "بازگشت به پنل"
                : "خروج"}
            </button>
          </div>
        </div>
      </header>

      <aside
        className={`
          fixed
          bottom-0
          right-0
          top-16
          z-40
          w-[270px]
          border-l
          border-white/[0.07]
          bg-[#080808]/95
          p-4
          backdrop-blur-2xl
          transition-transform
          lg:translate-x-0

          ${
            mobileMenuOpen
              ? "translate-x-0"
              : "translate-x-full"
          }
        `}
      >
        <nav
          aria-label="منوی مدیریت وبلاگ"
          className="
            space-y-1.5
          "
        >
          {navItems.map(
            (item) => (
              <NavLink
                key={
                  item.to
                }
                to={
                  item.to
                }
                end={
                  item.end
                }
                onClick={() =>
                  setMobileMenuOpen(
                    false
                  )
                }
                className={({
                  isActive,
                }) => `
                  block
                  rounded-2xl
                  px-4
                  py-3
                  text-sm
                  transition

                  ${
                    isActive
                      ? "bg-white font-medium text-black"
                      : "text-white/45 hover:bg-white/[0.06] hover:text-white/80"
                  }
                `}
              >
                {item.label}
              </NavLink>
            )
          )}
        </nav>

        <div
          className="
            absolute
            bottom-4
            left-4
            right-4
          "
        >
          <a
            href="/blog"
            target="_blank"
            rel="noreferrer"
            className="
              block
              rounded-2xl
              border
              border-white/[0.07]
              bg-white/[0.03]
              px-4
              py-3
              text-center
              text-xs
              text-white/35
              transition
              hover:text-white/70
            "
          >
            مشاهده وبلاگ
          </a>
        </div>
      </aside>

      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="بستن منو"
          onClick={() =>
            setMobileMenuOpen(
              false
            )
          }
          className="
            fixed
            inset-0
            z-30
            bg-black/70
            lg:hidden
          "
        />
      )}

      <main
        className="
          relative
          z-10
          min-h-screen
          pt-16
          lg:pr-[270px]
        "
      >
        <div
          className="
            mx-auto
            max-w-[1330px]
            px-4
            py-8
            sm:px-6
            lg:py-10
          "
        >
          <div
            className="
              mb-8
              flex
              flex-col
              gap-4
              sm:flex-row
              sm:items-end
              sm:justify-between
            "
          >
            <div>
              <h1
                className="
                  text-2xl
                  font-bold
                  md:text-3xl
                "
              >
                {title}
              </h1>

              {description && (
                <p
                  className="
                    mt-2
                    max-w-2xl
                    text-sm
                    leading-7
                    text-white/35
                  "
                >
                  {description}
                </p>
              )}
            </div>

            {action}
          </div>

          {children}
        </div>
      </main>
    </div>
  );
};

export default BlogAdminLayout;
