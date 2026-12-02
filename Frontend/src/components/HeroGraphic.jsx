import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

import bydpromo from "../assets/bydpromo.mp4";
const logoImg2 = "/rakhsh-logo.svg";

const HeroGraphic = () => {
  const videoRef =
    useRef(null);

  const sectionRef =
    useRef(null);

  const logoTimerRef =
    useRef(null);

  const shouldReduceMotion =
    useReducedMotion();

  const [
    isVisible,
    setIsVisible,
  ] = useState(false);

  const [
    hasStarted,
    setHasStarted,
  ] = useState(false);

  const [
    showLogo,
    setShowLogo,
  ] = useState(false);

  const [
    showContent,
    setShowContent,
  ] = useState(false);

  const [
    videoEnded,
    setVideoEnded,
  ] = useState(false);

  // =====================================================
  // Scroll Motion
  // =====================================================

  const {
    scrollYProgress,
  } = useScroll({
    target:
      sectionRef,

    offset: [
      "start end",
      "end start",
    ],
  });

  const videoScale =
    useTransform(
      scrollYProgress,
      [0, 0.5, 1],
      shouldReduceMotion
        ? [1, 1, 1]
        : [
            1.035,
            1,
            1.075,
          ]
    );

  const contentY =
    useTransform(
      scrollYProgress,
      [0, 1],
      shouldReduceMotion
        ? [0, 0]
        : [30, -45]
    );

  const contentOpacity =
    useTransform(
      scrollYProgress,
      [
        0,
        0.2,
        0.86,
        1,
      ],
      [
        0.2,
        1,
        1,
        0.6,
      ]
    );

  // =====================================================
  // Start only when the section is actually near viewport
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
          setIsVisible(
            entry.isIntersecting
          );

          if (
            entry.isIntersecting &&
            !hasStarted
          ) {
            setHasStarted(true);
          }
        },
        {
          threshold: 0.25,
          rootMargin:
            "120px 0px 120px 0px",
        }
      );

    observer.observe(
      section
    );

    return () => {
      observer.disconnect();
    };
  }, [hasStarted]);

  // =====================================================
  // Logo intro
  // =====================================================

  useEffect(() => {
    if (
      !hasStarted
    ) {
      return;
    }

    setShowLogo(true);

    logoTimerRef.current =
      window.setTimeout(
        () => {
          setShowLogo(false);
          setShowContent(true);
        },
        shouldReduceMotion
          ? 500
          : 1250
      );

    return () => {
      if (
        logoTimerRef.current
      ) {
        window.clearTimeout(
          logoTimerRef.current
        );
      }
    };
  }, [
    hasStarted,
    shouldReduceMotion,
  ]);

  // =====================================================
  // Video play / pause based on visibility
  // =====================================================

  useEffect(() => {
    const video =
      videoRef.current;

    if (
      !video ||
      !showContent
    ) {
      return;
    }

    const startVideo =
      async () => {
        try {
          if (
            Number.isFinite(
              video.duration
            ) &&
            video.duration >
              2.5
          ) {
            video.currentTime =
              2.5;
          }

          if (
            isVisible
          ) {
            await video.play();
          }
        } catch (error) {
          console.log(
            "Video play blocked:",
            error
          );
        }
      };

    const handleLoadedMetadata =
      () => {
        startVideo();
      };

    if (
      video.readyState >=
      1
    ) {
      startVideo();
    } else {
      video.addEventListener(
        "loadedmetadata",
        handleLoadedMetadata,
        {
          once: true,
        }
      );
    }

    return () => {
      video.removeEventListener(
        "loadedmetadata",
        handleLoadedMetadata
      );
    };
  }, [
    showContent,
  ]);

  useEffect(() => {
    const video =
      videoRef.current;

    if (
      !video ||
      !showContent ||
      videoEnded
    ) {
      return;
    }

    if (
      isVisible
    ) {
      video
        .play()
        .catch(() => {});
    } else {
      video.pause();
    }
  }, [
    isVisible,
    showContent,
    videoEnded,
  ]);

  // =====================================================
  // Video ended
  // =====================================================

  useEffect(() => {
    const video =
      videoRef.current;

    if (!video) {
      return;
    }

    const handleEnded =
      () => {
        video.pause();
        setVideoEnded(true);
      };

    video.addEventListener(
      "ended",
      handleEnded
    );

    return () => {
      video.removeEventListener(
        "ended",
        handleEnded
      );
    };
  }, [
    showContent,
  ]);

  // =====================================================
  // UI
  // =====================================================

  return (
    <section
      ref={
        sectionRef
      }
      className="
        relative
        h-[100svh]
        min-h-[640px]
        w-full
        overflow-hidden
        bg-[#030303]
      "
    >
      {/* =================================================
          VIDEO
          preload=metadata avoids downloading the whole
          large MP4 before it is actually needed.
      ================================================= */}

      <AnimatePresence>
        {showContent && (
          <motion.video
            key="video"
            ref={
              videoRef
            }
            src={
              bydpromo
            }
            muted
            playsInline
            preload="metadata"
            disablePictureInPicture
            style={{
              scale:
                videoScale,
            }}
            className="
              absolute
              inset-0
              h-full
              w-full
              object-cover
              object-center
              will-change-transform
            "
            initial={
              shouldReduceMotion
                ? {
                    opacity:
                      1,
                  }
                : {
                    opacity:
                      0,
                  }
            }
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            transition={{
              duration:
                shouldReduceMotion
                  ? 0
                  : 0.8,
            }}
          />
        )}
      </AnimatePresence>

      {/* Main dark overlay */}

      <div
        className="
          pointer-events-none
          absolute
          inset-0
          z-10
          bg-black/45
        "
      />

      {/* Silver vignette */}

      <div
        className="
          pointer-events-none
          absolute
          inset-0
          z-10
          bg-[radial-gradient(circle_at_center,transparent_30%,rgba(0,0,0,0.74)_100%)]
        "
      />

      {/* =================================================
          LIGHT SWEEP
          Kept lightweight: no giant mix-blend + blur combo.
      ================================================= */}

      <AnimatePresence>
        {showContent &&
          !videoEnded &&
          !shouldReduceMotion && (
            <motion.div
              className="
                pointer-events-none
                absolute
                top-0
                -left-[35%]
                z-20
                h-full
                w-[24%]
                rotate-[10deg]
                bg-gradient-to-r
                from-transparent
                via-white/[0.11]
                to-transparent
                blur-lg
              "
              initial={{
                x:
                  "-120%",
                opacity:
                  0,
              }}
              animate={{
                x: [
                  "-120%",
                  "430%",
                ],
                opacity: [
                  0,
                  0.65,
                  0,
                ],
              }}
              transition={{
                delay:
                  0.7,
                duration:
                  1.9,
                ease:
                  "easeInOut",
              }}
            />
          )}
      </AnimatePresence>

      {/* Bottom silver sweep */}

      <AnimatePresence>
        {showContent &&
          !videoEnded &&
          !shouldReduceMotion && (
            <motion.div
              className="
                pointer-events-none
                absolute
                bottom-[14%]
                -left-[30%]
                z-20
                h-24
                w-[34%]
                -rotate-[7deg]
                bg-gradient-to-r
                from-transparent
                via-zinc-200/[0.10]
                to-transparent
                blur-xl
              "
              initial={{
                x:
                  "-100%",
                opacity:
                  0,
              }}
              animate={{
                x: [
                  "-100%",
                  "380%",
                ],
                opacity: [
                  0,
                  0.5,
                  0,
                ],
              }}
              transition={{
                delay:
                  1.25,
                duration:
                  2.1,
                ease:
                  "easeInOut",
              }}
            />
          )}
      </AnimatePresence>

      {/* =================================================
          LOGO INTRO
      ================================================= */}

      <AnimatePresence>
        {showLogo && (
          <motion.div
            className="
              absolute
              inset-0
              z-40
              flex
              items-center
              justify-center
              bg-black
            "
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            transition={{
              duration:
                shouldReduceMotion
                  ? 0.15
                  : 0.45,
            }}
          >
            <motion.img
              src={
                logoImg2
              }
              alt="Rakhsh Khodro"
              loading="lazy"
              decoding="async"
              className="
                relative
                z-10
                w-40
                md:w-56
                drop-shadow-[0_0_18px_rgba(255,255,255,0.40)]
              "
              initial={
                shouldReduceMotion
                  ? {
                      opacity:
                        1,
                    }
                  : {
                      opacity:
                        0,
                      scale:
                        0.88,
                    }
              }
              animate={{
                opacity: 1,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                scale:
                  shouldReduceMotion
                    ? 1
                    : 1.05,
              }}
              transition={{
                duration:
                  shouldReduceMotion
                    ? 0
                    : 0.65,
              }}
            />

            <div
              className="
                pointer-events-none
                absolute
                h-52
                w-52
                rounded-full
                bg-zinc-100/[0.06]
                blur-[70px]
                md:h-64
                md:w-64
              "
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* =================================================
          CONTENT
      ================================================= */}

      <AnimatePresence>
        {showContent && (
          <motion.div
            style={{
              y:
                contentY,
              opacity:
                contentOpacity,
            }}
            className="
              relative
              z-30
              flex
              h-full
              items-center
              px-6
              md:px-16
              lg:px-24
            "
          >
            <motion.div
              initial={
                shouldReduceMotion
                  ? {
                      opacity:
                        1,
                    }
                  : {
                      opacity:
                        0,
                      x: -35,
                    }
              }
              animate={{
                opacity: 1,
                x: 0,
              }}
              transition={{
                delay:
                  shouldReduceMotion
                    ? 0
                    : 0.2,
                duration:
                  shouldReduceMotion
                    ? 0
                    : 0.7,
              }}
              className="
                max-w-2xl
                text-white
              "
            >
              <div
                className="
                  inline-block
                  text-center
                "
              >
                <h2
                  className="
                    text-4xl
                    font-semibold
                    leading-tight
                    md:text-6xl
                    lg:text-7xl
                  "
                >
                  رخش خودرو پارس
                </h2>

                <div
                  className="
                    relative
                    mt-4
                    flex
                    justify-center
                  "
                >
                  <motion.div
                    initial={{
                      scaleX:
                        shouldReduceMotion
                          ? 1
                          : 0,
                      opacity:
                        shouldReduceMotion
                          ? 1
                          : 0,
                    }}
                    animate={{
                      scaleX: 1,
                      opacity: 1,
                    }}
                    transition={{
                      delay:
                        shouldReduceMotion
                          ? 0
                          : 0.45,
                      duration:
                        shouldReduceMotion
                          ? 0
                          : 0.7,
                    }}
                    className="
                      h-[2px]
                      w-40
                      origin-center
                      rounded-full
                      bg-gradient-to-r
                      from-transparent
                      via-white/75
                      to-transparent
                      md:w-56
                    "
                  />

                  <div
                    className="
                      pointer-events-none
                      absolute
                      h-4
                      w-40
                      rounded-full
                      bg-zinc-100/[0.12]
                      blur-xl
                      md:w-56
                    "
                  />
                </div>
              </div>

              <p
                dir="rtl"
                className="
                  mx-auto
                  mt-6
                  max-w-xl
                  text-center
                  text-lg
                  font-light
                  leading-8
                  text-white/80
                  md:text-xl
                "
              >
                نماینده رسمی برند
                <span className="font-semibold text-white">
                  {" "}
                  BYD{" "}
                </span>
                و
                <span className="font-semibold text-white">
                  {" "}
                  TOYOTA{" "}
                </span>
              </p>

              <div
                className="
                  mt-8
                  flex
                  justify-center
                "
              >
                <Link
                  to="/listing"
                  className="
                    rounded-full
                    bg-white
                    px-7
                    py-3
                    text-sm
                    font-medium
                    text-black
                    transition
                    duration-300
                    hover:bg-white/85
                  "
                >
                  مشاهده خودروها
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =================================================
          STATIC SILVER GLOWS
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          bottom-[-6%]
          left-1/2
          z-10
          h-36
          w-[65%]
          -translate-x-1/2
          rounded-full
          bg-zinc-200/[0.055]
          blur-[90px]
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          left-0
          top-0
          z-10
          h-32
          w-full
          bg-gradient-to-b
          from-black/80
          to-transparent
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          bottom-0
          left-0
          z-10
          h-48
          w-full
          bg-gradient-to-t
          from-black/90
          to-transparent
        "
      />
    </section>
  );
};

export default HeroGraphic;