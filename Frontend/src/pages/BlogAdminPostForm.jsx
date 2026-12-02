import React, { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";

import BlogAdminLayout from "../components/BlogAdminLayout";
import RichTextEditor from "../components/RichTextEditor";
import {
  API_URL,
  blogAdminFetch,
  getBlogAdminToken,
} from "../services/blogApi";

const emptyPost = {
  title: "",
  slug: "",
  excerpt: "",
  contentHtml: "",
  featuredImageUrl: "",
  featuredImageAlt: "",
  categoryId: "",
  tagIds: [],
  status: "Draft",
  isFeatured: false,
  publishedAt: null,
  scheduledAt: "",
  seoTitle: "",
  metaDescription: "",
  focusKeyword: "",
  canonicalUrl: "",
  ogTitle: "",
  ogDescription: "",
  ogImageUrl: "",
  schemaType: "NewsArticle",
  allowIndex: true,
};

const BlogAdminPostForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [post, setPost] = useState(emptyPost);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [seo, setSeo] = useState(null);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const update = (key, value) => {
    setPost((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);

        const [categoryData, tagData] =
          await Promise.all([
            blogAdminFetch(
              "/api/blog-admin/categories"
            ),
            blogAdminFetch(
              "/api/blog-admin/tags"
            ),
          ]);

        if (cancelled) return;

        setCategories(categoryData || []);
        setTags(tagData || []);

        if (isEdit) {
          const data = await blogAdminFetch(
            `/api/blog-admin/posts/${id}`
          );

          if (cancelled) return;

          setPost({
            title: data.title || "",
            slug: data.slug || "",
            excerpt: data.excerpt || "",
            contentHtml: data.contentHtml || "",
            featuredImageUrl:
              data.featuredImageUrl || "",
            featuredImageAlt:
              data.featuredImageAlt || "",
            categoryId: data.categoryId || "",
            tagIds: data.tagIds || [],
            status: data.status || "Draft",
            isFeatured: Boolean(data.isFeatured),
            publishedAt: data.publishedAt || null,
            scheduledAt:
              toLocalDateTime(data.scheduledAt),
            seoTitle: data.seoTitle || "",
            metaDescription:
              data.metaDescription || "",
            focusKeyword:
              data.focusKeyword || "",
            canonicalUrl:
              data.canonicalUrl || "",
            ogTitle: data.ogTitle || "",
            ogDescription:
              data.ogDescription || "",
            ogImageUrl:
              data.ogImageUrl || "",
            schemaType:
              data.schemaType || "NewsArticle",
            allowIndex:
              data.allowIndex !== false,
          });

          setSeo(data.seo || null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err?.message ||
              "دریافت اطلاعات انجام نشد."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  useEffect(() => {
    const timer = window.setTimeout(
      async () => {
        if (!post.title.trim()) {
          setSeo(null);
          return;
        }

        try {
          const data = await blogAdminFetch(
            "/api/blog-admin/posts/analyze-seo",
            {
              method: "POST",
              body: JSON.stringify({
                title: post.title,
                slug: post.slug,
                contentHtml: post.contentHtml,
                featuredImageUrl:
                  post.featuredImageUrl,
                featuredImageAlt:
                  post.featuredImageAlt,
                seoTitle: post.seoTitle,
                metaDescription:
                  post.metaDescription,
                focusKeyword:
                  post.focusKeyword,
              }),
            }
          );

          setSeo(data);
        } catch {
          // SEO analysis must never block editing.
        }
      },
      650
    );

    return () => window.clearTimeout(timer);
  }, [
    post.title,
    post.slug,
    post.contentHtml,
    post.featuredImageUrl,
    post.featuredImageAlt,
    post.seoTitle,
    post.metaDescription,
    post.focusKeyword,
  ]);

  const uploadBlogImageFile = async (file) => {
    if (!file) return "";

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(
      `${API_URL}/api/blog-admin/upload/image`,
      {
        method: "POST",
        headers: {
          Authorization:
            `Bearer ${getBlogAdminToken()}`,
        },
        body: formData,
      }
    );

    const data = await response
      .json()
      .catch(() => null);

    if (!response.ok) {
      throw new Error(
        data?.message ||
          "آپلود تصویر انجام نشد."
      );
    }

    if (!data?.url) {
      throw new Error(
        "آدرس تصویر از سرور دریافت نشد."
      );
    }

    return data.url;
  };

  const uploadFeaturedImage = async (file) => {
    if (!file) return;

    try {
      setUploading(true);
      setError("");

      const url =
        await uploadBlogImageFile(file);

      setPost((prev) => ({
        ...prev,
        featuredImageUrl: url,
        ogImageUrl:
          prev.ogImageUrl || url,
      }));
    } catch (err) {
      setError(
        err?.message ||
          "آپلود تصویر انجام نشد."
      );
    } finally {
      setUploading(false);
    }
  };

  const removeFeaturedImage = () => {
    setPost((prev) => ({
      ...prev,
      featuredImageUrl: "",
      ogImageUrl:
        prev.ogImageUrl ===
        prev.featuredImageUrl
          ? ""
          : prev.ogImageUrl,
    }));
  };

  const toggleTag = (tagId) => {
    setPost((prev) => {
      const exists =
        prev.tagIds.includes(tagId);

      return {
        ...prev,
        tagIds: exists
          ? prev.tagIds.filter(
              (x) => x !== tagId
            )
          : [...prev.tagIds, tagId],
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!post.title.trim()) {
      setError("عنوان مقاله الزامی است.");
      return;
    }

    if (!post.categoryId) {
      setError(
        "دسته‌بندی مقاله را انتخاب کنید."
      );
      return;
    }

    if (
      post.status === "Scheduled" &&
      !post.scheduledAt
    ) {
      setError(
        "زمان انتشار را مشخص کنید."
      );
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...post,
        ogImageUrl:
          post.ogImageUrl ||
          post.featuredImageUrl ||
          "",
        categoryId: Number(post.categoryId),
        scheduledAt:
          post.status === "Scheduled" &&
          post.scheduledAt
            ? new Date(
                post.scheduledAt
              ).toISOString()
            : null,
        publishedAt:
          post.publishedAt || null,
      };

      const data = await blogAdminFetch(
        isEdit
          ? `/api/blog-admin/posts/${id}`
          : "/api/blog-admin/posts",
        {
          method: isEdit ? "PUT" : "POST",
          body: JSON.stringify(payload),
        }
      );

      setSuccess(
        data?.message || "مقاله ذخیره شد."
      );

      if (!isEdit && data?.id) {
        navigate(
          `/blog-admin/posts/edit/${data.id}`,
          { replace: true }
        );
      }
    } catch (err) {
      setError(
        err?.message ||
          "ذخیره مقاله انجام نشد."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <BlogAdminLayout
        title={
          isEdit
            ? "ویرایش مقاله"
            : "مقاله جدید"
        }
      >
        <div className="py-20 text-center text-white/30">
          در حال دریافت...
        </div>
      </BlogAdminLayout>
    );
  }

  const previewTitle =
    post.seoTitle.trim() ||
    post.title.trim() ||
    "عنوان مقاله";

  const previewDescription =
    post.metaDescription.trim() ||
    post.excerpt.trim() ||
    "توضیحات مقاله در نتایج جستجو اینجا نمایش داده می‌شود.";

  const previewSlug =
    post.slug.trim() || "article-slug";

  return (
    <BlogAdminLayout
      title={
        isEdit
          ? "ویرایش مقاله"
          : "مقاله جدید"
      }
      description="محتوا، انتشار و تنظیمات SEO را از یک صفحه مدیریت کنید."
      action={
        <button
          type="button"
          onClick={() =>
            navigate("/blog-admin/posts")
          }
          className="rounded-2xl border border-white/[0.08] px-4 py-3 text-xs text-white/45"
        >
          بازگشت به مقالات
        </button>
      }
    >
      <form
        onSubmit={handleSubmit}
        className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_370px]"
      >
        <div className="space-y-6">
          <Card title="محتوای مقاله">
            <div className="space-y-4">
              <Field label="عنوان مقاله">
                <input
                  value={post.title}
                  onChange={(e) =>
                    update("title", e.target.value)
                  }
                  className={inputClass}
                  placeholder="مثلاً بررسی کامل BYD Sealion 6"
                />
              </Field>

              <Field
                label="Slug"
                hint={`/blog/${previewSlug}`}
              >
                <input
                  dir="ltr"
                  value={post.slug}
                  onChange={(e) =>
                    update("slug", e.target.value)
                  }
                  className={`${inputClass} text-left`}
                  placeholder="byd-sealion-6-review"
                />
              </Field>

              <Field label="خلاصه مقاله">
                <textarea
                  value={post.excerpt}
                  onChange={(e) =>
                    update(
                      "excerpt",
                      e.target.value
                    )
                  }
                  className={`${inputClass} min-h-28 py-3 leading-7`}
                  placeholder="خلاصه کوتاهی برای کارت مقاله..."
                />
              </Field>

              <Field
                label="متن مقاله"
                hint="H1 اصلی از عنوان مقاله ساخته می‌شود؛ داخل متن از H2 و H3 استفاده کنید."
              >
                <RichTextEditor
                  value={post.contentHtml}
                  onChange={(value) =>
                    update(
                      "contentHtml",
                      value
                    )
                  }
                  onUploadImage={
                    uploadBlogImageFile
                  }
                  mediaBaseUrl={API_URL}
                  defaultImageAlt={
                    post.title
                  }
                />
              </Field>
            </div>
          </Card>

          <Card title="تصویر شاخص">
            <div className="grid gap-4 md:grid-cols-[260px_1fr]">
              <label
                className="
                  group relative flex min-h-[180px]
                  cursor-pointer items-center justify-center
                  overflow-hidden rounded-[22px] border
                  border-dashed border-white/[0.12]
                  bg-black/25 text-center transition
                  hover:border-white/20
                  hover:bg-white/[0.025]
                "
              >
                {post.featuredImageUrl ? (
                  <>
                    <img
                      src={toMediaUrl(
                        post.featuredImageUrl
                      )}
                      alt={
                        post.featuredImageAlt ||
                        post.title ||
                        "تصویر شاخص مقاله"
                      }
                      className="h-full min-h-[180px] w-full object-cover"
                    />

                    <div
                      className="
                        absolute inset-0 flex items-center
                        justify-center bg-black/55 opacity-0
                        transition group-hover:opacity-100
                      "
                    >
                      <span
                        className="
                          rounded-full border border-white/15
                          bg-black/50 px-4 py-2 text-xs
                          text-white/75 backdrop-blur-xl
                        "
                      >
                        تعویض تصویر
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="px-5">
                    <div
                      className="
                        mx-auto mb-3 flex h-10 w-10
                        items-center justify-center rounded-full
                        border border-white/[0.08]
                        bg-white/[0.04] text-lg text-white/40
                      "
                    >
                      +
                    </div>

                    <p className="text-xs text-white/45">
                      {uploading
                        ? "در حال آپلود..."
                        : "آپلود تصویر شاخص"}
                    </p>

                    <p className="mt-2 text-[10px] text-white/20">
                      JPG / PNG / WEBP
                    </p>
                  </div>
                )}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) =>
                    uploadFeaturedImage(
                      e.target.files?.[0]
                    )
                  }
                />
              </label>

              <div className="flex flex-col justify-center gap-4">
                <Field
                  label="Alt تصویر"
                  hint="برای SEO و دسترس‌پذیری"
                >
                  <input
                    value={post.featuredImageAlt}
                    onChange={(e) =>
                      update(
                        "featuredImageAlt",
                        e.target.value
                      )
                    }
                    className={inputClass}
                    placeholder="مثلاً نمای جلوی BYD Sealion 6"
                  />
                </Field>

                <p className="text-[11px] leading-6 text-white/25">
                  آدرس فایل بعد از Upload به‌صورت خودکار ذخیره می‌شود و نیازی به وارد کردن URL نیست.
                </p>

                {post.featuredImageUrl && (
                  <button
                    type="button"
                    onClick={removeFeaturedImage}
                    className="
                      w-fit rounded-xl border
                      border-red-500/15 bg-red-500/[0.04]
                      px-3 py-2 text-[11px] text-red-300
                      transition hover:bg-red-500/[0.08]
                    "
                  >
                    حذف تصویر
                  </button>
                )}
              </div>
            </div>
          </Card>

          <Card title="تنظیمات SEO">
            <div className="grid gap-4">
              <Field label="Focus Keyword">
                <input
                  value={post.focusKeyword}
                  onChange={(e) =>
                    update(
                      "focusKeyword",
                      e.target.value
                    )
                  }
                  className={inputClass}
                  placeholder="کلمه کلیدی اصلی"
                />
              </Field>

              <Field
                label="SEO Title"
                hint={`${post.seoTitle.length}/65`}
              >
                <input
                  value={post.seoTitle}
                  onChange={(e) =>
                    update(
                      "seoTitle",
                      e.target.value
                    )
                  }
                  className={inputClass}
                />
              </Field>

              <Field
                label="Meta Description"
                hint={`${post.metaDescription.length}/165`}
              >
                <textarea
                  value={
                    post.metaDescription
                  }
                  onChange={(e) =>
                    update(
                      "metaDescription",
                      e.target.value
                    )
                  }
                  className={`${inputClass} min-h-28 py-3 leading-7`}
                />
              </Field>

              <Field label="Canonical URL">
                <input
                  dir="ltr"
                  value={post.canonicalUrl}
                  onChange={(e) =>
                    update(
                      "canonicalUrl",
                      e.target.value
                    )
                  }
                  className={`${inputClass} text-left`}
                  placeholder={`https://rakhshkhodropars.com/blog/${previewSlug}`}
                />
              </Field>

              <div className="rounded-[20px] border border-white/[0.08] bg-black/25 p-4">
                <p className="mb-3 text-xs text-white/30">
                  پیش‌نمایش نتیجه Google
                </p>

                <div
                  dir="rtl"
                  className="rounded-2xl bg-white p-4"
                >
                  <p
                    dir="ltr"
                    className="truncate text-[11px] text-[#202124]"
                  >
                    rakhshkhodropars.com › blog › {previewSlug}
                  </p>

                  <p className="mt-1 text-lg text-[#1a0dab]">
                    {previewTitle}
                  </p>

                  <p className="mt-1 text-xs leading-6 text-[#4d5156]">
                    {previewDescription}
                  </p>
                </div>
              </div>

              <Field label="OG Title">
                <input
                  value={post.ogTitle}
                  onChange={(e) =>
                    update(
                      "ogTitle",
                      e.target.value
                    )
                  }
                  className={inputClass}
                />
              </Field>

              <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] px-4 py-3 text-[11px] leading-6 text-white/25">
                تصویر Open Graph به‌صورت خودکار از تصویر شاخص مقاله استفاده می‌شود.
              </div>

              <Field label="OG Description">
                <textarea
                  value={post.ogDescription}
                  onChange={(e) =>
                    update(
                      "ogDescription",
                      e.target.value
                    )
                  }
                  className={`${inputClass} min-h-24 py-3`}
                />
              </Field>
            </div>
          </Card>
        </div>

        <aside className="space-y-6 xl:sticky xl:top-24 xl:self-start">
          <Card title="انتشار">
            <div className="space-y-4">
              <Field label="وضعیت">
                <select
                  value={post.status}
                  onChange={(e) =>
                    update(
                      "status",
                      e.target.value
                    )
                  }
                  className={inputClass}
                >
                  <option value="Draft">
                    پیش‌نویس
                  </option>
                  <option value="Published">
                    انتشار
                  </option>
                  <option value="Scheduled">
                    زمان‌بندی
                  </option>
                </select>
              </Field>

              {post.status ===
                "Scheduled" && (
                <Field label="زمان انتشار">
                  <input
                    type="datetime-local"
                    value={post.scheduledAt}
                    onChange={(e) =>
                      update(
                        "scheduledAt",
                        e.target.value
                      )
                    }
                    className={inputClass}
                  />
                </Field>
              )}

              <label className="flex items-center gap-3 text-xs text-white/55">
                <input
                  type="checkbox"
                  checked={post.isFeatured}
                  onChange={(e) =>
                    update(
                      "isFeatured",
                      e.target.checked
                    )
                  }
                />
                مقاله ویژه
              </label>

              <label className="flex items-center gap-3 text-xs text-white/55">
                <input
                  type="checkbox"
                  checked={post.allowIndex}
                  onChange={(e) =>
                    update(
                      "allowIndex",
                      e.target.checked
                    )
                  }
                />
                اجازه Index توسط Google
              </label>

              <Field label="Schema">
                <select
                  value={post.schemaType}
                  onChange={(e) =>
                    update(
                      "schemaType",
                      e.target.value
                    )
                  }
                  className={inputClass}
                >
                  <option value="NewsArticle">
                    NewsArticle
                  </option>
                  <option value="BlogPosting">
                    BlogPosting
                  </option>
                </select>
              </Field>

              <button
                type="submit"
                disabled={saving}
                className="
                  flex h-12 w-full items-center justify-center
                  rounded-2xl bg-white text-sm font-semibold
                  text-black transition hover:bg-white/90
                  disabled:opacity-50
                "
              >
                {saving
                  ? "در حال ذخیره..."
                  : isEdit
                    ? "ذخیره تغییرات"
                    : "ساخت مقاله"}
              </button>
            </div>
          </Card>

          <Card title="دسته‌بندی">
            <select
              value={post.categoryId}
              onChange={(e) =>
                update(
                  "categoryId",
                  e.target.value
                )
              }
              className={inputClass}
            >
              <option value="">
                انتخاب کنید
              </option>

              {categories.map(
                (category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                )
              )}
            </select>
          </Card>

          <Card title="برچسب‌ها">
            <div className="max-h-52 space-y-2 overflow-y-auto">
              {tags.map((tag) => (
                <label
                  key={tag.id}
                  className="flex items-center gap-3 rounded-xl px-2 py-2 text-xs text-white/45 hover:bg-white/[0.03]"
                >
                  <input
                    type="checkbox"
                    checked={
                      post.tagIds.includes(
                        tag.id
                      )
                    }
                    onChange={() =>
                      toggleTag(tag.id)
                    }
                  />
                  {tag.name}
                </label>
              ))}

              {!tags.length && (
                <p className="text-xs text-white/25">
                  هنوز برچسبی ساخته نشده است.
                </p>
              )}
            </div>
          </Card>

          <Card title="Content SEO Score">
            {seo ? (
              <>
                <div className="mb-4 flex items-center gap-4">
                  <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04]">
                    <span className="text-xl font-bold">
                      {seo.score}
                    </span>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-white/80">
                      {seo.label}
                    </p>
                    <p className="mt-1 text-[10px] leading-5 text-white/25">
                      این امتیاز چک‌لیست محتوایی است، نه رتبه Google.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  {(seo.checks || []).map(
                    (check) => (
                      <div
                        key={check.key}
                        className="rounded-xl border border-white/[0.06] bg-black/20 px-3 py-2.5"
                      >
                        <div className="flex items-center gap-2 text-xs">
                          <span>
                            {check.passed
                              ? "✓"
                              : "!"}
                          </span>
                          <span
                            className={
                              check.passed
                                ? "text-green-300/80"
                                : "text-amber-300/80"
                            }
                          >
                            {check.title}
                          </span>
                        </div>

                        <p className="mt-1 text-[10px] leading-5 text-white/25">
                          {check.message}
                        </p>
                      </div>
                    )
                  )}
                </div>
              </>
            ) : (
              <p className="text-xs leading-6 text-white/25">
                با وارد کردن عنوان و اطلاعات SEO، تحلیل به‌صورت خودکار انجام می‌شود.
              </p>
            )}
          </Card>

          {error && (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.07] px-4 py-3 text-xs leading-6 text-red-300">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-2xl border border-green-500/20 bg-green-500/[0.07] px-4 py-3 text-xs leading-6 text-green-300">
              {success}
            </div>
          )}
        </aside>
      </form>
    </BlogAdminLayout>
  );
};

