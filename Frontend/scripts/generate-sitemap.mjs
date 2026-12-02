import fs from "node:fs";
import path from "node:path";

const SITE_URL = "https://rakhshkhodropars.com";

const API_URL =
  process.env.SITEMAP_API_URL ||
  process.env.VITE_API_URL ||
  "https://api.rakhshkhodropars.com";

const OUTPUT_PATH = path.resolve(
  process.cwd(),
  "public",
  "sitemap.xml"
);

const STATIC_PAGES = [
  {
    path: "/",
    changefreq: "weekly",
    priority: "1.0",
  },
  {
    path: "/listing",
    changefreq: "daily",
    priority: "0.9",
  },
  {
    path: "/dealerships",
    changefreq: "monthly",
    priority: "0.7",
  },
  {
    path: "/about",
    changefreq: "monthly",
    priority: "0.5",
  },
  {
    path: "/contact",
    changefreq: "monthly",
    priority: "0.5",
  },
  {
    path: "/blog",
    changefreq: "daily",
    priority: "0.9",
  },
];

const xmlEscape = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");

const cleanUrl = (value = "") =>
  value.replace(/\/+$/, "");

const absoluteUrl = (pathname = "/") =>
  `${cleanUrl(SITE_URL)}${
    pathname.startsWith("/") ? "" : "/"
  }${pathname}`;

const toIsoDate = (value) => {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toISOString().slice(0, 10);
};

const fetchJson = async (
  url,
  {
    timeoutMs = 15000,
  } = {}
) => {
  const controller =
    new AbortController();

  const timer = setTimeout(
    () => controller.abort(),
    timeoutMs
  );

  try {
    const response = await fetch(
      url,
      {
        headers: {
          Accept: "application/json",
        },
        signal: controller.signal,
      }
    );

    if (!response.ok) {
      throw new Error(
        `${response.status} ${response.statusText}`
      );
    }

    return await response.json();
  } finally {
    clearTimeout(timer);
  }
};

const loadVehicles = async () => {
  console.log("→ Loading vehicles from API...");

  const data = await fetchJson(
    `${API_URL}/api/Vehicle`
  );

  if (!Array.isArray(data)) {
    return [];
  }

  return data
    .filter(
      (vehicle) =>
        vehicle?.id !== undefined &&
        vehicle?.id !== null
    )
    .map((vehicle) => ({
      loc: absoluteUrl(
        `/car/${encodeURIComponent(vehicle.id)}`
      ),
      changefreq: "weekly",
      priority: "0.8",
    }));
};

const loadBlogPosts = async () => {
  console.log("→ Loading published blog posts...");

  const allPosts = [];
  let page = 1;
  let totalPages = 1;

  do {
    const params =
      new URLSearchParams({
        page: String(page),
        pageSize: "50",
      });

    const data = await fetchJson(
      `${API_URL}/api/blog/posts?${params.toString()}`
    );

    const items =
      Array.isArray(data?.items)
        ? data.items
        : [];

    allPosts.push(...items);

    totalPages =
      Math.max(
        Number(
          data?.pagination?.totalPages
        ) || 1,
        1
      );

    page += 1;
  } while (page <= totalPages);

  const unique =
    new Map();

  for (const post of allPosts) {
    const slug =
      String(post?.slug || "").trim();

    if (!slug) continue;

    unique.set(slug, {
      loc: absoluteUrl(
        `/blog/${encodeURIComponent(slug)}`
      ),
      lastmod:
        toIsoDate(
          post?.updatedAt ||
          post?.publishedAt
        ),
      changefreq: "weekly",
      priority: "0.8",
    });
  }

  return [...unique.values()];
};

const loadBlogCategories =
  async () => {
    console.log("→ Loading blog categories...");

    const data = await fetchJson(
      `${API_URL}/api/blog/categories`
    );

    if (!Array.isArray(data)) {
      return [];
    }

    const unique =
      new Map();

    for (const category of data) {
      const slug =
        String(
          category?.slug || ""
        ).trim();

      if (!slug) continue;

      // Only category pages that actually
      // contain public posts belong in sitemap.
      const postCount =
        Number(
          category?.postCount ?? 0
        );

      if (postCount <= 0) {
        continue;
      }

      unique.set(slug, {
        loc: absoluteUrl(
          `/blog/category/${encodeURIComponent(slug)}`
        ),
        changefreq: "weekly",
        priority: "0.7",
      });
    }

    return [...unique.values()];
  };

const makeUrlXml = ({
  loc,
  lastmod,
  changefreq,
  priority,
}) => {
  const lines = [
    "  <url>",
    `    <loc>${xmlEscape(loc)}</loc>`,
  ];

  if (lastmod) {
    lines.push(
      `    <lastmod>${xmlEscape(lastmod)}</lastmod>`
    );
  }

  if (changefreq) {
    lines.push(
      `    <changefreq>${changefreq}</changefreq>`
    );
  }

  if (priority) {
    lines.push(
      `    <priority>${priority}</priority>`
    );
  }

  lines.push("  </url>");

  return lines.join("\n");
};

const main = async () => {
  const today =
    new Date()
      .toISOString()
      .slice(0, 10);

  const staticUrls =
    STATIC_PAGES.map((page) => ({
      loc: absoluteUrl(page.path),
      lastmod: today,
      changefreq: page.changefreq,
      priority: page.priority,
    }));

  let vehicleUrls = [];
  let blogPostUrls = [];
  let categoryUrls = [];

  try {
    vehicleUrls =
      await loadVehicles();
  } catch (error) {
    console.error(
      "❌ Could not load vehicles:",
      error?.message || error
    );

    process.exitCode = 1;
    return;
  }

  try {
    blogPostUrls =
      await loadBlogPosts();

    categoryUrls =
      await loadBlogCategories();
  } catch (error) {
    console.warn(
      "⚠️ Blog API was not available while building sitemap."
    );

    console.warn(
      "   Blog homepage will still be included, but post/category URLs were skipped."
    );

    console.warn(
      "   Reason:",
      error?.message || error
    );
  }

  const allUrls = [
    ...staticUrls,
    ...vehicleUrls,
    ...blogPostUrls,
    ...categoryUrls,
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...allUrls.map(makeUrlXml),
    "</urlset>",
    "",
  ].join("\n");

  fs.mkdirSync(
    path.dirname(OUTPUT_PATH),
    {
      recursive: true,
    }
  );

  fs.writeFileSync(
    OUTPUT_PATH,
    xml,
    "utf8"
  );

  console.log("");
  console.log(
    "====================================="
  );
  console.log(
    "✅ Sitemap generated successfully"
  );
  console.log(
    `✅ Static pages: ${staticUrls.length}`
  );
  console.log(
    `✅ Vehicles: ${vehicleUrls.length}`
  );
  console.log(
    `✅ Blog posts: ${blogPostUrls.length}`
  );
  console.log(
    `✅ Blog categories: ${categoryUrls.length}`
  );
  console.log(
    `✅ Total URLs: ${allUrls.length}`
  );
  console.log(
    `✅ API: ${API_URL}`
  );
  console.log(
    `✅ Output: ${OUTPUT_PATH}`
  );
  console.log(
    "====================================="
  );
};

main().catch((error) => {
  console.error(
    "❌ Sitemap generation failed:",
    error
  );

  process.exit(1);
});
