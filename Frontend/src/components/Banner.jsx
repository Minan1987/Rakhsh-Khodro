import React from "react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  Link,
} from "react-router-dom";

const Banner = () => {
  const shouldReduceMotion =
    useReducedMotion();

  return (
    <section
      dir="rtl"
      className="
        relative
        flex
        min-h-[88svh]
        w-full
        items-center
        overflow-hidden
        bg-[#030303]
        text-white
      "
    >
      {/* =================================================
          BACKGROUND
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          inset-0
          bg-[linear-gradient(125deg,#020202_0%,#090909_38%,#111111_58%,#050505_100%)]
        "
      />

      {/* Silver ambient light - right */}

      <div
        className="
          pointer-events-none
          absolute
          -right-[18rem]
          top-1/2
          h-[48rem]
          w-[48rem]
          -translate-y-1/2
          rounded-full
          bg-zinc-200/[0.07]
          blur-[120px]
        "
      />

      {/* Silver ambient light - left */}

      <div
        className="
          pointer-events-none
          absolute
          -left-[16rem]
          bottom-[-18rem]
          h-[38rem]
          w-[38rem]
          rounded-full
          bg-white/[0.045]
          blur-[110px]
        "
      />

      {/* =================================================
          METALLIC DIAGONAL PLANES
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -left-[12%]
          top-[-20%]
          h-[145%]
          w-[40%]
          -rotate-[13deg]
          bg-gradient-to-r
          from-transparent
          via-white/[0.035]
          to-transparent
        "
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          right-[6%]
          top-[-30%]
          h-[150%]
          w-[16%]
          rotate-[12deg]
          bg-gradient-to-r
          from-transparent
          via-zinc-100/[0.04]
          to-transparent
        "
      />

      {/* =================================================
          ONE-TIME SILVER LIGHT SWEEP
      ================================================= */}

      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          initial={{
            x: "-120%",
            opacity: 0,
          }}
          whileInView={{
            x: "130%",
            opacity: [
              0,
              0.45,
              0,
            ],
          }}
          viewport={{
            once: true,
            amount: 0.3,
          }}
          transition={{
            duration: 2.1,
            ease: "easeInOut",
            delay: 0.15,
          }}
          className="
            pointer-events-none
            absolute
            inset-y-0
            left-0
            z-[2]
            w-[28%]
            -skew-x-[14deg]
            bg-gradient-to-r
            from-transparent
            via-white/[0.085]
            to-transparent
            blur-2xl
          "
        />
      )}

      {/* =================================================
          GIANT BACKGROUND TYPOGRAPHY
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-x-0
          top-1/2
          -translate-y-1/2
          select-none
          overflow-hidden
        "
      >
        <p
          className="
            whitespace-nowrap
            text-center
            text-[28vw]
            font-black
            leading-none
            tracking-[-0.08em]
            text-white/[0.018]
          "
        >
          NEWS
        </p>
      </div>

      {/* Top edge light */}

      <div
        className="
          pointer-events-none
          absolute
          left-0
          top-0
          h-px
          w-full
          bg-gradient-to-r
          from-transparent
          via-white/30
          to-transparent
        "
      />

      {/* Bottom edge light */}

      <div
        className="
          pointer-events-none
          absolute
          bottom-0
          left-0
          h-px
          w-full
          bg-gradient-to-r
          from-transparent
          via-white/15
          to-transparent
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
          flex
          min-h-[88svh]
          w-full
          max-w-[1500px]
          items-center
          px-5
          py-14
          sm:px-8
          md:px-12
          lg:px-16
          xl:px-20
        "
      >
        <div
          className="
            grid
            w-full
            grid-cols-1
            items-center
            gap-10
            lg:grid-cols-[1.15fr_0.85fr]
            lg:gap-14
          "
        >
          {/* =============================================
              MAIN COPY
          ============================================= */}

          <motion.div
            initial={
              shouldReduceMotion
                ? undefined
                : {
                    opacity: 0,
                    y: 32,
                  }
            }
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
              amount: 0.35,
            }}
            transition={{
              duration: 0.75,
              ease: [
                0.22,
                1,
                0.36,
                1,
              ],
            }}
          >
            <div
              className="
                mb-6
                flex
                items-center
                gap-4
              "
            >
              <span
                className="
                  h-px
                  w-12
                  bg-gradient-to-l
                  from-white/60
                  to-transparent
                "
              />

              <span
                className="
                  text-[10px]
                  font-medium
                  tracking-[0.38em]
                  text-white/35
                  sm:text-[11px]
                "
              >
                RAKHSH KHODRO NEWS
              </span>
            </div>

            <h2
              className="
                max-w-4xl
                text-5xl
                font-semibold
                leading-[1.12]
                tracking-[-0.03em]
                text-white
                sm:text-6xl
                md:text-7xl
                lg:text-[5rem]
                xl:text-[5.8rem]
              "
            >
              آخرین اخبار
              <br />

              <span
                className="
                  bg-gradient-to-l
                  from-white
                  via-zinc-300
                  to-zinc-600
                  bg-clip-text
                  text-transparent
                "
              >
                دنیای خودرو
              </span>
            </h2>

            <p
              className="
                mt-7
                max-w-2xl
                text-sm
                leading-8
                text-white/45
                sm:text-base
                md:text-lg
                md:leading-9
              "
            >
              تازه‌ترین خبرها، اطلاعیه‌ها و رویدادهای مرتبط با
              رخش خودرو پارس، BYD و TOYOTA را در بخش اخبار دنبال کنید.
            </p>

            <div
              className="
                mt-9
                flex
                flex-wrap
                items-center
                gap-4
              "
            >
              <motion.div
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : {
                        scale:
                          1.025,
                      }
                }
                whileTap={
                  shouldReduceMotion
                    ? undefined
                    : {
                        scale:
                          0.98,
                      }
                }
                className="inline-flex"
              >
                <Link
                  to="/blog"
                  className="
                    group
                    inline-flex
                    items-center
                    gap-4
                    rounded-full
                    bg-white
                    px-7
                    py-3.5
                    text-sm
                    font-semibold
                    text-black
                    transition-colors
                    duration-300
                    hover:bg-zinc-200
                    sm:px-8
                    sm:py-4
                  "
                >
                  مشاهده اخبار

                  <span
                    className="
                      text-base
                      transition-transform
                      duration-300
                      group-hover:-translate-x-1
                    "
                  >
                    ←
                  </span>
                </Link>
              </motion.div>

              <div
                className="
                  hidden
                  items-center
                  gap-3
                  text-xs
                  text-white/25
                  sm:flex
                "
              >
                <span
                  className="
                    h-1.5
                    w-1.5
                    rounded-full
                    bg-white/35
                  "
                />

                تازه‌ترین مطالب رخش خودرو
              </div>
            </div>
          </motion.div>

          {/* =============================================
              METALLIC FEATURE PANEL
          ============================================= */}

          <motion.div
            initial={
              shouldReduceMotion
                ? undefined
                : {
                    opacity: 0,
                    x: -28,
                  }
            }
            whileInView={{
              opacity: 1,
              x: 0,
            }}
            viewport={{
              once: true,
              amount: 0.35,
            }}
            transition={{
              duration: 0.8,
              delay: 0.08,
              ease: [
                0.22,
                1,
                0.36,
                1,
              ],
            }}
            className="
              relative
              mx-auto
              w-full
              max-w-[450px]
              lg:mx-0
              lg:mr-auto
            "
          >
            <div
              className="
                relative
                aspect-[4/5]
                overflow-hidden
                rounded-[2rem]
                border
                border-white/[0.10]
                bg-white/[0.025]
                shadow-[0_30px_100px_rgba(0,0,0,0.45)]
              "
            >
              {/* Panel gradient */}

              <div
                className="
                  absolute
                  inset-0
                  bg-[linear-gradient(145deg,rgba(255,255,255,0.10)_0%,rgba(255,255,255,0.015)_35%,rgba(255,255,255,0.06)_100%)]
                "
              />

              {/* Metallic strips */}

              <div
                className="
                  absolute
                  -left-[12%]
                  top-[8%]
                  h-[90%]
                  w-[38%]
                  -rotate-[18deg]
                  bg-gradient-to-r
                  from-transparent
                  via-white/[0.07]
                  to-transparent
                "
              />

              <div
                className="
                  absolute
                  right-[8%]
                  top-[15%]
                  h-[75%]
                  w-px
                  bg-gradient-to-b
                  from-transparent
                  via-white/35
                  to-transparent
                "
              />

              {/* Index */}

              <div
                className="
                  absolute
                  left-7
                  top-7
                  text-[10px]
                  tracking-[0.32em]
                  text-white/20
                "
              >
                01 / NEWS
              </div>

              {/* Main mark */}

              <div
                className="
                  absolute
                  inset-0
                  flex
                  items-center
                  justify-center
                "
              >
                <div
                  className="
                    relative
                    flex
                    h-52
                    w-52
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-white/[0.10]
                    bg-black/20
                    sm:h-60
                    sm:w-60
                  "
                >
                  <div
                    className="
                      absolute
                      inset-4
                      rounded-full
                      border
                      border-white/[0.06]
                    "
                  />

                  <div
                    className="
                      absolute
                      inset-10
                      rounded-full
                      bg-[radial-gradient(circle,rgba(255,255,255,0.16),rgba(255,255,255,0.025)_48%,transparent_70%)]
                    "
                  />

                  <span
                    className="
                      relative
                      text-6xl
                      font-light
                      tracking-[-0.08em]
                      text-white/80
                      sm:text-7xl
                    "
                  >
                    RK
                  </span>
                </div>
              </div>

              {/* Panel footer */}

              <div
                className="
                  absolute
                  bottom-7
                  right-7
                  left-7
                  flex
                  items-end
                  justify-between
                  gap-5
                "
              >
                <div>
                  <p
                    className="
                      text-xs
                      text-white/25
                    "
                  >
                    RAKHSH KHODRO PARS
                  </p>

                  <p
                    className="
                      mt-2
                      text-sm
                      font-medium
                      text-white/70
                    "
                  >
                    اخبار و رویدادها
                  </p>
                </div>

                <span
                  className="
                    text-2xl
                    font-light
                    text-white/25
                  "
                >
                  ↗
                </span>
              </div>
            </div>

            {/* Outer glow */}

            <div
              className="
                pointer-events-none
                absolute
                -bottom-10
                left-1/2
                h-24
                w-[75%]
                -translate-x-1/2
                rounded-full
                bg-white/[0.06]
                blur-[70px]
              "
            />
          </motion.div>
        </div>
      </div>

      {/* Bottom fade */}

      <div
        className="
          pointer-events-none
          absolute
          bottom-0
          left-0
          h-20
          w-full
          bg-gradient-to-t
          from-black/60
          to-transparent
        "
      />
    </section>
  );
};

export default Banner;