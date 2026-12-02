import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { assets } from "../assets/data";
import Navbar from "./Navbar.jsx";

const Header = () => {
  const [menuOpened, setMenuOpened] =
    useState(false);

  const [active, setActive] =
    useState(false);

  const [showSearch, setShowSearch] =
    useState(false);

  const [
    showAccountMenu,
    setShowAccountMenu,
  ] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const accountMenuRef =
    useRef(null);

  const isHomePage =
    location.pathname === "/";

  // =====================================================
  // Login Data
  // =====================================================

  const token =
    localStorage.getItem(
      "adminToken"
    );

  const username =
    localStorage.getItem(
      "adminUsername"
    );

  const role =
    localStorage.getItem(
      "adminRole"
    );

  const isLoggedIn =
    Boolean(token);

  const isAdmin =
    role === "Admin";

  const isUser =
    role === "User";

  // =====================================================
  // Mobile Menu
  // =====================================================

  const toggleMenu = () => {
    setMenuOpened(
      (prev) => !prev
    );

    setShowAccountMenu(false);
    setShowSearch(false);
  };

  // =====================================================
  // Account
  // =====================================================

  const handleAccountClick = () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    setShowAccountMenu(
      (prev) => !prev
    );

    setMenuOpened(false);
    setShowSearch(false);
  };

  const handleLogout = () => {
    localStorage.removeItem(
      "adminToken"
    );

    localStorage.removeItem(
      "adminUsername"
    );

    localStorage.removeItem(
      "adminRole"
    );

    setShowAccountMenu(false);

    navigate("/");
  };

  const goToDashboard = () => {
    setShowAccountMenu(false);

    if (isAdmin) {
      navigate("/admin");
      return;
    }

    if (isUser) {
      navigate("/user");
      return;
    }

    navigate("/");
  };

  const goToDealerships = () => {
    setShowAccountMenu(false);
    setMenuOpened(false);

    navigate("/dealerships");
  };

  // =====================================================
  // Scroll
  // =====================================================

  useEffect(() => {
    const handleScroll = () => {
      setActive(
        window.scrollY > 10
      );

      if (
        window.scrollY > 10
      ) {
        setMenuOpened(false);
      }
    };

    window.addEventListener(
      "scroll",
      handleScroll
    );

    handleScroll();

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );
    };
  }, [location.pathname]);

  // =====================================================
  // Route Change
  // =====================================================

  useEffect(() => {
    setMenuOpened(false);
    setShowSearch(false);
    setShowAccountMenu(false);
  }, [location.pathname]);

  // =====================================================
  // Click Outside Account Dropdown
  // =====================================================

  useEffect(() => {
    const handleClickOutside = (
      event
    ) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(
          event.target
        )
      ) {
        setShowAccountMenu(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // =====================================================
  // UI
  // =====================================================

  return (
    <header
      className={`
        fixed
        left-0
        right-0
        top-0
        z-50
        w-full
        transition-all
        duration-300
        shadow-[0_4px_30px_rgba(0,0,0,0.5)]

        ${
          active || !isHomePage
            ? `
              bg-black/60
              py-2.5
              backdrop-blur-2xl

              sm:py-1.5
              lg:py-1
            `
            : `
              bg-black/40
              py-2.5
              backdrop-blur-2xl

              sm:py-2
              lg:py-1.5
            `
        }
      `}
    >
      {/* =================================================
          TOP LINE
      ================================================= */}

      <div
        className="
          absolute
          left-0
          right-0
          top-0
          h-[1px]
          bg-gradient-to-r
          from-transparent
          via-white/10
          to-transparent
        "
      />

      <div className="max-padd-container">
        <div className="flexBetween" dir="rtl">

          {/* =================================================
              LOGO
          ================================================= */}

          <div
            className="
              order-3
              flex
              flex-1
              items-center
              justify-end
            "
          >
            <Link
              to="/"
              aria-label="رخش خودرو پارس"
              className="
                inline-flex
                items-center
                py-1
              "
            >
              <img
                src="/rakhsh-logo.svg"
                alt="رخش خودرو پارس"
                decoding="async"
                fetchPriority="high"
                className="
                  h-11
                  w-auto
                  max-w-[155px]
                  object-contain
                  opacity-95
                  transition
                  duration-300

                  sm:h-11
                  sm:max-w-[170px]

                  md:h-12
                  md:max-w-[190px]

                  lg:h-[52px]
                  lg:max-w-[205px]
                "
              />
            </Link>
          </div>

          {/* =================================================
              NAVBAR
          ================================================= */}

          <Navbar
            setMenuOpened={
              setMenuOpened
            }
            containerStyles={
              menuOpened
                ? `
                    order-2
                    fixed
                    right-4
                    top-[78px]
                    z-[60]
                    flex
                    w-[calc(100%-2rem)]
                    max-w-[290px]
                    flex-col
                    gap-y-2
                    rounded-[24px]
                    border
                    border-white/[0.12]
                    bg-black/90
                    p-4
                    shadow-2xl
                    shadow-black/60
                    backdrop-blur-2xl

                    sm:right-6
                    sm:top-[72px]
                    sm:w-64
                    sm:p-5
                  `
                : `
                    order-2
                    hidden
                    items-center
                    gap-x-0
                    text-sm

                    lg:flex
                    xl:gap-x-1
                  `
            }
          />

          {/* =================================================
              ACTIONS
          ================================================= */}

          <div
            className="
              order-1
              flex
              items-center
              gap-x-2

              sm:flex-1
              sm:justify-start
              sm:gap-x-4

              lg:gap-x-5
            "
          >
            {/* =================================================
                SEARCH
            ================================================= */}

            <div
              className="
                relative
                hidden
                items-center
                xl:flex
              "
            >
              <div
                className={`
                  overflow-hidden
                  transition-all
                  duration-300
                  ease-in-out

                  ${
                    showSearch
                      ? `
                        w-[266px]
                        px-4
                        py-2
                        opacity-100
                      `
                      : `
                        w-11
                        px-0
                        py-0
                        opacity-0
                      `
                  }
                `}
              >
                <input
                  type="text"
                  placeholder="جستجو کنید..."
                  className="
                    w-full
                    rounded-full
                    border
                    border-white/[0.15]
                    bg-white/[0.04]
                    px-4
                    py-2
                    pr-10
                    text-sm
                    text-white/60
                    outline-none
                    backdrop-blur-sm
                    transition-all
                    duration-300
                    placeholder:text-white/30
                    focus:border-white/30
                    focus:text-white/90
                    focus:ring-1
                    focus:ring-white/10
                  "
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowSearch(
                    (prev) =>
                      !prev
                  );

                  setShowAccountMenu(
                    false
                  );

                  setMenuOpened(false);
                }}
                aria-label="جستجو"
                className={`
                  absolute
                  right-0
                  z-10
                  rounded-full
                  p-2
                  transition-all
                  duration-300

                  ${
                    showSearch
                      ? `
                        ring-2
                        ring-white/30
                        shadow-[0_0_18px_rgba(255,255,255,0.4)]
                      `
                      : `
                        hover:shadow-[0_0_12px_rgba(255,255,255,0.2)]
                      `
                  }
                `}
              >
                <img
                  src={assets.search}
                  alt="جستجو"
                  className="
                    h-5
                    w-5
                    opacity-80
                    invert
                    transition-opacity
                    hover:opacity-100
                  "
                />
              </button>
            </div>

            {/* =================================================
                MOBILE MENU
            ================================================= */}

            <div className="lg:hidden">
              {menuOpened ? (
                <button
                  type="button"
                  onClick={
                    toggleMenu
                  }
                  aria-label="بستن منو"
                  className="
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-full
                    transition
                    hover:bg-white/[0.06]
                  "
                >
                  <img
                    src={assets.close}
                    alt="بستن منو"
                    className="
                      h-6
                      w-6
                      opacity-80
                      invert
                      transition-opacity
                      hover:opacity-100
                    "
                  />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={
                    toggleMenu
                  }
                  aria-label="باز کردن منو"
                  className="
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-full
                    transition
                    hover:bg-white/[0.06]
                  "
                >
                  <img
                    src={assets.menu}
                    alt="منو"
                    className="
                      h-6
                      w-6
                      opacity-80
                      invert
                      transition-opacity
                      hover:opacity-100
                    "
                  />
                </button>
              )}
            </div>

            {/* =================================================
                ACCOUNT
            ================================================= */}

            <div
              ref={accountMenuRef}
              className="relative"
            >
              <button
                type="button"
                onClick={
                  handleAccountClick
                }
                title={
                  isLoggedIn
                    ? "حساب کاربری"
                    : "ورود"
                }
                aria-label="حساب کاربری"
                className={`
                  relative
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-full
                  transition-all
                  duration-300
                  hover:bg-white/[0.04]
                  hover:shadow-[0_0_15px_rgba(255,255,255,0.25)]

                  ${
                    showAccountMenu
                      ? `
                        ring-2
                        ring-white/30
                        shadow-[0_0_20px_rgba(255,255,255,0.3)]
                      `
                      : ""
                  }
                `}
              >
                <img
                  src={assets.user}
                  alt="حساب کاربری"
                  className="
                    h-5
                    w-5
                    opacity-80
                    invert
                    transition-opacity
                    hover:opacity-100
                  "
                />

                {isLoggedIn && (
                  <span
                    className="
                      absolute
                      bottom-1
                      right-1
                      h-2
                      w-2
                      rounded-full
                      border
                      border-black
                      bg-green-400
                    "
                  />
                )}
              </button>

              {/* =================================================
                  ACCOUNT DROPDOWN
              ================================================= */}

              {isLoggedIn &&
                showAccountMenu && (
                  <div
                    dir="rtl"
                    className="
                      absolute
                      right-0
                      left-auto
                      top-[calc(100%+14px)]
                      z-[70]
                      w-[280px]
                      max-w-[calc(100vw-2rem)]
                      overflow-hidden
                      rounded-[22px]
                      border
                      border-white/10
                      bg-[#0b0b0b]/95
                      shadow-2xl
                      shadow-black/70
                      backdrop-blur-2xl

                      sm:left-auto
                      sm:right-0
                      sm:w-[260px]
                    "
                  >
                    {/* User Information */}

                    <div
                      className="
                        border-b
                        border-white/10
                        p-4
                      "
                    >
                      <div
                        className="
                          flex
                          items-center
                          gap-3
                        "
                      >
                        <div
                          className="
                            flex
                            h-10
                            w-10
                            flex-shrink-0
                            items-center
                            justify-center
                            rounded-full
                            border
                            border-white/10
                            bg-white/[0.06]
                            text-sm
                            font-bold
                            text-white
                          "
                        >
                          {username
                            ?.charAt(0)
                            ?.toUpperCase() ||
                            "U"}
                        </div>

                        <div className="min-w-0">
                          <p
                            className="
                              truncate
                              text-sm
                              font-semibold
                              text-white
                            "
                          >
                            {username ||
                              "User"}
                          </p>

                          <div
                            className="
                              mt-1
                              flex
                              items-center
                              gap-2
                            "
                          >
                            <span
                              className={`
                                rounded-full
                                px-2
                                py-0.5
                                text-[10px]
                                font-medium

                                ${
                                  isAdmin
                                    ? `
                                      bg-purple-500/10
                                      text-purple-300
                                    `
                                    : `
                                      bg-blue-500/10
                                      text-blue-300
                                    `
                                }
                              `}
                            >
                              {isAdmin
                                ? "مدیر"
                                : "کاربر"}
                            </span>

                            <span
                              className="
                                text-[10px]
                                text-green-300
                              "
                            >
                              فعال
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* =================================================
                        ACCOUNT MENU
                    ================================================= */}

                    <div className="p-2">

                      {/* Dashboard */}

                      <AccountMenuButton
                        title={
                          isAdmin
                            ? "پنل مدیریت"
                            : "پنل کاربری"
                        }
                        description={
                          isAdmin
                            ? "ورود به داشبورد مدیریت"
                            : "ورود به حساب کاربری"
                        }
                        onClick={
                          goToDashboard
                        }
                      />

                      {/* Dealerships */}

                      <AccountMenuButton
                        title="نمایندگی‌ها"
                        description="فروش و خدمات پس از فروش"
                        onClick={
                          goToDealerships
                        }
                      />

                      {/* Admin */}

                      {isAdmin && (
                        <>
                          <AccountMenuButton
                            title="مدیریت خودروها"
                            description="خودروها و اطلاعات سایت"
                            onClick={() => {
                              setShowAccountMenu(
                                false
                              );

                              navigate(
                                "/admin/vehicles"
                              );
                            }}
                          />

                            <AccountMenuButton
  title="مدیریت نمایندگی‌ها"
  description="نمایندگی‌ها و خدمات پس از فروش"
  onClick={() => {
    setShowAccountMenu(
      false
    );

    navigate(
      "/admin/dealerships"
    );
  }}
/>

                          <AccountMenuButton
                            title="مدیریت کاربران"
                            description="کاربران و سطح دسترسی"
                            onClick={() => {
                              setShowAccountMenu(
                                false
                              );

                              navigate(
                                "/admin/users"
                              );
                            }}
                          />

                          <AccountMenuButton
                            title="پیام‌ها"
                            description="ارسال و مدیریت پیام‌ها"
                            onClick={() => {
                              setShowAccountMenu(
                                false
                              );

                              navigate(
                                "/admin/messages"
                              );
                            }}
                          />
                        </>
                      )}

                      {/* User */}

                      {isUser && (
                        <AccountMenuButton
                          title="پیام‌های من"
                          description="مشاهده پیام‌ها و اطلاعیه‌ها"
                          onClick={() => {
                            setShowAccountMenu(
                              false
                            );

                            navigate(
                              "/user/messages"
                            );
                          }}
                        />
                      )}
                    </div>

                    {/* =================================================
                        LOGOUT
                    ================================================= */}

                    <div
                      className="
                        border-t
                        border-white/10
                        p-2
                      "
                    >
                      <button
                        type="button"
                        onClick={
                          handleLogout
                        }
                        className="
                          w-full
                          rounded-xl
                          px-4
                          py-3
                          text-right
                          text-sm
                          text-red-300
                          transition
                          hover:bg-red-500/10
                        "
                      >
                        خروج از حساب
                      </button>
                    </div>
                  </div>
                )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

// =====================================================
// Account Menu Button
// =====================================================

const AccountMenuButton = ({
  title,
  description,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="
        group
        w-full
        rounded-xl
        px-4
        py-3
        text-right
        transition
        hover:bg-white/[0.06]
      "
    >
      <p
        className="
          text-sm
          font-medium
          text-white/75
          transition
          group-hover:text-white
        "
      >
        {title}
      </p>

      <p
        className="
          mt-1
          text-[10px]
          text-white/25
        "
      >
        {description}
      </p>
    </button>
  );
};

export default Header;