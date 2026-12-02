import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  motion,
} from "framer-motion";

const API_URL = import.meta.env.VITE_API_URL;

// =====================================================
// Helpers
// =====================================================

const getMediaUrl = (path) => {
  if (!path) return "";

  const cleanPath =
    String(path)
      .replace(/\\/g, "/")
      .replace(/\/+$/, "");

  if (
    cleanPath.startsWith("http://") ||
    cleanPath.startsWith("https://")
  ) {
    return cleanPath;
  }

  return `${API_URL}${
    cleanPath.startsWith("/")
      ? ""
      : "/"
  }${cleanPath}`;
};

const formatPersianDate = (value) => {
  if (!value) return "";

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "";
  }

  return new Intl.DateTimeFormat(
    "fa-IR-u-ca-persian",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  ).format(date);
};

const getSaleStatus = (
  startDate,
  endDate
) => {
  const now =
    new Date();

  const start =
    startDate
      ? new Date(startDate)
      : null;

  const end =
    endDate
      ? new Date(endDate)
      : null;

  if (
    start &&
    !Number.isNaN(
      start.getTime()
    ) &&
    now < start
  ) {
    return {
      label:
        "شروع نشده",
      className:
        "border-zinc-300/15 bg-zinc-200/[0.07] text-zinc-100/70",
    };
  }

  if (
    end &&
    !Number.isNaN(
      end.getTime()
    )
  ) {
    const endOfDay =
      new Date(end);

    endOfDay.setHours(
      23,
      59,
      59,
      999
    );

    if (
      now > endOfDay
    ) {
      return {
        label:
          "پایان یافته",
        className:
          "border-white/10 bg-white/[0.035] text-white/35",
      };
    }
  }

  if (
    start ||
    end
  ) {
    return {
      label:
        "در حال اجرا",
      className:
        "border-emerald-300/15 bg-emerald-300/[0.07] text-emerald-100/70",
    };
  }

  return null;
};

// =====================================================
// Motion
// =====================================================

const cardsContainerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.11,
      delayChildren: 0.08,
    },
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 28,
    scale: 0.985,
  },

  show: {
    opacity: 1,
    y: 0,
    scale: 1,

    transition: {
      duration: 0.62,
      ease: [
        0.22,
        1,
        0.36,
        1,
      ],
    },
  },
};

// =====================================================
// Sales Circulars Section
// =====================================================

