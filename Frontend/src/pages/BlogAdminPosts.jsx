import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import BlogAdminLayout from "../components/BlogAdminLayout";
import { blogAdminFetch } from "../services/blogApi";

const BlogAdminPosts = () => {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({});
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPosts = async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: "1",
        pageSize: "100",
        status,
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      const data = await blogAdminFetch(
        `/api/blog-admin/posts?${params.toString()}`
      );

      setItems(data?.items || []);
      setStats(data?.stats || {});
    } catch (err) {
      setError(
        err?.message || "دریافت مقالات انجام نشد."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(loadPosts, 300);
    return () => window.clearTimeout(timer);
  }, [search, status]);

  const runAction = async (post, action) => {
    try {
      setError("");

      if (action === "delete") {
        const ok = window.confirm(
          `مقاله «${post.title}» حذف شود؟`
        );

        if (!ok) return;

        await blogAdminFetch(
          `/api/blog-admin/posts/${post.id}`,
          { method: "DELETE" }
        );
      } else {
        await blogAdminFetch(
          `/api/blog-admin/posts/${post.id}/${action}`,
          { method: "POST" }
        );
      }

      await loadPosts();
    } catch (err) {
      setError(
        err?.message || "انجام عملیات ممکن نشد."
      );
    }
  };

  return (
    <BlogAdminLayout
      title="مقالات"
      description={`کل ${stats.total ?? 0} مقاله — ${stats.published ?? 0} منتشر شده`}
      action={
        <Link
          to="/blog-admin/posts/new"
          className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-black"
        >
          + مقاله جدید
        </Link>
      }
    >
      <div className="mb-5 grid gap-3 rounded-[24px] border border-white/[0.07] bg-white/[0.03] p-4 md:grid-cols-[1fr_220px]">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="جستجو در عنوان یا Slug..."
          className={controlClass}
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={controlClass}
        >
          <option value="all">همه وضعیت‌ها</option>
          <option value="Published">منتشر شده</option>
          <option value="Draft">پیش‌نویس</option>
          <option value="Scheduled">زمان‌بندی شده</option>
        </select>
      </div>

      {error && (
        <div className="mb-5 rounded-2xl border border-red-500/20 bg-red-500/[0.07] px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-[26px] border border-white/[0.08] bg-white/[0.03]">
        <table className="min-w-[900px] w-full text-right">
          <thead>
            <tr className="border-b border-white/[0.07] text-[11px] text-white/30">
              <th className="px-5 py-4">مقاله</th>
              <th className="px-5 py-4">دسته‌بندی</th>
              <th className="px-5 py-4">وضعیت</th>
              <th className="px-5 py-4">بازدید</th>
              <th className="px-5 py-4">آخرین ویرایش</th>
              <th className="px-5 py-4">عملیات</th>
            </tr>
          </thead>

          <tbody>
            {items.map((post) => (
              <tr
                key={post.id}
                className="border-b border-white/[0.055] text-sm last:border-b-0"
              >
                <td className="px-5 py-4">
                  <Link
                    to={`/blog-admin/posts/edit/${post.id}`}
                    className="font-medium text-white/80 hover:text-white"
                  >
                    {post.title}
                  </Link>

                  <p className="mt-1 max-w-[320px] truncate text-[10px] text-white/20">
                    /blog/{post.slug}
                  </p>
                </td>

                <td className="px-5 py-4 text-white/40">
                  {post.category?.name || "-"}
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-[10px] text-white/45">
                    {statusLabel(post.status)}
                  </span>
                </td>

                <td className="px-5 py-4 text-white/35">
                  {post.viewCount}
                </td>

                <td className="px-5 py-4 text-xs text-white/30">
                  {formatDate(post.updatedAt)}
                </td>

                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-2">
                    <Link
                      to={`/blog-admin/posts/edit/${post.id}`}
                      className={miniButton}
                    >
                      ویرایش
                    </Link>

                    {post.status !== "Published" && (
                      <button
                        type="button"
                        onClick={() => runAction(post, "publish")}
                        className={miniButton}
                      >
                        انتشار
                      </button>
                    )}

                    {post.status !== "Draft" && (
                      <button
                        type="button"
                        onClick={() => runAction(post, "draft")}
                        className={miniButton}
                      >
                        پیش‌نویس
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => runAction(post, "delete")}
                      className="rounded-xl border border-red-500/15 px-3 py-2 text-[11px] text-red-300 hover:bg-red-500/[0.07]"
                    >
                      حذف
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!loading && items.length === 0 && (
          <div className="py-16 text-center text-sm text-white/25">
            مقاله‌ای پیدا نشد.
          </div>
        )}

        {loading && (
          <div className="py-16 text-center text-sm text-white/25">
            در حال دریافت...
          </div>
        )}
      </div>
    </BlogAdminLayout>
  );
};

const statusLabel = (status) =>
  status === "Published"
    ? "منتشر شده"
    : status === "Scheduled"
      ? "زمان‌بندی"
      : "پیش‌نویس";

const formatDate = (value) => {
  if (!value) return "-";

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
};

const controlClass = `
  h-12 w-full rounded-2xl border border-white/[0.08]
  bg-black/30 px-4 text-sm text-white/70 outline-none
`;

const miniButton = `
  rounded-xl border border-white/[0.08] px-3 py-2
  text-[11px] text-white/45 transition
  hover:bg-white/[0.05] hover:text-white/75
`;

export default BlogAdminPosts;
