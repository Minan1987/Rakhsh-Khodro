import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Swiper,
  SwiperSlide,
} from "swiper/react";

import {
  Navigation,
  Autoplay,
} from "swiper/modules";

import {
  heroSlides,
} from "../assets/data";

import "swiper/css";
import "swiper/css/navigation";

// =====================================================
// Hero
// =====================================================
//
// Performance:
// 1) فقط ویدیوی اسلاید Active دارای src است.
// 2) وقتی Hero از Viewport خارج شود Video متوقف می‌شود.
// 3) Swiper Autoplay خارج از Hero متوقف می‌شود.
// 4) Scroll Indicator کاربر را به سکشن بعدی می‌برد.
// =====================================================

const Hero = () => {
  const sectionRef =
    useRef(null);

  const swiperRef =
    useRef(null);

  const activeVideoRef =
    useRef(null);

  const [
    activeIndex,
    setActiveIndex,
  ] = useState(0);

  const [
    isHeroVisible,
    setIsHeroVisible,
  ] = useState(true);

  // =====================================================
  // Watch Hero Visibility
  // =====================================================

  useEffect(() => {
    const section =
      sectionRef.current;

    if (!section) {
      return;
    }

    const observer =
      new IntersectionObserver(
        ([entry]) => {
          setIsHeroVisible(
            entry.isIntersecting
          );
        },
        {
          threshold: 0.15,
        }
      );

    observer.observe(
      section
    );

    return () => {
      observer.disconnect();
    };
  }, []);

  // =====================================================
  // Pause / Resume Video + Swiper
  // =====================================================

  useEffect(() => {
    const swiper =
      swiperRef.current;

    const video =
      activeVideoRef.current;

    if (isHeroVisible) {
      swiper?.autoplay?.start();

      if (video) {
        video
          .play()
          .catch(() => {
            // Autoplay ممکن است توسط مرورگر محدود شود.
          });
      }

      return;
    }

    swiper?.autoplay?.stop();

    if (video) {
      video.pause();
    }
  }, [
    isHeroVisible,
    activeIndex,
  ]);

  // =====================================================
  // Scroll To Next Section
  // =====================================================

  const handleScrollDown =
    () => {
      const hero =
        sectionRef.current;

      if (!hero) {
        return;
      }

      const nextSection =
        hero.nextElementSibling;

      if (nextSection) {
        nextSection.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });

        return;
      }

      // Fallback
      window.scrollTo({
        top:
          hero.offsetTop +
          hero.offsetHeight,

        behavior: "smooth",
      });
    };

  // =====================================================
  // UI
  // =====================================================

  return (
    <section
      ref={sectionRef}
      className="
        relative
        bg-black
      "
    >
      <h1 className="sr-only">
        رخش خودرو پارس | عرضه و فروش خودروهای وارداتی BYD و Toyota
      </h1>

      {/* =================================================
          SWIPER
      ================================================= */}

      <div className="h-screen w-full">
        <Swiper
          modules={[
            Navigation,
            Autoplay,
          ]}
          navigation={false}
          autoplay={{
            delay: 30000,
            disableOnInteraction:
              false,
          }}
          loop={
            heroSlides.length > 1
          }
          speed={700}
          className="h-full w-full"
          onSwiper={(
            swiper
          ) => {
            swiperRef.current =
              swiper;

            setActiveIndex(
              swiper.realIndex ||
                0
            );
          }}
          onSlideChange={(
            swiper
          ) => {
            setActiveIndex(
              swiper.realIndex
            );
          }}
        >
          {heroSlides.map(
            (
              slide,
              index
            ) => {
              const isActive =
                index ===
                activeIndex;

              return (
                <SwiperSlide
                  key={
                    slide.id
                  }
                  className="
                    h-full
                    w-full
                    bg-black
                  "
                >
                  {slide.type ===
                  "image" ? (
                    <img
                      src={
                        slide.src
                      }
                      alt={slide.alt || "رخش خودرو پارس - خودروهای وارداتی"}
                      loading={
                        isActive
                          ? "eager"
                          : "lazy"
                      }
                      decoding="async"
                      fetchPriority={
                        isActive
                          ? "high"
                          : "low"
                      }
                      className="
                        h-full
                        w-full
                        object-cover
                      "
                    />
                  ) : isActive ? (
                    <video
                      key={
                        slide.src
                      }
                      ref={
                        activeVideoRef
                      }
                      src={
                        slide.src
                      }
                      autoPlay={
                        isHeroVisible
                      }
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      disablePictureInPicture
                      controls={false}
                      className="
                        h-full
                        w-full
                        object-cover
                      "
                    />
                  ) : (
                    <div
                      className="
                        h-full
                        w-full
                        bg-black
                      "
                      aria-hidden="true"
                    />
                  )}
                </SwiperSlide>
              );
            }
          )}
        </Swiper>
      </div>

      {/* =================================================
          BOTTOM FADE

          باعث میشه Scroll Indicator روی عکس‌های روشن
          هم همیشه واضح دیده بشه.
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          bottom-0
          left-0
          right-0
          z-20
          h-32
          bg-gradient-to-t
          from-black/60
          via-black/15
          to-transparent
        "
      />

      {/* =================================================
          SCROLL INDICATOR
      ================================================= */}

      <button
        type="button"
        onClick={
          handleScrollDown
        }
        aria-label="مشاهده ادامه صفحه"
        className="
          group
          absolute
          bottom-5
          left-1/2
          z-30
          flex
          -translate-x-1/2
          flex-col
          items-center
          gap-2
          rounded-full
          px-4
          py-2
          text-white
          outline-none
          transition
          duration-300

          hover:bg-black/20

          focus-visible:ring-1
          focus-visible:ring-white/40

          sm:bottom-7
        "
      >
        {/* Text */}

        <span
          className="
            text-[9px]
            font-light
            tracking-[0.28em]
            text-white/45
            transition
            duration-300

            group-hover:text-white/75
          "
        >
          SCROLL
        </span>

        {/* Mouse Shape */}

        <span
          className="
            relative
            block
            h-[30px]
            w-[18px]
            rounded-full
            border
            border-white/35
            transition
            duration-300

            group-hover:border-white/60
          "
        >
          {/* Moving Dot */}

          <span
            className="
              hero-scroll-dot
              absolute
              left-1/2
              top-[5px]
              h-[4px]
              w-[2px]
              -translate-x-1/2
              rounded-full
              bg-white/80
            "
          />
        </span>

        {/* Arrow */}

        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="
            hero-scroll-arrow
            h-3.5
            w-3.5
            text-white/45
            transition
            duration-300

            group-hover:text-white/80
          "
        >
          <path
            d="M6 9L12 15L18 9"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* =================================================
          ANIMATION
      ================================================= */}

      <style>
        {`
          @keyframes heroScrollDot {
            0% {
              opacity: 0;
              transform: translate(-50%, 0);
            }

            20% {
              opacity: 1;
            }

            70% {
              opacity: 1;
            }

            100% {
              opacity: 0;
              transform: translate(-50%, 11px);
            }
          }

          @keyframes heroScrollArrow {
            0%,
            100% {
              transform: translateY(0);
              opacity: 0.45;
            }

            50% {
              transform: translateY(3px);
              opacity: 0.9;
            }
          }

          .hero-scroll-dot {
            animation:
              heroScrollDot
              1.8s
              ease-in-out
              infinite;
          }

          .hero-scroll-arrow {
            animation:
              heroScrollArrow
              1.8s
              ease-in-out
              infinite;
          }

          @media (
            prefers-reduced-motion:
            reduce
          ) {
            .hero-scroll-dot,
            .hero-scroll-arrow {
              animation: none;
            }
          }
        `}
      </style>
    </section>
  );
};

export default Hero;