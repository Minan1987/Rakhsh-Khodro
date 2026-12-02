import React, { useEffect, useState } from "react";
import BlogAdminLayout from "../components/BlogAdminLayout";
import { blogAdminFetch } from "../services/blogApi";

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  imageUrl: "",
  isActive: true,
  sortOrder: 0,
};

const BlogAdminCategories = () => {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setLoading(true);

      const data = await blogAdminFetch(
        "/api/blog-admin/categories"
      );

      setItems(data || []);
    } catch (err) {
      setError(
        err?.message ||
          "دریافت دسته‌بندی‌ها انجام نشد."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await blogAdminFetch(
        editingId
          ? `/api/blog-admin/categories/${editingId}`
          : "/api/blog-admin/categories",
        {
          method:
            editingId ? "PUT" : "POST",
          body: JSON.stringify({
            ...form,
            sortOrder:
              Number(form.sortOrder) || 0,
          }),
        }
      );

      setForm(emptyForm);
      setEditingId(null);

      await load();
    } catch (err) {
      setError(
        err?.message ||
          "ذخیره دسته‌بندی انجام نشد."
      );
    }
  };

  const edit = (item) => {
    setEditingId(item.id);

    setForm({
      name: item.name || "",
      slug: item.slug || "",
      description:
        item.description || "",
      imageUrl: item.imageUrl || "",
      isActive:
        item.isActive !== false,
      sortOrder: item.sortOrder || 0,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const remove = async (item) => {
    if (
      !window.confirm(
        `دسته‌بندی «${item.name}» حذف شود؟`
      )
    ) {
      return;
    }

    try {
      await blogAdminFetch(
        `/api/blog-admin/categories/${item.id}`,
        { method: "DELETE" }
      );

      await load();
    } catch (err) {
      setError(
        err?.message || "حذف انجام نشد."
      );
    }
  };

  return (
    <BlogAdminLayout
      title="دسته‌بندی‌های وبلاگ"
      description="دسته‌های اصلی مثل اخبار خودرو، BYD، Toyota و راهنمای خرید را مدیریت کنید."
    >
      {error && (
        <div className="mb-5 rounded-2xl border border-red-500/20 bg-red-500/[0.07] px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <form
          onSubmit={submit}
          className="
            space-y-4 rounded-[26px] border border-white/[0.08]
            bg-white/[0.035] p-5 xl:sticky xl:top-24 xl:self-start
          "
        >
          <h2 className="text-sm font-semibold text-white/75">
            {editingId
              ? "ویرایش دسته‌بندی"
              : "دسته‌بندی جدید"}
          </h2>

          <Input
            label="نام"
            value={form.name}
            onChange={(value) =>
              setForm((prev) => ({
                ...prev,
                name: value,
              }))
            }
          />

          <Input
            label="Slug"
            value={form.slug}
            dir="ltr"
            onChange={(value) =>
              setForm((prev) => ({
                ...prev,
                slug: value,
              }))
            }
          />

          <label>
            <span className="mb-2 block text-xs text-white/40">
              توضیحات
            </span>

            <textarea
              value={form.description}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  description:
                    event.target.value,
                }))
              }
              className={`${inputClass} min-h-28 py-3`}
            />
          </label>

          <Input
            label="آدرس تصویر دسته"
            value={form.imageUrl}
            dir="ltr"
            onChange={(value) =>
              setForm((prev) => ({
                ...prev,
                imageUrl: value,
              }))
            }
          />

          <Input
            label="ترتیب نمایش"
            type="number"
            value={form.sortOrder}
            onChange={(value) =>
              setForm((prev) => ({
                ...prev,
                sortOrder: value,
              }))
            }
          />

          <label className="flex items-center gap-3 text-xs text-white/45">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  isActive:
                    event.target.checked,
                }))
              }
            />
            فعال
          </label>

          <button
            type="submit"
            className="h-12 w-full rounded-2xl bg-white text-sm font-semibold text-black"
          >
            {editingId
              ? "ذخیره تغییرات"
              : "ساخت دسته‌بندی"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
              className="w-full text-xs text-white/30"
            >
              انصراف
            </button>
          )}
        </form>

        <div className="overflow-hidden rounded-[26px] border border-white/[0.08] bg-white/[0.03]">
          {loading ? (
            <div className="py-16 text-center text-white/25">
              در حال دریافت...
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="
                    flex flex-col gap-4 p-5
                    sm:flex-row sm:items-center sm:justify-between
                  "
                >
                  <div>
                    <p className="text-sm text-white/75">
                      {item.name}
                    </p>

                    <p
                      dir="ltr"
                      className="mt-1 text-left text-[10px] text-white/20"
                    >
                      {item.slug}
                    </p>

                    <p className="mt-2 text-[10px] text-white/25">
                      {item.postCount} مقاله
                    </p>
                  </div>

                  <div className="flex gap-2">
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
                      className="rounded-xl border border-red-500/15 px-3 py-2 text-[11px] text-red-300"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))}

              {!items.length && (
                <div className="py-16 text-center text-white/25">
                  هنوز دسته‌بندی ساخته نشده است.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </BlogAdminLayout>
  );
};

const Input = ({
  label,
  value,
  onChange,
  type = "text",
  dir,
}) => (
  <label>
    <span className="mb-2 block text-xs text-white/40">
      {label}
    </span>

    <input
      type={type}
      dir={dir}
      value={value}
      onChange={(event) =>
        onChange(event.target.value)
      }
      className={inputClass}
    />
  </label>
);

const inputClass = `
  min-h-12 w-full rounded-2xl border border-white/[0.08]
  bg-black/25 px-4 text-sm text-white/70 outline-none
`;

const miniButton = `
  rounded-xl border border-white/[0.08]
  px-3 py-2 text-[11px] text-white/45
`;

export default BlogAdminCategories;