const Card = ({ title, children }) => (
  <section className="rounded-[26px] border border-white/[0.08] bg-white/[0.035] p-5 backdrop-blur-xl">
    <h2 className="mb-5 text-sm font-semibold text-white/75">
      {title}
    </h2>
    {children}
  </section>
);

const Field = ({
  label,
  hint,
  children,
}) => (
  <label className="block">
    <div className="mb-2 flex items-center justify-between gap-3">
      <span className="text-xs text-white/45">
        {label}
      </span>

      {hint && (
        <span className="max-w-[65%] truncate text-[10px] text-white/20">
          {hint}
        </span>
      )}
    </div>
    {children}
  </label>
);

const inputClass = `
  min-h-12 w-full rounded-2xl border border-white/[0.08]
  bg-black/25 px-4 text-sm text-white/70 outline-none transition
  placeholder:text-white/20 focus:border-white/20 focus:bg-black/35
`;

const toLocalDateTime = (value) => {
  if (!value) return "";

  const date = new Date(value);
  const offset = date.getTimezoneOffset();

  return new Date(
    date.getTime() - offset * 60000
  )
    .toISOString()
    .slice(0, 16);
};

const toMediaUrl = (path) => {
  if (!path) return "";

  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("data:")
  ) {
    return path;
  }

  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
};

export default BlogAdminPostForm;
