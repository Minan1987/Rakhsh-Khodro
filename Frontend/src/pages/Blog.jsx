import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";

import Seo from "../components/Seo";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (
    window.location.hostname === "localhost"
      ? "http://localhost:5272"
      : "https://api.rakhshkhodropars.com"
  );

const Blog = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { slug: categorySlug } = useParams();
  const [searchParams] = useSearchParams();

  const isSearchPage =
    location.pathname === "/blog/search";

  const searchQuery =
    isSearchPage
      ? (searchParams.get("q") || "").trim()
      : "";

  const tagSlug =
    searchParams.get("tag") || "";

  const page =
    Math.max(
      Number(searchParams.get("page")) || 1,
      1
    );

  const [
    posts,
    setPosts,
  ] = useState([]);

  const [
    categories,
    setCategories,
  ] = useState([]);

  const [
    pagination,
    setPagination,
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
    searchInput,
    setSearchInput,
  ] = useState(searchQuery);

  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const controller =
      new AbortController();

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        const params =
          new URLSearchParams({
            page: String(page),
            pageSize: "12",
          });

        if (categorySlug) {
          params.set(
            "category",
            categorySlug
          );
        }

        if (searchQuery) {
          params.set(
            "search",
            searchQuery
          );
        }

        if (tagSlug) {
          params.set(
            "tag",
            tagSlug
          );
        }

        const [
          postsResponse,
          categoriesResponse,
        ] =
          await Promise.all([
            fetch(
              `${API_URL}/api/blog/posts?${params.toString()}`,
              {
                signal:
                  controller.signal,
                headers: {
                  Accept:
                    "application/json",
                },
              }
            ),

            fetch(
              `${API_URL}/api/blog/categories`,
              {
                signal:
                  controller.signal,
                headers: {
                  Accept:
                    "application/json",
                },
              }
            ),
          ]);

        if (!postsResponse.ok) {
          throw new Error(
            "دریافت مقالات انجام نشد."
          );
        }

        if (!categoriesResponse.ok) {
          throw new Error(
            "دریافت دسته‌بندی‌ها انجام نشد."
          );
        }

        const postsData =
          await postsResponse.json();

        const categoriesData =
          await categoriesResponse.json();

        if (controller.signal.aborted) {
          return;
        }

        setPosts(
          Array.isArray(
            postsData?.items
          )
            ? postsData.items
            : []
        );

        setPagination(
          postsData?.pagination ||
          null
        );

        setCategories(
          Array.isArray(
            categoriesData
          )
            ? categoriesData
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
          "Blog API Error:",
          err
        );

        setError(
          err?.message ||
            "خطایی در دریافت مقالات رخ داد."
        );
      } finally {
        if (
          !controller.signal
            .aborted
        ) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      controller.abort();
    };
  }, [
    categorySlug,
    searchQuery,
    tagSlug,
    page,
  ]);

  const activeCategory =
    useMemo(
      () =>
        categories.find(
          (category) =>
            category.slug ===
            categorySlug
        ) || null,
      [
        categories,
        categorySlug,
      ]
    );

  const pageTitle =
    isSearchPage
      ? searchQuery
        ? `نتایج جستجو برای «${searchQuery}»`
        : "جستجو در وبلاگ"
      : activeCategory
        ? activeCategory.name
        : tagSlug
          ? `برچسب: ${tagSlug}`
          : "اخبار و مقالات";

  const pageDescription =
    activeCategory?.description ||
    (
      isSearchPage
        ? "نتایج جستجو در اخبار و مقالات رخش خودرو پارس."
        : "تازه‌ترین اخبار خودرو، بررسی محصولات، راهنمای خرید و مطالب تخصصی رخش خودرو پارس."
    );

  const featuredPost =
    !categorySlug &&
    !searchQuery &&
    !tagSlug
      ? posts.find(
          (post) =>
            post.isFeatured
        ) || posts[0] || null
      : null;

  const regularPosts =
    featuredPost
      ? posts.filter(
          (post) =>
            post.id !==
            featuredPost.id
        )
      : posts;

  const submitSearch = (
    event
  ) => {
    event.preventDefault();

    const clean =
      searchInput.trim();

    if (!clean) {
      navigate("/blog");
      return;
    }

    navigate(
      `/blog/search?q=${encodeURIComponent(clean)}`
    );
  };

  const goToPage = (
    nextPage
  ) => {
    const params =
      new URLSearchParams(
        searchParams
      );

    params.set(
      "page",
      String(nextPage)
    );

    const query =
      params.toString();

    if (categorySlug) {
      navigate(
        `/blog/category/${categorySlug}${query ? `?${query}` : ""}`
      );
      return;
    }

    if (isSearchPage) {
      navigate(
        `/blog/search${query ? `?${query}` : ""}`
      );
      return;
    }

    navigate(
      `/blog${query ? `?${query}` : ""}`
    );
  };

  return (
    <main
      dir="rtl"
      className="
        min-h-screen
        bg-[#030303]
        pb-24
        pt-28
        text-white
        md:pt-32
      "
    >
      {(categorySlug ||
        isSearchPage ||
        tagSlug) && (
        <Seo
          title={`${pageTitle} | رخش خودرو پارس`}
          description={pageDescription}
          canonicalPath={
            isSearchPage
              ? `/blog/search${searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : ""}`
              : categorySlug
                ? `/blog/category/${categorySlug}`
                : `/blog?tag=${encodeURIComponent(tagSlug)}`
          }
          robots={
            isSearchPage ||
            tagSlug
              ? "noindex, follow"
              : "index, follow"
          }
        />
      )}

      <section
        className="
          relative
          overflow-hidden
          px-4
          pb-14
          sm:px-6
          md:pb-20
        "
      >
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            inset-0
          "
        >
          <div
            className="
              absolute
              right-[-180px]
              top-[-120px]
              h-[460px]
              w-[460px]
              rounded-full
              bg-white/[0.03]
              blur-[140px]
            "
          />

          <div
            className="
              absolute
              left-[-160px]
              top-[30%]
              h-[380px]
              w-[380px]
              rounded-full
              bg-white/[0.018]
              blur-[130px]
            "
          />
        </div>

        <div
          className="
            relative
            z-10
            mx-auto
            max-w-[1450px]
          "
        >
          <div
            className="
              max-w-3xl
            "
          >
            <p
              className="
                mb-4
                text-[10px]
                tracking-[0.34em]
                text-white/25
              "
            >
              RAKHSH JOURNAL
            </p>

            <h1
              className="
                text-3xl
                font-bold
                leading-tight
                sm:text-4xl
                md:text-6xl
              "
            >
              {pageTitle}
            </h1>

            <p
              className="
                mt-5
                max-w-2xl
                text-sm
                leading-8
                text-white/40
                md:text-base
              "
            >
              {pageDescription}
            </p>
          </div>

          <form
            onSubmit={
              submitSearch
            }
            className="
              mt-9
              flex
              max-w-2xl
              gap-2
              rounded-[22px]
              border
              border-white/[0.08]
              bg-white/[0.035]
              p-2
              backdrop-blur-xl
            "
          >
            <input
              type="search"
              value={
                searchInput
              }
              onChange={(
                event
              ) =>
                setSearchInput(
                  event.target.value
                )
              }
              placeholder="جستجو در اخبار و مقالات..."
              className="
                h-12
                min-w-0
                flex-1
                bg-transparent
                px-3
                text-sm
                text-white/75
                outline-none
                placeholder:text-white/20
              "
            />

            <button
              type="submit"
              className="
                rounded-[16px]
                bg-white
                px-5
                text-xs
                font-semibold
                text-black
                transition
                hover:bg-white/90
              "
            >
              جستجو
            </button>
          </form>

          <div
            className="
              mt-7
              flex
              gap-2
              overflow-x-auto
              pb-2
              [scrollbar-width:none]
              [&::-webkit-scrollbar]:hidden
            "
          >
            <Link
              to="/blog"
              className={chipClass(
                !categorySlug &&
                !tagSlug &&
                !isSearchPage
              )}
            >
              همه
            </Link>

            {categories.map(
              (category) => (
                <Link
                  key={
                    category.id
                  }
                  to={`/blog/category/${category.slug}`}
                  className={chipClass(
                    category.slug ===
                      categorySlug
                  )}
                >
                  {category.name}

                  {category.postCount >
                    0 && (
                    <span
                      className="
                        text-[9px]
                        opacity-45
                      "
                    >
                      {category.postCount}
                    </span>
                  )}
                </Link>
              )
            )}
          </div>
        </div>
      </section>

      <section
        className="
          px-4
          sm:px-6
        "
      >
        <div
          className="
            mx-auto
            max-w-[1450px]
          "
        >
          {error && (
            <div
              className="
                rounded-[24px]
                border
                border-red-500/15
                bg-red-500/[0.05]
                px-5
                py-5
                text-sm
                text-red-300
              "
            >
              {error}
            </div>
          )}

          {loading ? (
            <BlogSkeleton />
          ) : (
            <>
              {featuredPost && (
                <FeaturedArticle
                  post={
                    featuredPost
                  }
                />
              )}

              {regularPosts.length >
                0 && (
                <div
                  className={`
                    grid
                    gap-5
                    sm:grid-cols-2
                    lg:grid-cols-3

                    ${
                      featuredPost
                        ? "mt-8"
                        : ""
                    }
                  `}
                >
                  {regularPosts.map(
                    (post) => (
                      <ArticleCard
                        key={
                          post.id
                        }
                        post={
                          post
                        }
                      />
                    )
                  )}
                </div>
              )}

              {!featuredPost &&
                regularPosts.length ===
                  0 &&
                !error && (
                <div
                  className="
                    rounded-[28px]
                    border
                    border-white/[0.07]
                    bg-white/[0.025]
                    px-5
                    py-20
                    text-center
                  "
                >
                  <p
                    className="
                      text-lg
                      font-semibold
                      text-white/65
                    "
                  >
                    مقاله‌ای پیدا نشد
                  </p>

                  <p
                    className="
                      mt-3
                      text-sm
                      text-white/25
                    "
                  >
                    فیلتر یا عبارت جستجو را تغییر دهید.
                  </p>
                </div>
              )}

              {pagination &&
                pagination.totalPages >
                  1 && (
                  <Pagination
                    pagination={
                      pagination
                    }
                    onChange={
                      goToPage
                    }
                  />
                )}
            </>
          )}
        </div>
      </section>
    </main>
  );
};

