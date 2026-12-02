import React from "react";
import { NavLink } from "react-router-dom";

const Navbar = ({
  setMenuOpened,
  containerStyles,
}) => {
  const navLinks = [
    {
      path: "/",
      title: "خانه",
    },
    {
      path: "/listing",
      title: "محصولات",
    },
    {
      path: "/dealerships",
      title: "نمایندگی‌ها",
    },
    {
      path: "/blog",
      title: "وبلاگ",
    },
    {
      path: "/about",
      title: "درباره ما",
    },
    {
      path: "/contact",
      title: "تماس با ما",
    },
  ];

  const handleNavigate = () => {
    setMenuOpened?.(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <nav
      className={containerStyles}
      dir="rtl"
      aria-label="منوی اصلی سایت"
    >
      {navLinks.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === "/"}
          onClick={handleNavigate}
          className={({ isActive }) =>
            `
              rounded-full
              px-3
              py-2.5
              text-sm
              font-light
              transition-all
              duration-300
              xl:px-4

              ${
                isActive
                  ? `
                    bg-white/[0.12]
                    text-white
                    shadow-lg
                    shadow-white/5
                    backdrop-blur-md
                  `
                  : `
                    text-white/60
                    hover:bg-white/[0.06]
                    hover:text-white
                  `
              }
            `
          }
        >
          {item.title}
        </NavLink>
      ))}
    </nav>
  );
};

export default Navbar;