const SalesCircularsSection = () => {
  const [circulars, setCirculars] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  // =====================================================
  // Fetch Active Circulars
  // GET /api/SalesCircular
  // =====================================================

  useEffect(() => {
    let mounted = true;

    const fetchCirculars =
      async () => {
        try {
          setLoading(true);
          setError("");

          const response =
            await fetch(
              `${API_URL}/api/SalesCircular`
            );

          if (
            !response.ok
          ) {
            throw new Error(
              "دریافت بخشنامه‌های فروش ناموفق بود."
            );
          }

          const data =
            await response
              .json()
              .catch(
                () => []
              );

          if (!mounted) {
            return;
          }

          setCirculars(
            Array.isArray(
              data
            )
              ? data
              : []
          );
        } catch (err) {
          console.error(
            "Sales Circulars Error:",
            err
          );

          if (!mounted) {
            return;
          }

          setError(
            err.message ||
              "خطا در دریافت بخشنامه‌های فروش."
          );
        } finally {
          if (
            mounted
          ) {
            setLoading(
              false
            );
          }
        }
      };

    fetchCirculars();

    return () => {
      mounted = false;
    };
  }, []);

  // =====================================================
  // Newest 4
  // =====================================================

  const visibleCirculars =
    useMemo(() => {
      return [
        ...circulars,
      ]
        .sort(
          (
            a,
            b
          ) => {
            const aTime =
              new Date(
                a.publishDate ||
                  a.createdAt ||
                  0
              ).getTime();

            const bTime =
              new Date(
                b.publishDate ||
                  b.createdAt ||
                  0
              ).getTime();

            return (
              bTime -
              aTime
            );
          }
        )
        .slice(
          0,
          4
        );
    }, [circulars]);

  // صفحه اصلی با خطای API خراب نشود
  if (
    !loading &&
    error
  ) {
    return null;
  }

  // وقتی بخشنامه‌ای نداریم سکشن نمایش داده نشود
  if (
    !loading &&
    visibleCirculars.length ===
      0
  ) {
    return null;
  }

  return (
    <section
      id="sales-circulars"
      dir="rtl"
      className="
        relative
        isolate
        flex
        min-h-[100svh]
        w-full
        items-center
        overflow-hidden
        bg-[#050505]
        py-16
        text-white
        sm:py-18
        lg:py-20
      "
    >
      {/* =================================================
          BACKGROUND BASE GRADIENT
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          inset-0
          -z-30
          bg-[linear-gradient(135deg,#030303_0%,#090b10_38%,#08090c_62%,#020202_100%)]
        "
      />

      {/* =================================================
          LARGE RADIAL LIGHTS
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          inset-0
          -z-20
          bg-[radial-gradient(circle_at_78%_24%,rgba(210,215,225,0.11),transparent_29%),radial-gradient(circle_at_18%_78%,rgba(255,255,255,0.07),transparent_30%)]
        "
      />

      {/* =================================================
          STATIC SILVER GLOW 1
          GPU-friendly: no infinite Framer Motion animation
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -right-[10rem]
          top-[8%]
          -z-10
          h-[26rem]
          w-[26rem]
          rounded-full
          bg-zinc-300/[0.055]
          blur-[90px]
          sm:h-[32rem]
          sm:w-[32rem]
        "
      />

      {/* =================================================
          STATIC SILVER GLOW 2
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -bottom-[12rem]
          -left-[8rem]
          -z-10
          h-[28rem]
          w-[28rem]
          rounded-full
          bg-zinc-200/[0.04]
          blur-[95px]
          sm:h-[34rem]
          sm:w-[34rem]
        "
      />

      {/* =================================================
          SUBTLE TOP LIGHT
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          left-1/2
          top-[-16rem]
          -z-10
          h-[22rem]
          w-[60rem]
          -translate-x-1/2
          rounded-[100%]
          bg-white/[0.035]
          blur-[80px]
        "
      />

      {/* =================================================
          VERY SUBTLE GRID
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          -z-10
          opacity-[0.16]
          [background-image:linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)]
          [background-size:72px_72px]
          [mask-image:linear-gradient(to_bottom,transparent,black_22%,black_78%,transparent)]
        "
      />

      {/* =================================================
          CONTENT
      ================================================= */}

      <div
        className="
          relative
          z-10
          mx-auto
          w-full
          max-w-[1440px]
          px-4
          sm:px-6
          lg:px-8
          xl:px-10
        "
      >
        {/* =================================================
            HEADER
        ================================================= */}

        <motion.div
          initial={{
            opacity: 0,
            y: 20,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
            amount: 0.45,
          }}
          transition={{
            duration: 0.65,
            ease: [
              0.22,
              1,
              0.36,
              1,
            ],
          }}
          className="
            mb-8
            flex
            flex-col
            gap-5
            md:mb-10
            md:flex-row
            md:items-end
            md:justify-between
            lg:mb-11
          "
        >
          <div
            className="
              max-w-3xl
            "
          >
            <div
              className="
                mb-4
                flex
                items-center
                gap-3
              "
            >
              <span
                className="
                  h-px
                  w-10
                  bg-white/25
                "
              />

              <p
                className="
                  text-[10px]
                  font-medium
                  tracking-[0.36em]
                  text-white/30
                  sm:text-[11px]
                "
              >
                SALES CIRCULARS
              </p>
            </div>

            <h2
              className="
                text-3xl
                font-semibold
                leading-tight
                tracking-[-0.02em]
                text-white
                sm:text-4xl
                lg:text-5xl
                xl:text-[3.4rem]
              "
            >
              بخشنامه‌های فروش
            </h2>

            <p
              className="
                mt-4
                max-w-2xl
                text-sm
                leading-7
                text-white/40
                sm:text-base
                sm:leading-8
              "
            >
              آخرین شرایط فروش، زمان‌بندی ثبت‌نام و فایل رسمی بخشنامه‌های رخش خودرو پارس
            </p>
          </div>

          {!loading &&
            circulars.length >
              visibleCirculars.length && (
              <div
                className="
                  hidden
                  items-center
                  gap-2
                  rounded-full
                  border
                  border-white/[0.08]
                  bg-white/[0.025]
                  px-4
                  py-2
                  text-[11px]
                  text-white/30
                  backdrop-blur-sm
                  md:flex
                "
              >
                <span
                  className="
                    h-1.5
                    w-1.5
                    rounded-full
                    bg-white/40
                  "
                />

                آخرین{" "}
                {
                  visibleCirculars.length
                }{" "}
                بخشنامه فعال
              </div>
            )}
        </motion.div>

        {/* =================================================
            LOADING
        ================================================= */}

        {loading ? (
          <div
            className="
              grid
              gap-4
              md:grid-cols-2
              xl:grid-cols-4
            "
          >
            {Array.from({
              length: 4,
            }).map(
              (
                _,
                index
              ) => (
                <div
                  key={
                    index
                  }
                  className="
                    min-h-[330px]
                    animate-pulse
                    rounded-[30px]
                    border
                    border-white/[0.07]
                    bg-white/[0.025]
                    p-6
                    backdrop-blur-sm
                  "
                >
                  <div
                    className="
                      h-5
                      w-24
                      rounded-full
                      bg-white/[0.06]
                    "
                  />

                  <div
                    className="
                      mt-8
                      h-7
                      w-3/4
                      rounded-lg
                      bg-white/[0.06]
                    "
                  />

                  <div
                    className="
                      mt-5
                      h-4
                      w-full
                      rounded
                      bg-white/[0.04]
                    "
                  />

                  <div
                    className="
                      mt-3
                      h-4
                      w-4/5
                      rounded
                      bg-white/[0.04]
                    "
                  />

                  <div
                    className="
                      mt-16
                      h-11
                      w-full
                      rounded-xl
                      bg-white/[0.06]
                    "
                  />
                </div>
              )
            )}
          </div>
        ) : (
          <motion.div
            variants={
              cardsContainerVariants
            }
            initial="hidden"
            whileInView="show"
            viewport={{
              once: true,
              amount: 0.16,
            }}
            className={`
              grid
              gap-4
              md:grid-cols-2

              ${
                visibleCirculars.length >=
                4
                  ? "xl:grid-cols-4"
                  : visibleCirculars.length ===
                      3
                    ? "xl:grid-cols-3"
                    : visibleCirculars.length ===
                        2
                      ? "xl:grid-cols-2 xl:max-w-5xl"
                      : "xl:grid-cols-1 xl:max-w-2xl"
              }
            `}
          >
            {visibleCirculars.map(
              (
                circular,
                index
              ) => (
                <CircularCard
                  key={
                    circular.id ??
                    index
                  }
                  circular={
                    circular
                  }
                  featured={
                    index ===
                    0
                  }
                />
              )
            )}
          </motion.div>
        )}

        {/* =================================================
            BOTTOM DECORATION
        ================================================= */}

        <div
          className="
            mt-10
            flex
            items-center
            justify-center
            gap-3
            md:mt-12
          "
        >
          <span
            className="
              h-px
              w-12
              bg-gradient-to-r
              from-transparent
              to-white/15
            "
          />

          <span
            className="
              h-1
              w-1
              rounded-full
              bg-white/20
            "
          />

          <span
            className="
              h-px
              w-12
              bg-gradient-to-l
              from-transparent
              to-white/15
            "
          />
        </div>
      </div>
    </section>
  );
};

// =====================================================
// Circular Card
// =====================================================

const CircularCard = ({
  circular,
  featured,
}) => {
  const publishDate =
    formatPersianDate(
      circular.publishDate
    );

  const startDate =
    formatPersianDate(
      circular.saleStartDate
    );

  const endDate =
    formatPersianDate(
      circular.saleEndDate
    );

  const status =
    getSaleStatus(
      circular.saleStartDate,
      circular.saleEndDate
    );

  const pdfUrl =
    getMediaUrl(
      circular.pdfUrl
    );

  return (
    <motion.article
      variants={
        cardVariants
      }
      whileHover={{
        y: -6,
        scale: 1.008,
      }}
      transition={{
        duration: 0.26,
        ease:
          "easeOut",
      }}
      className={`
        group
        relative
        flex
        min-h-[330px]
        flex-col
        overflow-hidden
        rounded-[30px]
        border
        p-6
        shadow-[0_22px_70px_rgba(0,0,0,0.22)]
        backdrop-blur-md
        transition-[border-color,background-color,box-shadow]
        duration-500
        sm:p-7

        ${
          featured
            ? "border-white/[0.15] bg-white/[0.07]"
            : "border-white/[0.085] bg-white/[0.035]"
        }

        hover:border-white/[0.18]
        hover:bg-white/[0.065]
        hover:shadow-[0_28px_90px_rgba(0,0,0,0.32)]
      `}
    >
      {/* Top glass reflection */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-x-0
          top-0
          h-px
          bg-gradient-to-r
          from-transparent
          via-white/40
          to-transparent
          opacity-60
        "
      />

      {/* Soft inner light */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -right-14
          -top-14
          h-40
          w-40
          rounded-full
          bg-white/[0.045]
          blur-3xl
          transition
          duration-500
          group-hover:bg-white/[0.07]
        "
      />

      <div
        className="
          relative
          z-10
          flex
          h-full
          flex-col
        "
      >
        {/* Badges */}

        <div
          className="
            flex
            min-h-8
            flex-wrap
            items-center
            gap-2
          "
        >
          {circular.saleType && (
            <span
              className="
                rounded-full
                border
                border-white/10
                bg-white/[0.045]
                px-3
                py-1.5
                text-[10px]
                font-medium
                text-white/55
                backdrop-blur-sm
              "
            >
              {circular.saleType}
            </span>
          )}

          {status && (
            <span
              className={`
                rounded-full
                border
                px-3
                py-1.5
                text-[10px]
                font-medium
                backdrop-blur-sm
                ${status.className}
              `}
            >
              {status.label}
            </span>
          )}

          {featured && (
            <span
              className="
                mr-auto
                flex
                items-center
                gap-1.5
                text-[9px]
                tracking-[0.18em]
                text-white/25
              "
            >
              <span
                className="
                  h-1
                  w-1
                  rounded-full
                  bg-white/40
                "
              />

              NEW
            </span>
          )}
        </div>

        {/* Title */}

        <h3
          className="
            mt-7
            text-xl
            font-semibold
            leading-8
            text-white/90
            transition-colors
            duration-300
            group-hover:text-white
          "
        >
          {circular.title ||
            "بخشنامه فروش"}
        </h3>

        {/* Description */}

        {circular.description && (
          <p
            className="
              mt-4
              line-clamp-3
              text-sm
              leading-7
              text-white/38
            "
          >
            {
              circular.description
            }
          </p>
        )}

        {/* Dates */}

        <div
          className="
            mt-7
            space-y-3
            border-t
            border-white/[0.07]
            pt-5
          "
        >
          {publishDate && (
            <DateRow
              label="تاریخ انتشار"
              value={
                publishDate
              }
            />
          )}

          {startDate && (
            <DateRow
              label="شروع فروش"
              value={
                startDate
              }
            />
          )}

          {endDate && (
            <DateRow
              label="پایان فروش"
              value={
                endDate
              }
            />
          )}
        </div>

        {/* PDF */}

        <div className="mt-auto pt-7">
          {pdfUrl ? (
            <a
              href={
                pdfUrl
              }
              target="_blank"
              rel="noopener noreferrer"
              className="
                flex
                w-full
                items-center
                justify-between
                rounded-2xl
                border
                border-white/10
                bg-white/[0.045]
                px-4
                py-3.5
                text-sm
                font-medium
                text-white/70
                transition
                duration-300
                hover:border-white/25
                hover:bg-white
                hover:text-black
              "
            >
              <span>
                مشاهده بخشنامه PDF
              </span>

              <span
                dir="ltr"
                className="
                  text-base
                  transition-transform
                  duration-300
                  group-hover:-translate-x-1
                "
              >
                ↗
              </span>
            </a>
          ) : (
            <div
              className="
                rounded-2xl
                border
                border-white/[0.06]
                bg-white/[0.025]
                px-4
                py-3.5
                text-center
                text-xs
                text-white/25
              "
            >
              فایل PDF در دسترس نیست
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
};

// =====================================================
// Date Row
// =====================================================

const DateRow = ({
  label,
  value,
}) => (
  <div
    className="
      flex
      items-center
      justify-between
      gap-4
      text-xs
    "
  >
    <span className="text-white/25">
      {label}
    </span>

    <span className="font-medium text-white/55">
      {value}
    </span>
  </div>
);

export default SalesCircularsSection;