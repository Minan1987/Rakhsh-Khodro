import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

// =====================================================
// Media URL Helper
// =====================================================

const getMediaUrl = (path) => {
  if (!path) {
    return "";
  }

  const normalizedPath =
    String(path)
      .trim()
      .replace(/\\/g, "/");

  if (
    normalizedPath.startsWith(
      "http://"
    ) ||
    normalizedPath.startsWith(
      "https://"
    )
  ) {
    return normalizedPath;
  }

  return `${API_URL}${
    normalizedPath.startsWith("/")
      ? ""
      : "/"
  }${normalizedPath}`;
};

// =====================================================
// Listing
// =====================================================

const Listing = () => {
  const [activeTab, setActiveTab] =
    useState("همه");

  const [cars, setCars] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState(false);

  const tabs = [
    "همه",
    "Toyota",
    "BYD",
  ];

  // =====================================================
  // Fetch lightweight vehicle list
  // =====================================================

  useEffect(() => {
    const controller =
      new AbortController();

    const fetchCars =
      async () => {
        try {
          setLoading(true);
          setError(false);

          const response =
            await fetch(
              `${API_URL}/api/Vehicle/featured`,
              {
                signal:
                  controller.signal,

                headers: {
                  Accept:
                    "application/json",
                },
              }
            );

          if (!response.ok) {
            throw new Error(
              "خطا در دریافت خودروها"
            );
          }

          const data =
            await response.json();

          setCars(
            Array.isArray(data)
              ? data
              : []
          );
        } catch (err) {
          if (
            err?.name ===
            "AbortError"
          ) {
            return;
          }

          console.error(
            "Listing API Error:",
            err
          );

          setError(true);
        } finally {
          if (
            !controller
              .signal
              .aborted
          ) {
            setLoading(false);
          }
        }
      };

    fetchCars();

    return () => {
      controller.abort();
    };
  }, []);

  // =====================================================
  // Filter
  // =====================================================

  const filteredProducts =
    useMemo(() => {
      if (
        activeTab ===
        "همه"
      ) {
        return cars;
      }

      return cars.filter(
        (car) =>
          car.brand ===
          activeTab
      );
    }, [
      cars,
      activeTab,
    ]);

  // =====================================================
  // Loading
  // =====================================================

  if (loading) {
    return (
      <div
        dir="rtl"
        className="
          flex
          min-h-screen
          items-center
          justify-center
          bg-black
          text-white
        "
      >
        <div className="text-center">
          <div
            className="
              mb-4
              text-xs
              tracking-[0.35em]
              text-white/30
            "
          >
            RAKHSH KHODRO
          </div>

          <p
            className="
              text-lg
              text-white/60
            "
          >
            در حال دریافت خودروها...
          </p>
        </div>
      </div>
    );
  }

  // =====================================================
  // Error
  // =====================================================

  if (error) {
    return (
      <div
        dir="rtl"
        className="
          flex
          min-h-screen
          items-center
          justify-center
          bg-black
          px-6
          text-white
        "
      >
        <div className="text-center">
          <div
            className="
              mb-4
              text-2xl
              font-semibold
            "
          >
            خطا در دریافت خودروها
          </div>

          <p
            className="
              text-sm
              text-white/40
            "
          >
            اتصال به سرور برقرار نشد.
          </p>
        </div>
      </div>
    );
  }

  // =====================================================
  // Main
  // =====================================================

  return (
    <div
      dir="rtl"
      className="
        relative
        mt-16
        min-h-screen
        overflow-hidden
        bg-black
        pb-24
        pt-20
      "
    >
      {/* =================================================
          Background Lights
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          -left-40
          top-0
          h-[500px]
          w-[500px]
          rounded-full
          bg-white/10
          blur-[120px]
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          -right-40
          bottom-0
          h-[500px]
          w-[500px]
          rounded-full
          bg-white/5
          blur-[120px]
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          left-1/2
          top-1/2
          h-[600px]
          w-[600px]
          -translate-x-1/2
          -translate-y-1/2
          rounded-full
          bg-white/[0.03]
          blur-[150px]
        "
      />

      <div
        className="
          relative
          z-10
          mx-auto
          max-w-6xl
          px-6
        "
      >
        {/* =================================================
            TITLE
        ================================================= */}

        <div
          className="
            mb-20
            text-center
          "
        >
          <h1
            className="
              mb-3
              text-4xl
              font-extralight
              tracking-tight
              text-white
              sm:text-5xl
            "
          >
            مجموعه خودروها
          </h1>

          <p
            className="
              text-sm
              text-white/30
            "
          >
            {cars.length} خودرو در مجموعه
            رخش خودرو
          </p>
        </div>

        {/* =================================================
            TABS
        ================================================= */}

        <div
          className="
            mb-20
            flex
            justify-center
          "
        >
          <div
            className="
              flex
              max-w-full
              gap-2
              overflow-x-auto
              rounded-full
              border
              border-white/[0.06]
              bg-white/[0.04]
              p-1
              backdrop-blur-xl
            "
          >
            {tabs.map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() =>
                    setActiveTab(
                      tab
                    )
                  }
                  className={`
                    whitespace-nowrap
                    rounded-full
                    px-5
                    py-2.5
                    text-sm
                    font-light
                    tracking-widest
                    uppercase
                    transition-all
                    duration-500
                    sm:px-6

                    ${
                      activeTab ===
                      tab
                        ? `
                          border
                          border-white/20
                          bg-white/20
                          text-white
                          shadow-[0_0_20px_rgba(255,255,255,0.05)]
                          backdrop-blur-md
                        `
                        : `
                          border
                          border-transparent
                          text-white/40
                          hover:text-white/70
                        `
                    }
                  `}
                >
                  {tab}
                </button>
              )
            )}
          </div>
        </div>

        {/* =================================================
            CARS
        ================================================= */}

        {filteredProducts.length ===
        0 ? (
          <div
            className="
              py-20
              text-center
              text-white/40
            "
          >
            خودرویی در این دسته وجود
            ندارد.
          </div>
        ) : (
          <div
            className="
              grid
              grid-cols-1
              gap-8
              md:grid-cols-2
              lg:grid-cols-3
            "
          >
            {filteredProducts.map(
              (car) => {
                const imageUrl =
                  getMediaUrl(
                    car.image
                  );

                return (
                  <Link
                    key={car.id}
                    to={`/car/${car.id}`}
                    className="
                      group
                      cursor-pointer
                      rounded-3xl
                      border
                      border-white/[0.06]
                      bg-white/[0.03]
                      p-4
                      pb-6
                      shadow-[0_8px_32px_rgba(0,0,0,0.4)]
                      backdrop-blur-2xl
                      transition-all
                      duration-700
                      hover:-translate-y-1
                      hover:border-white/[0.12]
                      hover:bg-white/[0.06]
                      hover:shadow-[0_16px_48px_rgba(0,0,0,0.6)]
                      focus:outline-none
                      focus:ring-1
                      focus:ring-white/20
                    "
                  >
                    {/* =============================================
                        IMAGE
                    ============================================= */}

                    <div
                      className="
                        mb-5
                        aspect-[4/3]
                        overflow-hidden
                        rounded-2xl
                        bg-white/[0.03]
                      "
                    >
                      {imageUrl ? (
                        <img
                          src={
                            imageUrl
                          }
                          alt={
                            car.name ||
                            "خودرو"
                          }
                          loading="lazy"
                          decoding="async"
                          className="
                            h-full
                            w-full
                            object-cover
                            transition-transform
                            duration-1000
                            ease-out
                            group-hover:scale-110
                          "
                          onError={(
                            event
                          ) => {
                            console.error(
                              "Listing image failed:",
                              imageUrl
                            );

                            event
                              .currentTarget
                              .style
                              .display =
                              "none";
                          }}
                        />
                      ) : (
                        <div
                          className="
                            flex
                            h-full
                            w-full
                            items-center
                            justify-center
                            text-sm
                            text-white/25
                          "
                        >
                          تصویر موجود نیست
                        </div>
                      )}
                    </div>

                    {/* =============================================
                        INFO
                    ============================================= */}

                    <div className="px-1">
                      <p
                        className="
                          mb-2
                          text-[10px]
                          font-light
                          uppercase
                          tracking-[0.25em]
                          text-white/35
                        "
                      >
                        {car.brand}
                      </p>

                      <h2
                        className="
                          mb-4
                          text-xl
                          font-light
                          tracking-tight
                          text-white/90
                        "
                      >
                        {car.name}
                      </h2>

                      <div
                        className="
                          mb-4
                          h-px
                          w-full
                          bg-gradient-to-r
                          from-white/10
                          via-white/5
                          to-transparent
                        "
                      />

                      <div
                        className="
                          flex
                          items-center
                          gap-2
                          text-white/50
                          transition-colors
                          duration-500
                          group-hover:text-white/80
                        "
                      >
                        <span
                          className="
                            text-xs
                            font-semibold
                            uppercase
                            tracking-widest
                          "
                        >
                          مشاهده جزئیات
                        </span>

                        <svg
                          className="
                            h-3.5
                            w-3.5
                            transition-transform
                            duration-500
                            group-hover:translate-x-1
                          "
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={
                              1
                            }
                            d="M17 8l4 4m0 0l-4 4m4-4H3"
                          />
                        </svg>
                      </div>
                    </div>
                  </Link>
                );
              }
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Listing;