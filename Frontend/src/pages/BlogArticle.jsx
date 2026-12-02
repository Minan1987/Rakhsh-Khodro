import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import DOMPurify from "dompurify";
import Seo from "../components/Seo";

const SITE_URL =
  "https://rakhshkhodropars.com";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (
    window.location.hostname === "localhost"
      ? "http://localhost:5272"
      : "https://api.rakhshkhodropars.com"
  );

const BlogArticle = () => {
  const { slug } =
    useParams();

  const [
    post,
    setPost,
  ] = useState(null);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");

  const [
    copied,
    setCopied,
  ] = useState(false);

  useEffect(() => {
    const controller =
      new AbortController();

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        const response =
          await fetch(
            `${API_URL}/api/blog/posts/${encodeURIComponent(slug)}`,
            {
              signal:
                controller.signal,
              headers: {
                Accept:
                  "application/json",
              },
            }
          );

        const data =
          await response
            .json()
            .catch(
              () => null
            );

        if (!response.ok) {
          throw new Error(
            data?.message ||
              "مقاله پیدا نشد."
          );
        }

        if (
          !controller.signal
            .aborted
        ) {
          setPost(data);
        }
      } catch (err) {
        if (
          err?.name ===
          "AbortError"
        ) {
          return;
        }

        console.error(
          "Blog Article Error:",
          err
        );

        setError(
          err?.message ||
            "دریافت مقاله انجام نشد."
        );

        setPost(null);
      } finally {
        if (
          !controller.signal
            .aborted
        ) {
          setLoading(false);
        }
      }
    };

    if (slug) {
      load();
    }

    return () => {
      controller.abort();
    };
  }, [slug]);

  const safeContent =
    useMemo(() => {
      if (!post?.contentHtml) {
        return "";
      }

      // Stored editor images use /uploads/... .
      // Convert them to the API host BEFORE sanitization.
      const htmlWithMedia =
        post.contentHtml.replace(
          /src=(["'])\/uploads\//gi,
          `src=$1${API_URL}/uploads/`
        );

      return DOMPurify.sanitize(
        htmlWithMedia,
        {
          USE_PROFILES: {
            html: true,
          },
        }
      );
    }, [
      post?.contentHtml,
    ]);

  const canonicalUrl =
    useMemo(() => {
      const value =
        post?.seo?.canonicalUrl ||
        `/blog/${post?.slug || slug}`;

      if (
        value.startsWith(
          "http://"
        ) ||
        value.startsWith(
          "https://"
        )
      ) {
        return value;
      }

      return `${SITE_URL}${
        value.startsWith("/")
          ? ""
          : "/"
      }${value}`;
    }, [
      post?.seo?.canonicalUrl,
      post?.slug,
      slug,
    ]);

  const seoImage =
    getMediaUrl(
      post?.seo?.ogImageUrl ||
      post?.featuredImageUrl
    );

  const structuredData =
    useMemo(() => {
      if (!post) {
        return null;
      }

      const articleType =
        post.seo?.schemaType ===
          "BlogPosting"
          ? "BlogPosting"
          : "NewsArticle";

      const breadcrumbItems = [
        {
          "@type":
            "ListItem",
          position: 1,
          name:
            "رخش خودرو پارس",
          item:
            `${SITE_URL}/`,
        },
        {
          "@type":
            "ListItem",
          position: 2,
          name:
            "اخبار و مقالات",
          item:
            `${SITE_URL}/blog`,
        },
      ];

      if (
        post.category?.name &&
        post.category?.slug
      ) {
        breadcrumbItems.push({
          "@type":
            "ListItem",
          position:
            breadcrumbItems.length +
            1,
          name:
            post.category.name,
          item:
            `${SITE_URL}/blog/category/${post.category.slug}`,
        });
      }

      breadcrumbItems.push({
        "@type":
          "ListItem",
        position:
          breadcrumbItems.length +
          1,
        name:
          post.title,
        item:
          canonicalUrl,
      });

      const article = {
        "@type":
          articleType,
        "@id":
          `${canonicalUrl}#article`,
        headline:
          post.title,
        description:
          post.seo?.description ||
          post.excerpt ||
          "",
        mainEntityOfPage: {
          "@type":
            "WebPage",
          "@id":
            canonicalUrl,
        },
        datePublished:
          post.publishedAt,
        dateModified:
          post.updatedAt ||
          post.publishedAt,
        author: {
          "@type":
            "Person",
          name:
            post.author?.username ||
            "رخش خودرو پارس",
        },
        publisher: {
          "@type":
            "Organization",
          name:
            "رخش خودرو پارس",
          url:
            SITE_URL,
          logo: {
            "@type":
              "ImageObject",
            url:
              `${SITE_URL}/logotow.png`,
          },
        },
      };

      if (seoImage) {
        article.image = [
          seoImage,
        ];
      }

      if (
        post.seo?.focusKeyword
      ) {
        article.keywords =
          post.seo.focusKeyword;
      }

      return {
        "@context":
          "https://schema.org",
        "@graph": [
          article,
          {
            "@type":
              "BreadcrumbList",
            "@id":
              `${canonicalUrl}#breadcrumb`,
            itemListElement:
              breadcrumbItems,
          },
        ],
      };
    }, [
      post,
      canonicalUrl,
      seoImage,
    ]);

  const copyLink =
    async () => {
      try {
        await navigator.clipboard
          .writeText(
            window.location.href
          );

        setCopied(true);

        window.setTimeout(
          () =>
            setCopied(false),
          1600
        );
      } catch {
        // Clipboard may be blocked
        // on non-secure local origins.
      }
    };

  if (loading) {
    return (
      <ArticleLoading />
    );
  }

  if (
    error ||
    !post
  ) {
    return (
      <>
        <Seo
          title="مقاله پیدا نشد | رخش خودرو پارس"
          description="مقاله مورد نظر پیدا نشد."
          canonicalPath={`/blog/${slug || ""}`}
          robots="noindex, nofollow"
        />

        <main
          dir="rtl"
          className="
            flex
            min-h-[75svh]
            items-center
            justify-center
            bg-[#030303]
            px-4
            pt-24
            text-white
          "
        >
          <div
            className="
              max-w-md
              text-center
            "
          >
            <p
              className="
                text-5xl
                font-bold
              "
            >
              404
            </p>

            <h1
              className="
                mt-5
                text-xl
                font-semibold
              "
            >
              مقاله پیدا نشد
            </h1>

            <p
              className="
                mt-3
                text-sm
                leading-7
                text-white/35
              "
            >
              {error ||
                "این مقاله در دسترس نیست."}
            </p>

            <Link
              to="/blog"
              className="
                mt-7
                inline-flex
                rounded-full
                bg-white
                px-5
                py-3
                text-xs
                font-semibold
                text-black
              "
            >
              بازگشت به وبلاگ
            </Link>
          </div>
        </main>
      </>
    );
  }

  const seoTitle =
    post.seo?.title ||
    post.title;

  const seoDescription =
    post.seo?.description ||
    post.excerpt ||
    post.title;

  return (
    <main
      dir="rtl"
      className="
        min-h-screen
        bg-[#030303]
        pb-24
        pt-24
        text-white
        md:pt-28
      "
    >
      <Seo
        title={seoTitle}
        description={
          seoDescription
        }
        canonicalPath={
          canonicalUrl
        }
        image={
          seoImage ||
          "/logotow.png"
        }
        robots={
          post.seo?.allowIndex ===
            false
            ? "noindex, follow"
            : "index, follow"
        }
        type="article"
        structuredData={
          structuredData
        }
        structuredDataId="blog-article-structured-data"
      />

      <article>
        <header
          className="
            px-4
            sm:px-6
          "
        >
          <div
            className="
              mx-auto
              max-w-[1160px]
              pb-10
              pt-10
              md:pb-14
              md:pt-16
            "
          >
            <nav
              aria-label="مسیر صفحه"
              className="
                mb-8
                flex
                flex-wrap
                items-center
                gap-2
                text-[11px]
                text-white/25
              "
            >
              <Link
                to="/"
                className="
                  transition
                  hover:text-white/60
                "
              >
                خانه
              </Link>

              <span>
                /
              </span>

              <Link
                to="/blog"
                className="
                  transition
                  hover:text-white/60
                "
              >
                وبلاگ
              </Link>

              {post.category && (
                <>
                  <span>
                    /
                  </span>

                  <Link
                    to={`/blog/category/${post.category.slug}`}
                    className="
                      transition
                      hover:text-white/60
                    "
                  >
                    {post.category.name}
                  </Link>
                </>
              )}
            </nav>

            <div
              className="
                mb-5
                flex
                flex-wrap
                items-center
                gap-2
                text-[11px]
                text-white/35
              "
            >
              {post.category?.name && (
                <Link
                  to={`/blog/category/${post.category.slug}`}
                  className="
                    rounded-full
                    border
                    border-white/[0.08]
                    bg-white/[0.035]
                    px-3
                    py-1.5
                    transition
                    hover:bg-white/[0.06]
                    hover:text-white/65
                  "
                >
                  {post.category.name}
                </Link>
              )}

              <span>
                {formatDate(
                  post.publishedAt
                )}
              </span>

              <span
                className="
                  h-1
                  w-1
                  rounded-full
                  bg-white/20
                "
              />

              <span>
                {Number(
                  post.viewCount || 0
                ).toLocaleString(
                  "fa-IR"
                )} بازدید
              </span>
            </div>

            <h1
              className="
                max-w-5xl
                text-3xl
                font-bold
                leading-[1.55]
                sm:text-4xl
                md:text-6xl
                md:leading-[1.35]
              "
            >
              {post.title}
            </h1>

            {post.excerpt && (
              <p
                className="
                  mt-6
                  max-w-3xl
                  text-base
                  leading-9
                  text-white/45
                  md:text-lg
                "
              >
                {post.excerpt}
              </p>
            )}

            <div
              className="
                mt-8
                flex
                flex-wrap
                items-center
                gap-3
              "
            >
              <div
                className="
                  rounded-full
                  border
                  border-white/[0.08]
                  bg-white/[0.03]
                  px-4
                  py-2.5
                  text-xs
                  text-white/40
                "
              >
                نویسنده:{" "}
                <span
                  className="
                    text-white/65
                  "
                >
                  {post.author?.username ||
                    "رخش خودرو پارس"}
                </span>
              </div>

              <button
                type="button"
                onClick={
                  copyLink
                }
                className="
                  rounded-full
                  border
                  border-white/[0.08]
                  bg-white/[0.03]
                  px-4
                  py-2.5
                  text-xs
                  text-white/40
                  transition
                  hover:bg-white/[0.06]
                  hover:text-white/70
                "
              >
                {copied
                  ? "لینک کپی شد ✓"
                  : "کپی لینک"}
              </button>
            </div>
          </div>
        </header>

        {post.featuredImageUrl && (
          <div
            className="
              px-4
              sm:px-6
            "
          >
            <div
              className="
                mx-auto
                max-w-[1450px]
                overflow-hidden
                rounded-[26px]
                border
                border-white/[0.07]
                bg-[#080808]
                md:rounded-[38px]
              "
            >
              <img
                src={
                  getMediaUrl(
                    post.featuredImageUrl
                  )
                }
                alt={
                  post.featuredImageAlt ||
                  post.title
                }
                fetchPriority="high"
                decoding="async"
                className="
                  aspect-[16/9]
                  w-full
                  object-cover
                  md:aspect-[21/9]
                "
              />
            </div>
          </div>
        )}

        <div
          className="
            px-4
            sm:px-6
          "
        >
          <div
            className="
              mx-auto
              grid
              max-w-[1160px]
              gap-12
              py-12
              lg:grid-cols-[minmax(0,1fr)_220px]
              lg:py-16
            "
          >
            <div>
              <div
                className="
                  blog-article-content
                  text-[15px]
                  leading-9
                  text-white/68

                  [&_a]:text-white
                  [&_a]:underline
                  [&_a]:decoration-white/30
                  [&_a]:underline-offset-4

                  [&_blockquote]:my-8
                  [&_blockquote]:rounded-r-2xl
                  [&_blockquote]:border-r-2
                  [&_blockquote]:border-white/20
                  [&_blockquote]:bg-white/[0.025]
                  [&_blockquote]:px-5
                  [&_blockquote]:py-4
                  [&_blockquote]:text-white/50

                  [&_figure]:my-9

                  [&_h2]:mb-4
                  [&_h2]:mt-12
                  [&_h2]:text-2xl
                  [&_h2]:font-bold
                  [&_h2]:leading-[1.6]
                  [&_h2]:text-white
                  md:[&_h2]:text-3xl

                  [&_h3]:mb-3
                  [&_h3]:mt-9
                  [&_h3]:text-xl
                  [&_h3]:font-semibold
                  [&_h3]:leading-[1.65]
                  [&_h3]:text-white/90

                  [&_img]:my-8
                  [&_img]:h-auto
                  [&_img]:w-full
                  [&_img]:rounded-[22px]

                  [&_li]:mb-2
                  [&_li]:mr-5

                  [&_ol]:my-5
                  [&_ol]:list-decimal

                  [&_p]:my-5

                  [&_strong]:font-bold
                  [&_strong]:text-white/85

                  [&_ul]:my-5
                  [&_ul]:list-disc
                "
                dangerouslySetInnerHTML={{
                  __html:
                    safeContent,
                }}
              />

              {!safeContent && (
                <p
                  className="
                    text-sm
                    text-white/30
                  "
                >
                  متن این مقاله هنوز ثبت نشده است.
                </p>
              )}

              {post.tags?.length >
                0 && (
                <div
                  className="
                    mt-12
                    flex
                    flex-wrap
                    gap-2
                    border-t
                    border-white/[0.07]
                    pt-7
                  "
                >
                  {post.tags.map(
                    (tag) => (
                      <Link
                        key={
                          tag.blogTagId
                        }
                        to={`/blog?tag=${encodeURIComponent(tag.slug)}`}
                        className="
                          rounded-full
                          border
                          border-white/[0.07]
                          bg-white/[0.025]
                          px-3
                          py-2
                          text-[11px]
                          text-white/35
                          transition
                          hover:bg-white/[0.05]
                          hover:text-white/65
                        "
                      >
                        #{tag.name}
                      </Link>
                    )
                  )}
                </div>
              )}
            </div>

            <aside
              className="
                hidden
                lg:block
              "
            >
              <div
                className="
                  sticky
                  top-28
                  rounded-[22px]
                  border
                  border-white/[0.07]
                  bg-white/[0.025]
                  p-4
                "
              >
                <p
                  className="
                    text-[10px]
                    tracking-[0.18em]
                    text-white/20
                  "
                >
                  ARTICLE
                </p>

                <p
                  className="
                    mt-3
                    text-xs
                    leading-6
                    text-white/40
                  "
                >
                  {post.category?.name ||
                    "مجله رخش خودرو"}
                </p>

                <div
                  className="
                    my-4
                    h-px
                    bg-white/[0.07]
                  "
                />

                <p
                  className="
                    text-[11px]
                    leading-6
                    text-white/25
                  "
                >
                  آخرین ویرایش
                </p>

                <p
                  className="
                    mt-1
                    text-xs
                    text-white/45
                  "
                >
                  {formatDate(
                    post.updatedAt
                  )}
                </p>
              </div>
            </aside>
          </div>
        </div>
      </article>

      {post.related?.length >
        0 && (
        <section
          className="
            border-t
            border-white/[0.06]
            px-4
            pt-16
            sm:px-6
          "
        >
          <div
            className="
              mx-auto
              max-w-[1450px]
            "
          >
            <div
              className="
                mb-7
                flex
                items-end
                justify-between
                gap-4
              "
            >
              <div>
                <p
                  className="
                    text-[10px]
                    tracking-[0.22em]
                    text-white/20
                  "
                >
                  RELATED
                </p>

                <h2
                  className="
                    mt-2
                    text-2xl
                    font-bold
                  "
                >
                  مطالب مرتبط
                </h2>
              </div>

              <Link
                to="/blog"
                className="
                  text-xs
                  text-white/35
                  transition
                  hover:text-white/70
                "
              >
                همه مقالات ←
              </Link>
            </div>

            <div
              className="
                grid
                gap-5
                sm:grid-cols-2
                lg:grid-cols-4
              "
            >
              {post.related.map(
                (item) => (
                  <Link
                    key={
                      item.id
                    }
                    to={`/blog/${item.slug}`}
                    className="
                      group
                      overflow-hidden
                      rounded-[22px]
                      border
                      border-white/[0.07]
                      bg-white/[0.025]
                      transition
                      hover:-translate-y-1
                      hover:border-white/[0.12]
                    "
                  >
                    <div
                      className="
                        aspect-[16/10]
                        overflow-hidden
                        bg-[#080808]
                      "
                    >
                      {item.featuredImageUrl ? (
                        <img
                          src={
                            getMediaUrl(
                              item.featuredImageUrl
                            )
                          }
                          alt={
                            item.featuredImageAlt ||
                            item.title
                          }
                          loading="lazy"
                          decoding="async"
                          className="
                            h-full
                            w-full
                            object-cover
                            transition
                            duration-700
                            group-hover:scale-[1.04]
                          "
                        />
                      ) : (
                        <div
                          className="
                            h-full
                            w-full
                            bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.07),transparent_55%)]
                          "
                        />
                      )}
                    </div>

                    <div
                      className="
                        p-4
                      "
                    >
                      <p
                        className="
                          line-clamp-2
                          text-sm
                          font-semibold
                          leading-7
                          text-white/70
                        "
                      >
                        {item.title}
                      </p>

                      <p
                        className="
                          mt-2
                          text-[10px]
                          text-white/25
                        "
                      >
                        {formatDate(
                          item.publishedAt
                        )}
                      </p>
                    </div>
                  </Link>
                )
              )}
            </div>
          </div>
        </section>
      )}
    </main>
  );
};

const ArticleLoading = () => (
  <main
    dir="rtl"
    className="
      min-h-screen
      bg-[#030303]
      px-4
      pb-20
      pt-36
      text-white
      sm:px-6
    "
  >
    <div
      className="
        mx-auto
        max-w-[1160px]
        animate-pulse
      "
    >
      <div
        className="
          h-3
          w-44
          rounded-full
          bg-white/[0.05]
        "
      />

      <div
        className="
          mt-7
          h-12
          w-[85%]
          rounded-xl
          bg-white/[0.06]
        "
      />

      <div
        className="
          mt-3
          h-12
          w-[62%]
          rounded-xl
          bg-white/[0.06]
        "
      />

      <div
        className="
          mt-8
          h-5
          w-[55%]
          rounded-lg
          bg-white/[0.04]
        "
      />

      <div
        className="
          mt-12
          aspect-[21/9]
          rounded-[34px]
          bg-white/[0.04]
        "
      />
    </div>
  </main>
);

const getMediaUrl = (
  path
) => {
  if (!path) {
    return "";
  }

  const clean =
    String(path)
      .trim()
      .replace(
        /\\/g,
        "/"
      );

  if (
    clean.startsWith(
      "http://"
    ) ||
    clean.startsWith(
      "https://"
    ) ||
    clean.startsWith(
      "data:"
    )
  ) {
    return clean;
  }

  return `${API_URL}${
    clean.startsWith("/")
      ? ""
      : "/"
  }${clean}`;
};

const formatDate = (
  value
) => {
  if (!value) {
    return "";
  }

  try {
    return new Intl.DateTimeFormat(
      "fa-IR",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
      }
    ).format(
      new Date(value)
    );
  } catch {
    return "";
  }
};

export default BlogArticle;
