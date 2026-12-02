import React from "react";
import { useLocation } from "react-router-dom";
import Seo from "./Seo";

const pages = {
  "/": {
    title: "رخش خودرو پارس | عرضه و فروش خودروهای وارداتی",
    description:
      "رخش خودرو پارس، عرضه‌کننده خودروهای وارداتی BYD و Toyota. مشاهده مشخصات فنی، تصاویر، امکانات و کاتالوگ خودروها.",
  },
  "/listing": {
    title: "خودروهای وارداتی BYD و Toyota | رخش خودرو پارس",
    description:
      "مشاهده خودروهای وارداتی BYD و Toyota در رخش خودرو پارس به همراه مشخصات فنی، تصاویر، امکانات و کاتالوگ.",
  },
  "/dealerships": {
    title: "نمایندگی‌ها و خدمات پس از فروش | رخش خودرو پارس",
    description:
      "مشاهده نمایندگی‌های فروش و خدمات پس از فروش رخش خودرو پارس به همراه آدرس و اطلاعات تماس نمایندگی‌ها.",
  },
  "/about": {
    title: "درباره رخش خودرو پارس",
    description:
      "آشنایی با رخش خودرو پارس و فعالیت این مجموعه در زمینه عرضه و فروش خودروهای وارداتی.",
  },
  "/contact": {
    title: "تماس با رخش خودرو پارس",
    description:
      "اطلاعات تماس و راه‌های ارتباط با مجموعه رخش خودرو پارس.",
  },
  "/blog": {
    title: "اخبار و مقالات خودرو | رخش خودرو پارس",
    description:
      "آخرین اخبار خودرو، بررسی محصولات BYD و Toyota، راهنمای خرید و مقالات تخصصی رخش خودرو پارس.",
    robots: "index, follow",
  },
};

const SeoManager = () => {
  const location = useLocation();
  const pathname = location.pathname;

  const isPrivatePage =
    pathname === "/login" ||
    pathname === "/my-Bookings" ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/user") ||
    pathname.startsWith("/blog-admin");

  if (isPrivatePage) {
    return (
      <Seo
        title="پنل رخش خودرو پارس"
        description="پنل اختصاصی رخش خودرو پارس"
        canonicalPath={pathname}
        robots="noindex, nofollow"
      />
    );
  }

  // Dynamic blog pages manage their own SEO
  // after their API data has loaded.
  const isDynamicBlogPage =
    pathname === "/blog/search" ||
    /^\/blog\/category\/[^/]+$/.test(pathname) ||
    /^\/blog\/[^/]+$/.test(pathname);

  if (isDynamicBlogPage) {
    return null;
  }

  if (/^\/car\/[^/]+$/.test(pathname)) {
    return (
      <Seo
        title="مشخصات خودرو | رخش خودرو پارس"
        description="مشاهده مشخصات فنی، تصاویر، امکانات و کاتالوگ خودرو در رخش خودرو پارس."
        canonicalPath={pathname}
      />
    );
  }

  const page = pages[pathname];

  if (page) {
    return (
      <Seo
        title={page.title}
        description={page.description}
        canonicalPath={pathname}
        robots={page.robots || "index, follow"}
      />
    );
  }

  return (
    <Seo
      title="صفحه پیدا نشد | رخش خودرو پارس"
      description="صفحه مورد نظر در وب‌سایت رخش خودرو پارس پیدا نشد."
      canonicalPath={pathname}
      robots="noindex, nofollow"
    />
  );
};

export default SeoManager;