const FeaturedArticle = ({
  post,
}) => (
  <Link
    to={`/blog/${post.slug}`}
    className="
      group
      relative
      block
      min-h-[520px]
      overflow-hidden
      rounded-[34px]
      border
      border-white/[0.08]
      bg-[#090909]
      md:min-h-[620px]
    "
  >
    {post.featuredImageUrl ? (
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
        className="
          absolute
          inset-0
          h-full
          w-full
          object-cover
          transition
          duration-700
          group-hover:scale-[1.025]
        "
      />
    ) : (
      <div
        className="
          absolute
          inset-0
          bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.09),transparent_50%)]
        "
      />
    )}

    <div
      className="
        absolute
        inset-0
        bg-gradient-to-t
        from-black
        via-black/45
        to-black/15
      "
    />

    <div
      className="
        absolute
        inset-x-0
        bottom-0
        z-10
        p-6
        sm:p-8
        md:p-12
      "
    >
      <div
        className="
          mb-4
          flex
          flex-wrap
          items-center
          gap-2
          text-[11px]
          text-white/50
        "
      >
        {post.category?.name && (
          <span>
            {post.category.name}
          </span>
        )}

        <span>
          {formatDate(
            post.publishedAt
          )}
        </span>

        <span>
          {Number(
            post.viewCount || 0
          ).toLocaleString(
            "fa-IR"
          )} بازدید
        </span>
      </div>

      <h2
        className="
          max-w-4xl
          text-3xl
          font-bold
          leading-[1.45]
          md:text-5xl
        "
      >
        {post.title}
      </h2>

      {post.excerpt && (
        <p
          className="
            mt-5
            max-w-2xl
            text-sm
            leading-8
            text-white/55
          "
        >
          {post.excerpt}
        </p>
      )}

      <div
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
        مطالعه مقاله
      </div>
    </div>
  </Link>
);

