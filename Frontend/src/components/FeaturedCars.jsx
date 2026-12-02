import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  Swiper,
  SwiperSlide,
} from "swiper/react";

import {
  Autoplay,
} from "swiper/modules";

import "swiper/css";

const API_URL = import.meta.env.VITE_API_URL;

const VEHICLES_CACHE_KEY =
  "rakhshFeaturedVehiclesCacheV2";

const VEHICLES_CACHE_TTL =
  5 * 60 * 1000;

// =====================================================
// Media URL
// Windows "\" paths -> Web "/" paths
// =====================================================

const getMediaUrl = (path) => {
  if (!path) return "";

  const cleanPath =
    String(path)
      .trim()
      .replace(/\\/g, "/")
      .replace(/\/+$/, "");

  if (!cleanPath) {
    return "";
  }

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

// =====================================================
// Cache
// =====================================================

const readVehiclesCache = () => {
  try {
    const raw =
      sessionStorage.getItem(
        VEHICLES_CACHE_KEY
      );

    if (!raw) {
      return null;
    }

    const parsed =
      JSON.parse(raw);

    if (
      !parsed ||
      !Array.isArray(
        parsed.data
      ) ||
      !parsed.savedAt
    ) {
      return null;
    }

    const isExpired =
      Date.now() -
        Number(
          parsed.savedAt
        ) >
      VEHICLES_CACHE_TTL;

    if (isExpired) {
      sessionStorage.removeItem(
        VEHICLES_CACHE_KEY
      );

      return null;
    }

    return parsed.data;
  } catch {
    return null;
  }
};

const writeVehiclesCache = (
  data
) => {
  try {
    sessionStorage.setItem(
      VEHICLES_CACHE_KEY,
      JSON.stringify({
        savedAt:
          Date.now(),
        data,
      })
    );
  } catch {
    // Cache failure must not break UI
  }
};

// =====================================================
// Which slides should have an actual image src?
//
// Active + previous + next only.
// Prevents all vehicle images downloading at once.
// =====================================================

const shouldLoadSlideImage = (
  index,
  activeIndex
) => {
  // Performance:
  // Only the currently visible vehicle gets a real image src.
  // Previous / next slides stay as lightweight placeholders
  // until they actually become active.
  return index === activeIndex;
};

// =====================================================
// Slide Content
// =====================================================

const AnimatedSlideContent = ({
  carName,
  carId,
  isActive,
}) => {
  return (
    <div
      className={`
        absolute
        inset-0
        z-20
        flex
        flex-col
        items-start
        justify-end
        p-6
        pb-16
        text-right
        transition-all
        duration-700
        md:p-12
        md:pb-20

        ${
          isActive
            ? "translate-y-0 opacity-100"
            : "translate-y-3 opacity-0"
        }
      `}
    >
      <h2
        className="
          mb-3
          text-right
          text-3xl
          font-bold
          text-white
          drop-shadow-lg
          md:text-5xl
        "
      >
        {carName}
      </h2>

      <div className="mt-3 md:mt-5">
        <Link
          to={`/car/${carId}`}
          className="
            inline-flex
            rounded-full
            bg-white
            px-6
            py-3
            text-sm
            font-medium
            text-black
            shadow-lg
            transition
            duration-300
            hover:scale-[1.03]
            hover:bg-gray-200
          "
        >
          دریافت اطلاعات بیشتر
        </Link>
      </div>
    </div>
  );
};

// =====================================================
// Featured Cars
// =====================================================

const FeaturedCars = () => {
  const swiperRef =
    useRef(null);

  const cachedCars =
    useMemo(
      () =>
        readVehiclesCache(),
      []
    );

  const [cars, setCars] =
    useState(
      cachedCars || []
    );

  const [
    activeIndex,
    setActiveIndex,
  ] = useState(0);

  const [loading, setLoading] =
    useState(
      !cachedCars
    );

  const [error, setError] =
    useState(false);

  // =====================================================
  // Fetch Featured Vehicles (lightweight endpoint)
  // =====================================================

  useEffect(() => {
    const controller =
      new AbortController();

    const fetchCars =
      async () => {
        try {
          // If cache exists, keep UI visible
          // and refresh silently.
          if (!cachedCars) {
            setLoading(true);
          }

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
              "خطا در دریافت اطلاعات خودروها"
            );
          }

          const data =
            await response.json();

          const normalizedCars =
            Array.isArray(data)
              ? data
              : [];

          setCars(
            normalizedCars
          );

          writeVehiclesCache(
            normalizedCars
          );
        } catch (err) {
          if (
            err?.name ===
            "AbortError"
          ) {
            return;
          }

          console.error(
            "Vehicle API Error:",
            err
          );

          // If cached data is already visible,
          // don't replace it with an error page.
          if (
            !cachedCars ||
            cachedCars.length ===
              0
          ) {
            setError(true);
          }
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
  }, [cachedCars]);

  // =====================================================
  // Loading
  // Smaller loader: does not block a full screen
  // =====================================================

  if (loading) {
    return (
      <section
        dir="rtl"
        className="
          relative
          mt-10
          flex
          h-[100svh]
          min-h-[640px]
          w-full
          items-center
          justify-center
          overflow-hidden
          bg-[#050505]
          text-white
          md:mt-14
        "
      >
        <div
          className="
            absolute
            inset-0
            bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.055),transparent_42%)]
          "
        />

        <div
          className="
            relative
            z-10
            text-center
          "
        >
          <div
            className="
              mx-auto
              mb-5
              h-8
              w-8
              animate-spin
              rounded-full
              border-2
              border-white/10
              border-t-white/70
            "
          />

          <div className="mb-2 text-[10px] tracking-[0.3em] text-white/25">
            RAKHSH KHODRO
          </div>

          <div className="text-sm text-white/45">
            در حال دریافت خودروها...
          </div>
        </div>
      </section>
    );
  }

  // =====================================================
  // Error
  // =====================================================

  if (error) {
    return (
      <section
        dir="rtl"
        className="
          relative
          mt-10
          flex
          h-[100svh]
          min-h-[640px]
          w-full
          items-center
          justify-center
          bg-[#050505]
          text-white
          md:mt-14
        "
      >
        <div className="px-5 text-center">
          <div className="mb-3 text-xl font-bold">
            خطا در دریافت اطلاعات
          </div>

          <p className="text-sm text-white/40">
            اتصال به سرور برقرار نشد.
          </p>
        </div>
      </section>
    );
  }

  // =====================================================
  // Empty
  // =====================================================

  if (
    cars.length ===
    0
  ) {
    return (
      <section
        dir="rtl"
        className="
          relative
          mt-10
          flex
          h-[100svh]
          min-h-[640px]
          w-full
          items-center
          justify-center
          bg-[#050505]
          text-white
          md:mt-14
        "
      >
        <div className="text-center text-white/60">
          خودرویی برای نمایش وجود ندارد.
        </div>
      </section>
    );
  }

  // =====================================================
  // Main
  // =====================================================

  return (
    <section
      dir="rtl"
      className="
        relative
        h-[100svh]
        min-h-[640px]
        w-full
        overflow-hidden
        bg-[#050505]
        "
    >
      {/* =================================================
          Vehicle Navigation
      ================================================= */}

      <div
        className="
          absolute
          left-0
          right-0
          top-[92px]
          z-30
          flex
          flex-wrap
          items-center
          justify-center
          gap-2
          px-3
          md:top-[104px]
          md:gap-3
          md:px-5
        "
      >
        {cars.map(
          (
            car,
            index
          ) => (
            <button
              key={
                car.id
              }
              type="button"
              onClick={() => {
                swiperRef
                  .current
                  ?.slideToLoop(
                    index
                  );
              }}
              className={`
                relative
                rounded-full
                px-3
                py-2
                text-center
                transition
                duration-300
                md:px-4
                md:py-2.5

                ${
                  activeIndex ===
                  index
                    ? "bg-white text-black shadow-lg"
                    : "border border-white/[0.06] bg-black/25 text-white/65 backdrop-blur-sm hover:bg-white/10 hover:text-white"
                }
              `}
            >
              <span
                className="
                  whitespace-nowrap
                  text-[11px]
                  font-medium
                  md:text-sm
                "
              >
                {car.name}
              </span>
            </button>
          )
        )}
      </div>

      {/* =================================================
          Swiper
      ================================================= */}

      <Swiper
        className="h-full w-full"
        onSwiper={(
          swiper
        ) => {
          swiperRef.current =
            swiper;
        }}
        onSlideChange={(
          swiper
        ) => {
          setActiveIndex(
            swiper.realIndex
          );
        }}
        loop={
          cars.length > 1
        }
        speed={750}
        autoplay={
          cars.length > 1
            ? {
                delay: 5000,
                disableOnInteraction:
                  false,
                pauseOnMouseEnter:
                  true,
              }
            : false
        }
        modules={[
          Autoplay,
        ]}
      >
        {cars.map(
          (
            car,
            index
          ) => {
            const imageUrl =
              getMediaUrl(
                car.image
              );

            const loadImage =
              shouldLoadSlideImage(
                index,
                activeIndex
              );

            return (
              <SwiperSlide
                key={
                  car.id
                }
                className="h-full w-full"
              >
                <div
                  className="
                    relative
                    h-full
                    w-full
                    overflow-hidden
                    bg-[#080808]
                  "
                >
                  {/* =============================================
                      Vehicle Image
                  ============================================= */}

                  {loadImage &&
                  imageUrl ? (
                    <img
                      src={
                        imageUrl
                      }
                      alt={
                        car.name
                      }
                      loading={
                        index ===
                        activeIndex
                          ? "eager"
                          : "lazy"
                      }
                      decoding="async"
                      fetchPriority={
                        index ===
                        activeIndex
                          ? "high"
                          : "low"
                      }
                      className="
                        absolute
                        inset-0
                        z-0
                        h-full
                        w-full
                        object-cover
                        object-center
                      "
                      onError={(
                        event
                      ) => {
                        console.error(
                          "Car image failed:",
                          imageUrl
                        );

                        event.currentTarget.style.display =
                          "none";
                      }}
                    />
                  ) : (
                    <div
                      className="
                        absolute
                        inset-0
                        z-0
                        bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.04),transparent_50%)]
                      "
                    />
                  )}

                  {/* =============================================
                      Overlay
                  ============================================= */}

                  <div
                    className="
                      absolute
                      inset-0
                      z-10
                      bg-gradient-to-t
                      from-black/85
                      via-black/20
                      to-black/25
                    "
                  />

                  {/* =============================================
                      Content
                  ============================================= */}

                  <AnimatedSlideContent
                    carName={
                      car.name
                    }
                    carId={
                      car.id
                    }
                    isActive={
                      index ===
                      activeIndex
                    }
                  />
                </div>
              </SwiperSlide>
            );
          }
        )}
      </Swiper>
    </section>
  );
};

export default FeaturedCars;