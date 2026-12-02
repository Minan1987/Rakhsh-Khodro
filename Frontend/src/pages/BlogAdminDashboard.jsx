import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import BlogAdminLayout from "../components/BlogAdminLayout";
import { blogAdminFetch } from "../services/blogApi";

const BlogAdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const result = await blogAdminFetch(
          "/api/blog-admin/posts?page=1&pageSize=5"
        );

        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err?.message || "دریافت اطلاعات انجام نشد."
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
  }, []);

  const stats = data?.stats || {};

  return (
    <BlogAdminLayout
      title="داشبورد وبلاگ"
      description="وضعیت انتشار محتوا و آخرین مقالات رخش خودرو"
      action={
        <Link
          to="/blog-admin/posts/new"
          className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-black"
        >
          + مقاله جدید
        </Link>
      }
    >
      {error && (
        <div className="mb-5 rounded-2xl border border-red-500/20 bg-red-500/[0.07] px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="کل مقالات" value={stats.total ?? "-"} />
        <StatCard label="منتشر شده" value={stats.published ?? "-"} />
        <StatCard label="پیش‌نویس" value={stats.drafts ?? "-"} />
        <StatCard label="زمان‌بندی شده" value={stats.scheduled ?? "-"} />
      </div>

      <section className="mt-6 overflow-hidden rounded-[26px] border border-white/[0.08] bg-white/[0.035]">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
          <h2 className="text-sm font-semibold text-white/80">
            آخرین مقالات
          </h2>

          <Link
            to="/blog-admin/posts"
            className="text-xs text-white/35 hover:text-white/70"
          >
            مشاهده همه
          </Link>
        </div>

        {loading ? (
          <div className="px-5 py-12 text-center text-sm text-white/25">
            در حال دریافت اطلاعات...
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {(data?.items || []).map((post) => (
              <Link
                key={post.id}
                to={`/blog-admin/posts/edit/${post.id}`}
                className="
                  flex flex-col gap-2 px-5 py-4 transition
                  hover:bg-white/[0.03] sm:flex-row
                  sm:items-center sm:justify-between
                "
              >
                <div>
                  <p className="text-sm text-white/75">
                    {post.title}
                  </p>
                  <p className="mt-1 text-[11px] text-white/25">
                    {post.category?.name || "بدون دسته‌بندی"}
                  </p>
                </div>

                <span className="inline-flex w-fit rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-[10px] text-white/45">
                  {post.status === "Published"
                    ? "منتشر شده"
                    : post.status === "Scheduled"
                      ? "زمان‌بندی"
                      : "پیش‌نویس"}
                </span>
              </Link>
            ))}

            {!data?.items?.length && (
              <div className="px-5 py-12 text-center text-sm text-white/25">
                هنوز مقاله‌ای ساخته نشده است.
              </div>
            )}
          </div>
        )}
      </section>
    </BlogAdminLayout>
  );
};

const StatCard = ({ label, value }) => (
  <div className="rounded-[24px] border border-white/[0.08] bg-white/[0.035] p-5 backdrop-blur-xl">
    <p className="text-xs text-white/30">{label}</p>
    <p className="mt-3 text-3xl font-bold text-white/90">
      {value}
    </p>
  </div>
);

export default BlogAdminDashboard;