const ArticleCard = ({
  post,
}) => (
  <Link
    to={`/blog/${post.slug}`}
    className="
      group
      overflow-hidden
      rounded-[26px]
      border
      border-white/[0.08]
      bg-white/[0.03]
      transition
      duration-400
      hover:-translate-y-1
      hover:border-white/[0.14]
    "
  >
    <div
      className="
        relative
        aspect-[16/10]
        overflow-hidden
        bg-[#0a0a0a]
      "
    >
      {post.featuredImageUrl ? (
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
          loading="lazy"
          decoding="async"
          className="
            h-full
            w-full
            object-cover
            transition
            duration-700
            group-hover:scale-[1.035]
          "
        />
      ) : (
        <div
          className="
            h-full
            w-full
            bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.08),transparent_50%)]
          "
        />
      )}
    </div>

    <div
      className="
        p-5
        sm:p-6
      "
    >
      <div
        className="
          mb-3
          flex
          flex-wrap
          items-center
          gap-2
          text-[10px]
          text-white/30
        "
      >
        {post.category?.name && (
          <>
            <span>
              {post.category.name}
            </span>

            <span
              className="
                h-1
                w-1
                rounded-full
                bg-white/20
              "
            />
          </>
        )}

        <span>
          {formatDate(
            post.publishedAt
          )}
        </span>
      </div>

      <h2
        className="
          line-clamp-2
          text-lg
          font-bold
          leading-8
          text-white/80
          transition
          group-hover:text-white
          md:text-xl
        "
      >
        {post.title}
      </h2>

      {post.excerpt && (
        <p
          className="
            mt-3
            line-clamp-2
            text-xs
            leading-6
            text-white/35
          "
        >
          {post.excerpt}
        </p>
      )}

      {post.tags?.length >
        0 && (
        <div
          className="
            mt-5
            flex
            flex-wrap
            gap-2
          "
        >
          {post.tags
            .slice(0, 3)
            .map(
              (tag) => (
                <span
                  key={
                    tag.blogTagId
                  }
                  className="
                    rounded-full
                    bg-white/[0.04]
                    px-2.5
                    py-1
                    text-[9px]
                    text-white/30
                  "
                >
                  #{tag.name}
                </span>
              )
            )}
        </div>
      )}
    </div>
  </Link>
);

