import React, {
  useEffect,
  useState,
} from "react";

import { Link } from "react-router-dom";
import {
  Swiper,
  SwiperSlide,
} from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (
    window.location.hostname === "localhost"
      ? "http://localhost:5272"
      : "https://api.rakhshkhodropars.com"
  );

const LatestNewsSection = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        setLoading(true);
        setError(false);

        const response = await fetch(
          `${API_URL}/api/blog/latest?count=3`,
          {
            signal: controller.signal,
            headers: {
              Accept: "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error(
            "دریافت آخرین اخبار انجام نشد."
          );
        }

        const data = await response.json();
        setPosts(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err?.name === "AbortError") {
          return;
        }

        console.error(
          "Latest Blog Error:",
          err
        );
        setError(true);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      controller.abort();
    };
  }, []);

  if (
    !loading &&
    (error || posts.length === 0)
  ) {
    return null;
  }

  return (
    <section
      dir="rtl"
      className="relative overflow-hidden bg-[#030303] px-4 py-20 text-white sm:px-6 md:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute right-[-180px] top-[10%] h-[420px] w-[420px] rounded-full bg-white/[0.025] blur-[130px]" />
        <div className="absolute bottom-[-200px] left-[-160px] h-[420px] w-[420px] rounded-full bg-white/[0.018] blur-[140px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1450px]">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-[10px] tracking-[0.28em] text-white/25">
              RAKHSH NEWS
            </p>

            <h2 className="text-2xl font-bold md:text-4xl">
              آخرین اخبار و مقالات
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-white/35">
              تازه‌ترین مطالب رخش خودرو درباره محصولات، بازار و دنیای خودرو.
            </p>
          </div>

          <Link
            to="/blog"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-white/[0.09] bg-white/[0.035] px-5 py-2.5 text-xs text-white/50 backdrop-blur-xl transition hover:bg-white/[0.07] hover:text-white/80"
          >
            مشاهده همه اخبار
            <span aria-hidden="true">←</span>
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-[410px] animate-pulse rounded-[28px] border border-white/[0.06] bg-white/[0.025]"
              />
            ))}
          </div>
        ) : (
          <Swiper
            dir="rtl"
            modules={[Autoplay]}
            spaceBetween={14}
            slidesPerView={1.08}
            speed={650}
            grabCursor
            autoplay={
              posts.length > 1
                ? {
                    delay: 5200,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                  }
                : false
            }
            breakpoints={{
              640: {
                slidesPerView: 1.55,
                spaceBetween: 16,
              },
              900: {
                slidesPerView: 2.15,
                spaceBetween: 18,
              },
              1280: {
                slidesPerView: 3,
                spaceBetween: 20,
              },
            }}
            className="!overflow-visible"
          >
            {posts.map((post, index) => (
              <SwiperSlide
                key={post.id}
                className="h-auto"
              >
                <ArticleCard
                  post={post}
                  priority={index === 0}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>
    </section>
  );
};

const ArticleCard = ({
  post,
  priority,
}) => {
  const image = getMediaUrl(
    post.featuredImageUrl
  );

  return (
    <Link
      to={`/blog/${post.slug}`}
      className="group relative block h-[410px] overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#0a0a0a] shadow-2xl shadow-black/20 transition duration-500 hover:-translate-y-1 hover:border-white/[0.14]"
    >
      {image ? (
        <img
          src={image}
          alt={
            post.featuredImageAlt ||
            post.title
          }
          loading={
            priority ? "eager" : "lazy"
          }
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.035]"
        />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.08),transparent_48%)]" />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/15" />

      <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-2 text-[10px] text-white/45">
          {post.category?.name && (
            <>
              <span>{post.category.name}</span>
              <span className="h-1 w-1 rounded-full bg-white/30" />
            </>
          )}

          <span>
            {formatDate(post.publishedAt)}
          </span>
        </div>

        <h3 className="line-clamp-2 text-xl font-bold leading-8 text-white md:text-2xl">
          {post.title}
        </h3>

        {post.excerpt && (
          <p className="mt-3 line-clamp-2 text-xs leading-6 text-white/50">
            {post.excerpt}
          </p>
        )}

        <div className="mt-5 inline-flex items-center gap-2 text-xs text-white/55 transition group-hover:text-white">
          مطالعه مطلب
          <span>←</span>
        </div>
      </div>
    </Link>
  );
};

const getMediaUrl = (path) => {
  if (!path) return "";

  const clean = String(path)
    .trim()
    .replace(/\\/g, "/");

  if (
    clean.startsWith("http://") ||
    clean.startsWith("https://") ||
    clean.startsWith("data:")
  ) {
    return clean;
  }

  return `${API_URL}${
    clean.startsWith("/") ? "" : "/"
  }${clean}`;
};

const formatDate = (value) => {
  if (!value) return "";

  try {
    return new Intl.DateTimeFormat(
      "fa-IR",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
      }
    ).format(new Date(value));
  } catch {
    return "";
  }
};

export default LatestNewsSection;
