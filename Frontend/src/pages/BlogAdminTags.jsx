import React, { useEffect, useState } from "react";
import BlogAdminLayout from "../components/BlogAdminLayout";
import { blogAdminFetch } from "../services/blogApi";

const BlogAdminTags = () => {
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const data = await blogAdminFetch(
        "/api/blog-admin/tags"
      );
      setItems(data || []);
    } catch (err) {
      setError(
        err?.message ||
          "دریافت برچسب‌ها انجام نشد."
      );
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (event) => {
    event.preventDefault();

    if (!name.trim()) {
      setError(
        "نام برچسب را وارد کنید."
      );
      return;
    }

    try {
      setError("");

      await blogAdminFetch(
        editingId
          ? `/api/blog-admin/tags/${editingId}`
          : "/api/blog-admin/tags",
        {
          method:
            editingId ? "PUT" : "POST",
          body: JSON.stringify({
            name: name.trim(),
            slug: slug.trim(),
          }),
        }
      );

      setName("");
      setSlug("");
      setEditingId(null);

      await load();
    } catch (err) {
      setError(
        err?.message ||
          "ذخیره برچسب انجام نشد."
      );
    }
  };

  const edit = (item) => {
    setEditingId(item.id);
    setName(item.name || "");
    setSlug(item.slug || "");
  };

  const remove = async (item) => {
    if (
      !window.confirm(
        `برچسب «${item.name}» حذف شود؟`
      )
    ) {
      return;
    }

    try {
      await blogAdminFetch(
        `/api/blog-admin/tags/${item.id}`,
        { method: "DELETE" }
      );

      await load();
    } catch (err) {
      setError(
        err?.message ||
          "حذف برچسب انجام نشد."
      );
    }
  };

  return (
    <BlogAdminLayout
      title="برچسب‌ها"
      description="برچسب‌های موضوعی برای اتصال مقالات مرتبط به یکدیگر."
    >
      {error && (
        <div className="mb-5 rounded-2xl border border-red-500/20 bg-red-500/[0.07] px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <form
        onSubmit={submit}
        className="
          mb-6 grid gap-3 rounded-[24px] border border-white/[0.08]
          bg-white/[0.03] p-4 md:grid-cols-[1fr_1fr_auto]
        "
      >
        <input
          value={name}
          onChange={(e) =>
            setName(e.target.value)
          }
          placeholder="نام برچسب"
          className={inputClass}
        />

        <input
          dir="ltr"
          value={slug}
          onChange={(e) =>
            setSlug(e.target.value)
          }
          placeholder="slug"
          className={`${inputClass} text-left`}
        />

        <button
          type="submit"
          className="min-h-12 rounded-2xl bg-white px-5 text-sm font-semibold text-black"
        >
          {editingId ? "ذخیره" : "افزودن"}
        </button>
      </form>

      {editingId && (
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setName("");
            setSlug("");
          }}
          className="mb-4 text-xs text-white/30"
        >
          لغو ویرایش
        </button>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-[22px] border border-white/[0.08] bg-white/[0.03] p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-white/70">
                  #{item.name}
                </p>

                <p
                  dir="ltr"
                  className="mt-1 text-left text-[10px] text-white/20"
                >
                  {item.slug}
                </p>

                <p className="mt-3 text-[10px] text-white/25">
                  {item.postCount} مقاله
                </p>
              </div>

              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => edit(item)}
                  className={miniButton}
                >
                  ویرایش
                </button>

                <button
                  type="button"
                  onClick={() => remove(item)}
                  className="rounded-lg px-2 py-1.5 text-[10px] text-red-300 hover:bg-red-500/[0.07]"
                >
                  حذف
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </BlogAdminLayout>
  );
};

const inputClass = `
  min-h-12 w-full rounded-2xl border border-white/[0.08]
  bg-black/25 px-4 text-sm text-white/70 outline-none
`;

const miniButton = `
  rounded-lg px-2 py-1.5 text-[10px]
  text-white/40 hover:bg-white/[0.05]
`;

export default BlogAdminTags;
