import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Seo from "../components/Seo";

const API_URL = import.meta.env.VITE_API_URL;

const SITE_URL = "https://rakhshkhodropars.com";
const DEFAULT_SEO_IMAGE = `${SITE_URL}/logotow.png`;

// =====================================================
// Media URL Helper
// =====================================================

const getMediaUrl = (path) => {
  if (!path) return "";

  const normalizedPath = String(path)
    .trim()
    .replace(/\\/g, "/");

  if (
    normalizedPath.startsWith("http://") ||
    normalizedPath.startsWith("https://")
  ) {
    return normalizedPath;
  }

  return `${API_URL}${
    normalizedPath.startsWith("/") ? "" : "/"
  }${normalizedPath}`;
};

// =====================================================
// Car Details
// =====================================================

const CarDetails = () => {
  const { id } = useParams();

  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [openFeature, setOpenFeature] = useState(null);
  const [showVideo, setShowVideo] = useState(false);

  // =====================================================
  // دریافت اطلاعات خودرو
  // =====================================================

  useEffect(() => {
    const controller = new AbortController();

    const fetchVehicle = async () => {
      try {
        setLoading(true);
        setError(false);

        const response = await fetch(
          `${API_URL}/api/Vehicle/${id}`,
          {
            signal: controller.signal,
            headers: {
              Accept: "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "Vehicle not found"
              : "Vehicle request failed"
          );
        }

        const data = await response.json();

        setCar(data);
      } catch (err) {
        if (err?.name === "AbortError") {
          return;
        }

        console.error("Vehicle Details Error:", err);
        setError(true);
        setCar(null);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    if (id) {
      fetchVehicle();
    }

    return () => {
      controller.abort();
    };
  }, [id]);

  // =====================================================
  // Gallery
  // =====================================================

  const gallery = useMemo(() => {
    if (!car) return [];

    return [
      car.image,

      ...(car.galleryImages || []).map((item) => {
        if (typeof item === "string") {
          return item;
        }

        return item.imageUrl || item.url || item.image || "";
      }),
    ].filter(Boolean);
  }, [car]);

  // =====================================================
  // Dynamic SEO
  // =====================================================

  const seoData = useMemo(() => {
    if (!car) return null;

    const title = `${car.name} | مشخصات، تصاویر و کاتالوگ | رخش خودرو پارس`;

    const details = [
      car.brand ? `برند ${car.brand}` : null,
      car.engine ? `موتور ${car.engine}` : null,
      car.transmission ? `گیربکس ${car.transmission}` : null,
    ].filter(Boolean);

    let description = `مشخصات کامل ${car.name}`;

    if (details.length > 0) {
      description += `، ${details.join("، ")}`;
    }

    description +=
      ". مشاهده تصاویر، امکانات، مشخصات فنی و کاتالوگ خودرو در رخش خودرو پارس.";

    if (description.length > 160) {
      description = `${description.slice(0, 157)}...`;
    }

    const canonicalPath = `/car/${id}`;
    const image = car.image ? getMediaUrl(car.image) : DEFAULT_SEO_IMAGE;

    const structuredImages = gallery
      .map((item) => getMediaUrl(item))
      .filter(Boolean);

    const breadcrumbStructuredData = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "رخش خودرو پارس",
          item: `${SITE_URL}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "خودروها",
          item: `${SITE_URL}/listing`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: car.name,
          item: `${SITE_URL}${canonicalPath}`,
        },
      ],
    };

    const structuredData = breadcrumbStructuredData;

    return {
      title,
      description,
      canonicalPath,
      image,
      structuredData,
    };
  }, [car, gallery, id]);

  // =====================================================
  // Specifications
  // =====================================================

  const specifications = useMemo(() => {
    if (!car) return [];

    return [
      {
        label: "نوع موتور",
        value: car.engine,
      },
      {
        label: "گیربکس",
        value: car.transmission,
      },
      {
        label: "مصرف سوخت",
        value: car.fuelConsumption,
      },
      {
        label: "شتاب ۰ تا ۱۰۰",
        value: car.acceleration,
      },
      {
        label: "تعداد سرنشین",
        value: car.seats,
      },
      {
        label: "گارانتی",
        value: car.warranty,
      },
    ].filter((item) => item.value);
  }, [car]);

  // =====================================================
  // Video
  // =====================================================

  const video = useMemo(() => {
    if (!car || !car.videos || car.videos.length === 0) {
      return null;
    }

    const firstVideo = car.videos[0];

    if (typeof firstVideo === "string") {
      return {
        url: firstVideo,
        title: "",
      };
    }

    return firstVideo;
  }, [car]);

  // =====================================================
  // Loading
  // =====================================================

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#050505] text-white"
      >
        <div className="text-center">
          <div className="mb-5 text-xs tracking-[0.35em] text-white/30">
            RAKHSH KHODRO
          </div>

          <div className="text-lg text-white/70">
            در حال دریافت اطلاعات خودرو...
          </div>
        </div>
      </main>
    );
  }

  // =====================================================
  // Error
  // =====================================================

  if (error || !car) {
    return (
      <>
        <Seo
          title="خودرو پیدا نشد | رخش خودرو پارس"
          description="خودرو مورد نظر در رخش خودرو پارس پیدا نشد."
          canonicalPath={`/car/${id}`}
          robots="noindex, nofollow"
        />

        <main
        dir="rtl"
        className="min-h-screen bg-[#050505] text-white"
      >
        <div className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
          <div className="mb-4 text-xs tracking-[0.35em] text-white/30">
            RAKHSH KHODRO
          </div>

          <h1 className="mb-6 text-2xl font-semibold">
            خودرو مورد نظر پیدا نشد
          </h1>

          <Link
            to="/"
            className="
              inline-flex
              rounded-full
              bg-white
              px-7
              py-3
              text-sm
              font-medium
              text-black
              transition
              hover:bg-white/80
            "
          >
            بازگشت به صفحه اصلی
          </Link>
        </div>
        </main>
      </>
    );
  }

  // =====================================================
  // Main
  // =====================================================

  return (
    <>
      {seoData && (
        <Seo
          title={seoData.title}
          description={seoData.description}
          canonicalPath={seoData.canonicalPath}
          image={seoData.image}
          type="product"
          robots="index, follow"
          structuredData={seoData.structuredData}
          structuredDataId="vehicle-breadcrumb-structured-data"
        />
      )}

      <main
      dir="rtl"
      className="
        min-h-screen
        w-full
        overflow-x-hidden
        bg-[#050505]
        text-white
      "
    >
      {/* =================================================
          HERO
      ================================================= */}

      <section
        className="
          relative
          flex
          min-h-[100svh]
          w-full
          flex-col
          overflow-hidden
        "
      >
        {/* Main Image */}

        {car.image && (
          <img
            src={getMediaUrl(car.image)}
            alt={car.name}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="
              absolute
              inset-0
              h-full
              w-full
              object-cover
            "
            onError={(event) => {
              console.error(
                "Hero image failed:",
                getMediaUrl(car.image)
              );

              event.currentTarget.style.display = "none";
            }}
          />
        )}

        {/* Overlays */}

        <div className="absolute inset-0 bg-black/15" />

        <div
          className="
            absolute
            inset-0
            bg-gradient-to-t
            from-black
            via-black/20
            to-black/10
          "
        />

        <div
          className="
            absolute
            inset-0
            bg-gradient-to-l
            from-black/30
            via-transparent
            to-transparent
          "
        />

        {/* =================================================
            TOP NAVIGATION
        ================================================= */}

        <div
          className="
            relative
            z-20
            flex
            w-full
            items-center
            justify-between
            px-5
            pt-24
            md:px-10
            md:pt-28
            lg:px-16
          "
        >
          <Link
            to="/"
            className="
              group
              flex
              items-center
              gap-3
              rounded-full
              border
              border-white/15
              bg-black/20
              px-4
              py-2.5
              text-sm
              text-white/70
              backdrop-blur-xl
              transition
              hover:border-white/30
              hover:bg-white/10
              hover:text-white
            "
          >
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>

            <span>بازگشت</span>
          </Link>
        </div>

        {/* =================================================
            HERO CONTENT
        ================================================= */}

        <div
          className="
            relative
            z-10
            flex
            flex-1
            items-end
            px-5
            pb-8
            md:px-10
            md:pb-10
            lg:px-16
          "
        >
          <div className="w-full">
            <div className="mx-auto max-w-7xl">
              <div className="max-w-4xl text-right">
                <div
                  className="
                    mb-4
                    text-xs
                    tracking-[0.35em]
                    text-white/45
                    md:text-sm
                  "
                >
                  {car.brand}
                </div>

                <h1
                  className="
                    text-4xl
                    font-bold
                    leading-none
                    tracking-tight
                    sm:text-5xl
                    md:text-7xl
                    lg:text-8xl
                  "
                >
                  {car.name}
                </h1>

                {/* Buttons */}

                <div className="mt-7 flex flex-wrap gap-3">
                  <a
                    href="#specifications"
                    className="
                      rounded-full
                      bg-white
                      px-6
                      py-3
                      text-sm
                      font-medium
                      text-black
                      transition
                      hover:bg-white/85
                    "
                  >
                    مشاهده مشخصات
                  </a>

                  {car.catalogUrl && (
                    <a
                      href={getMediaUrl(car.catalogUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="
                        rounded-full
                        border
                        border-white/20
                        bg-black/20
                        px-6
                        py-3
                        text-sm
                        font-medium
                        text-white
                        backdrop-blur-xl
                        transition
                        hover:border-white/40
                        hover:bg-white/10
                      "
                    >
                      مشاهده کاتالوگ
                    </a>
                  )}

                  <Link
                    to="/contact"
                    className="
                      rounded-full
                      border
                      border-white/20
                      bg-black/20
                      px-6
                      py-3
                      text-sm
                      font-medium
                      text-white
                      backdrop-blur-xl
                      transition
                      hover:border-white/40
                      hover:bg-white/10
                    "
                  >
                    تماس با کارشناس
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =================================================
            QUICK SPECS
        ================================================= */}

        <div
          className="
            relative
            z-20
            w-full
            bg-gradient-to-b
            from-transparent
            via-black/30
            to-black/50
            backdrop-blur-xl
          "
        >
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-2 md:grid-cols-4">
              <QuickSpec
                label="شتاب ۰ تا ۱۰۰"
                value={car.acceleration}
              />

              <QuickSpec
                label="مصرف سوخت"
                value={car.fuelConsumption}
              />

              <QuickSpec
                label="گیربکس"
                value={car.transmission}
              />

              <QuickSpec
                label="نوع موتور"
                value={car.engine}
              />
            </div>
          </div>
        </div>
      </section>

      {/* =================================================
          SPECIFICATIONS
      ================================================= */}

      {specifications.length > 0 && (
        <section
          id="specifications"
          className="
            border-y
            border-white/10
            bg-[#070707]
            py-24
            md:py-32
          "
        >
          <div>
            <div className="mb-14 px-5 text-right md:px-10 lg:px-16">
              <div className="mb-4 text-[11px] tracking-[0.35em] text-white/30">
                TECHNICAL DATA
              </div>

              <h2 className="text-3xl font-bold md:text-5xl">
                مشخصات فنی
              </h2>
            </div>

            <div
              className="
                grid
                grid-cols-2
                border-r
                border-t
                border-white/10
                md:grid-cols-3
              "
            >
              {specifications.map((item) => (
                <div
                  key={item.label}
                  className="
                    min-h-[150px]
                    border-b
                    border-l
                    border-white/10
                    p-6
                    text-right
                    transition
                    duration-300
                    hover:bg-white/[0.035]
                    md:p-9
                  "
                >
                  <div className="text-xs text-white/30 md:text-sm">
                    {item.label}
                  </div>

                  <div className="mt-5 text-base font-medium md:text-xl">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =================================================
          GALLERY
      ================================================= */}

      {gallery.length > 0 && (
        <section className="py-24 md:py-36">
          <div className="mb-14 px-5 md:px-10 lg:px-16">
            <div className="text-right">
              <div className="mb-4 text-[11px] tracking-[0.35em] text-white/30">
                VISUAL STORY
              </div>

              <h2 className="text-3xl font-bold md:text-5xl">
                گالری خودرو
              </h2>
            </div>
          </div>

          {/* Desktop */}

          <div className="hidden w-full md:block">
            <div className="grid w-full grid-cols-12 gap-5">
              {gallery.map((image, index) => {
                const layouts = [
                  "col-span-8 row-span-2",
                  "col-span-4",
                  "col-span-4",
                  "col-span-5",
                  "col-span-7",
                  "col-span-7",
                  "col-span-5",
                  "col-span-8",
                  "col-span-4",
                ];

                const layout =
                  layouts[index % layouts.length];

                return (
                  <div
                    key={`${image}-${index}`}
                    className={`
                      group
                      relative
                      overflow-hidden
                      border
                      border-white/10
                      bg-[#080808]
                      ${layout}
                    `}
                    style={{
                      minHeight:
                        index === 0
                          ? "620px"
                          : index === 1 || index === 2
                          ? "300px"
                          : "400px",
                    }}
                  >
                    <img
                      src={getMediaUrl(image)}
                      alt={`${car.name} ${index + 1}`}
                      loading={index === 0 ? "eager" : "lazy"}
                      decoding="async"
                      className="
                        absolute
                        inset-0
                        h-full
                        w-full
                        object-cover
                        transition
                        duration-1000
                        group-hover:scale-105
                      "
                      onError={(event) => {
                        console.error(
                          "Gallery image failed:",
                          getMediaUrl(image)
                        );

                        event.currentTarget.style.display = "none";
                      }}
                    />

                    <div
                      className="
                        absolute
                        inset-0
                        bg-gradient-to-t
                        from-black/35
                        via-transparent
                        to-transparent
                        opacity-0
                        transition
                        duration-500
                        group-hover:opacity-100
                      "
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile */}

          <div className="w-full md:hidden">
            <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-0 pb-4">
              {gallery.map((image, index) => (
                <div
                  key={`${image}-${index}`}
                  className="
                    relative
                    h-[65vh]
                    max-h-[620px]
                    min-h-[420px]
                    w-[88vw]
                    flex-shrink-0
                    snap-center
                    overflow-hidden
                    border
                    border-white/10
                  "
                >
                  <img
                    src={getMediaUrl(image)}
                    alt={`${car.name} ${index + 1}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      console.error(
                        "Mobile gallery image failed:",
                        getMediaUrl(image)
                      );

                      event.currentTarget.style.display = "none";
                    }}
                  />

                  <div
                    className="
                      absolute
                      bottom-5
                      right-5
                      rounded-full
                      border
                      border-white/15
                      bg-black/40
                      px-4
                      py-2
                      text-xs
                      text-white/70
                      backdrop-blur-xl
                    "
                  >
                    {index + 1} / {gallery.length}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 px-5 text-center text-xs text-white/25">
              برای مشاهده تصاویر بیشتر به چپ و راست بکشید
            </div>
          </div>
        </section>
      )}

      {/* =================================================
          FEATURES
      ================================================= */}

      {car.features?.length > 0 && (
        <section className="bg-[#060606] py-24 md:py-36">
          <div className="mx-auto max-w-7xl px-5 md:px-10 lg:px-16">
            <div className="mb-14 text-right">
              <div className="mb-4 text-[11px] tracking-[0.35em] text-white/30">
                FEATURES
              </div>

              <h2 className="text-3xl font-bold md:text-5xl">
                امکانات و ویژگی‌ها
              </h2>
            </div>

            <div className="grid gap-3 lg:grid-cols-2">
              {car.features.map((feature, index) => {
                const isOpen = openFeature === index;

                return (
                  <button
                    key={`${feature.title}-${index}`}
                    type="button"
                    onClick={() =>
                      setOpenFeature(
                        isOpen ? null : index
                      )
                    }
                    className="
                      group
                      w-full
                      overflow-hidden
                      rounded-[22px]
                      border
                      border-white/10
                      bg-white/[0.025]
                      text-right
                      transition-all
                      duration-500
                      hover:border-white/20
                      hover:bg-white/[0.045]
                    "
                  >
                    <div className="flex items-center gap-5 p-6 md:p-7">
                      <div
                        className={`
                          flex
                          h-11
                          w-11
                          flex-shrink-0
                          items-center
                          justify-center
                          rounded-full
                          border
                          text-xs
                          transition-all
                          duration-500
                          ${
                            isOpen
                              ? "border-white bg-white text-black"
                              : "border-white/10 text-white/35"
                          }
                        `}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <div className="flex-1">
                        <h3
                          className={`
                            text-base
                            font-semibold
                            transition
                            md:text-lg
                            ${
                              isOpen
                                ? "text-white"
                                : "text-white/80"
                            }
                          `}
                        >
                          {feature.title}
                        </h3>

                        <div
                          className={`
                            overflow-hidden
                            transition-all
                            duration-500
                            ${
                              isOpen
                                ? "mt-3 max-h-24 opacity-100"
                                : "max-h-0 opacity-0"
                            }
                          `}
                        >
                          <p className="text-sm leading-7 text-white/40">
                            {feature.desc}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`
                          flex
                          h-9
                          w-9
                          flex-shrink-0
                          items-center
                          justify-center
                          rounded-full
                          border
                          border-white/10
                          text-lg
                          text-white/50
                          transition-transform
                          duration-500
                          ${
                            isOpen
                              ? "rotate-45 bg-white text-black"
                              : ""
                          }
                        `}
                      >
                        +
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* =================================================
          VIDEO
      ================================================= */}

      {video?.url && (
        <section className="w-full py-24 md:py-36">
          <div className="mb-12 px-5 text-right md:px-10 lg:px-16">
            <div className="mb-4 text-[11px] tracking-[0.35em] text-white/30">
              EXPERIENCE
            </div>

            <h2 className="text-3xl font-bold md:text-5xl">
              تجربه خودرو
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowVideo(true)}
            className="
              group
              relative
              block
              aspect-video
              w-full
              overflow-hidden
              border-y
              border-white/10
              text-right
            "
          >
            <img
              src={getMediaUrl(video.thumbnail || car.image)}
              alt={video.title || car.name}
              loading="lazy"
              decoding="async"
              className="
                absolute
                inset-0
                h-full
                w-full
                object-cover
                transition
                duration-1000
                group-hover:scale-105
              "
              onError={(event) => {
                console.error(
                  "Video thumbnail failed:",
                  getMediaUrl(car.image)
                );

                event.currentTarget.style.display = "none";
              }}
            />

            <div className="absolute inset-0 bg-black/35 transition duration-500 group-hover:bg-black/20" />

            <div className="absolute inset-0 flex items-center justify-center">
              <div
                className="
                  flex
                  h-20
                  w-20
                  items-center
                  justify-center
                  rounded-full
                  bg-white
                  text-black
                  shadow-2xl
                  transition
                  duration-500
                  group-hover:scale-110
                "
              >
                <span className="mr-1 text-lg">
                  ▶
                </span>
              </div>
            </div>

            <div className="absolute bottom-6 right-6 left-6">
              <div className="text-xs text-white/50">
                VIDEO
              </div>

              <h3 className="mt-2 text-lg font-semibold md:text-2xl">
                {video.title || "مشاهده ویدیو"}
              </h3>
            </div>
          </button>
        </section>
      )}

      {/* =================================================
          FINAL CATALOG
      ================================================= */}

      <section className="border-t border-white/10 py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-10 lg:px-16">
          <div
            className="
              flex
              flex-col
              gap-8
              rounded-[28px]
              border
              border-white/10
              bg-white/[0.025]
              p-8
              text-right
              md:flex-row
              md:items-center
              md:justify-between
              md:p-12
            "
          >
            <div>
              <div className="text-xs tracking-[0.25em] text-white/30">
                RAKHSH KHODRO
              </div>

              <h2 className="mt-3 text-2xl font-bold md:text-4xl">
                {car.name}
              </h2>

              <p className="mt-3 text-sm text-white/35">
                برای دریافت اطلاعات کامل خودرو، کاتالوگ را
                مشاهده کنید.
              </p>
            </div>

            {car.catalogUrl && (
              <a
                href={getMediaUrl(car.catalogUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  inline-flex
                  flex-shrink-0
                  items-center
                  justify-center
                  rounded-full
                  bg-white
                  px-7
                  py-3.5
                  text-sm
                  font-medium
                  text-black
                  transition
                  hover:bg-white/85
                "
              >
                مشاهده کاتالوگ
              </a>
            )}
          </div>
        </div>
      </section>

      {/* =================================================
          VIDEO MODAL
      ================================================= */}

      {showVideo && video?.url && (
        <div
          className="
            fixed
            inset-0
            z-[99999]
            flex
            items-center
            justify-center
            bg-black/90
            p-4
            backdrop-blur-xl
            md:p-10
          "
          onClick={() => setShowVideo(false)}
        >
          <div
            className="
              relative
              w-full
              max-w-6xl
              overflow-hidden
              rounded-2xl
              border
              border-white/10
              bg-black
            "
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowVideo(false)}
              className="
                absolute
                right-4
                top-4
                z-10
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-full
                bg-black/60
                text-xl
                text-white
                backdrop-blur-xl
              "
            >
              ×
            </button>

            <video
              src={getMediaUrl(video.url)}
              controls
              autoPlay
              playsInline
              className="block w-full"
              onError={() => {
                console.error(
                  "Video failed:",
                  getMediaUrl(video.url)
                );
              }}
            />
          </div>
        </div>
      )}
      </main>
    </>
  );
};

// =====================================================
// QUICK SPEC
// =====================================================

const QuickSpec = ({ label, value }) => {
  return (
    <div className="px-5 py-5 text-right md:px-8 md:py-6">
      <div className="text-xs text-white/35 md:text-sm">
        {label}
      </div>

      <div className="mt-2 text-sm font-medium text-white/85 md:text-lg">
        {value || "---"}
      </div>
    </div>
  );
};

export default CarDetails;