const Pagination = ({
  pagination,
  onChange,
}) => (
  <div
    className="
      mt-10
      flex
      items-center
      justify-center
      gap-3
    "
  >
    <button
      type="button"
      disabled={
        !pagination.hasPreviousPage
      }
      onClick={() =>
        onChange(
          pagination.page - 1
        )
      }
      className="
        rounded-full
        border
        border-white/[0.08]
        px-4
        py-2.5
        text-xs
        text-white/45
        transition
        hover:bg-white/[0.05]
        disabled:cursor-not-allowed
        disabled:opacity-25
      "
    >
      قبلی
    </button>

    <span
      className="
        min-w-24
        text-center
        text-xs
        text-white/35
      "
    >
      صفحه{" "}
      {pagination.page.toLocaleString(
        "fa-IR"
      )} از{" "}
      {pagination.totalPages.toLocaleString(
        "fa-IR"
      )}
    </span>

    <button
      type="button"
      disabled={
        !pagination.hasNextPage
      }
      onClick={() =>
        onChange(
          pagination.page + 1
        )
      }
      className="
        rounded-full
        border
        border-white/[0.08]
        px-4
        py-2.5
        text-xs
        text-white/45
        transition
        hover:bg-white/[0.05]
        disabled:cursor-not-allowed
        disabled:opacity-25
      "
    >
      بعدی
    </button>
  </div>
);

const BlogSkeleton = () => (
  <div
    className="
      grid
      gap-5
      sm:grid-cols-2
      lg:grid-cols-3
    "
  >
    {[0, 1, 2, 3, 4, 5].map(
      (item) => (
        <div
          key={item}
          className="
            h-[390px]
            animate-pulse
            rounded-[26px]
            border
            border-white/[0.06]
            bg-white/[0.025]
          "
        />
      )
    )}
  </div>
);

const chipClass = (
  active
) => `
  inline-flex
  flex-shrink-0
  items-center
  gap-2
  rounded-full
  border
  px-4
  py-2.5
  text-[11px]
  transition

  ${
    active
      ? "border-white bg-white text-black"
      : "border-white/[0.08] bg-white/[0.03] text-white/40 hover:bg-white/[0.06] hover:text-white/70"
  }
`;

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

export default Blog;
