import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";

const API_URL = import.meta.env.VITE_API_URL;

const emptyPagination = {
  page: 1,
  pageSize: 25,
  totalCount: 0,
  totalPages: 1,
  hasPreviousPage: false,
  hasNextPage: false,
};

// =====================================================
// Date Helpers
// =====================================================

const formatPersianDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat(
    "fa-IR-u-ca-persian",
    {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }
  ).format(date);
};

const formatPersianDateTime = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat(
    "fa-IR-u-ca-persian",
    {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }
  ).format(date);
};

const formatExcelDate = (value) => {
  if (!value) return "";

  const formatted =
    formatPersianDate(value);

  return formatted === "-"
    ? ""
    : formatted;
};

const formatExcelDateTime = (value) => {
  if (!value) return "";

  const formatted =
    formatPersianDateTime(value);

  return formatted === "-"
    ? ""
    : formatted;
};


const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const customerToExcelRow = (
  customer,
  index
) => ({
  "ردیف": index + 1,

  "وضعیت تکمیل اطلاعات":
    customer.profileCompleted
      ? "تکمیل شده"
      : "تکمیل نشده",

  "نام کاربری":
    customer.username || "",

  "نام":
    customer.firstName || "",

  "نام خانوادگی":
    customer.lastName || "",

  "کد ملی":
    customer.nationalCode || "",

  "شماره موبایل":
    customer.mobile || "",

  "تلفن ثابت":
    customer.phone || "",

  "تاریخ تولد":
    formatExcelDate(
      customer.birthDate
    ),

  "استان":
    customer.province || "",

  "شهر":
    customer.city || "",

  "کد پستی":
    customer.postalCode || "",

  "آدرس":
    customer.address || "",

  "وضعیت حساب":
    customer.isActive
      ? "فعال"
      : "غیرفعال",

  "نقش":
    customer.role || "",

  "تاریخ ساخت حساب":
    formatExcelDateTime(
      customer.userCreatedAt
    ),

  "تاریخ ثبت پروفایل":
    customer.profileCompleted
      ? formatExcelDateTime(
          customer.profileCreatedAt
        )
      : "",

  "آخرین بروزرسانی پروفایل":
    customer.profileCompleted
      ? formatExcelDateTime(
          customer.profileUpdatedAt
        )
      : "",
});

// =====================================================
// Admin Customers
// =====================================================

const AdminCustomers = () => {
  const navigate = useNavigate();

  const [customers, setCustomers] =
    useState([]);

  const [stats, setStats] =
    useState({
      totalUsers: 0,
      activeUsers: 0,
      inactiveUsers: 0,
      completedProfiles: 0,
      incompleteProfiles: 0,
      completionPercentage: 0,
    });

  const [search, setSearch] =
    useState("");

  const [appliedSearch, setAppliedSearch] =
    useState("");

  const [profileFilter, setProfileFilter] =
    useState("all");

  const [page, setPage] =
    useState(1);

  const [pageSize, setPageSize] =
    useState(25);

  const [pagination, setPagination] =
    useState(emptyPagination);

  const [filterCounts, setFilterCounts] =
    useState({
      completedCount: 0,
      incompleteCount: 0,
    });

  const [selectedCustomers, setSelectedCustomers] =
    useState({});

  const [exportMode, setExportMode] =
    useState("selected");

  const [printing, setPrinting] =
    useState(false);

  const [selectedCustomer, setSelectedCustomer] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [loadingDetails, setLoadingDetails] =
    useState(false);

  const [detailsUserId, setDetailsUserId] =
    useState(null);

  const [searching, setSearching] =
    useState(false);

  const [exporting, setExporting] =
    useState(false);

  const [error, setError] =
    useState("");

  // =====================================================
  // Logout
  // =====================================================

  const logout = () => {
    localStorage.removeItem(
      "adminToken"
    );

    localStorage.removeItem(
      "adminUsername"
    );

    localStorage.removeItem(
      "adminRole"
    );

    navigate("/admin/login");
  };

  // =====================================================
  // Token
  // =====================================================

  const getToken = () => {
    const token =
      localStorage.getItem(
        "adminToken"
      );

    if (!token) {
      logout();
      return null;
    }

    return token;
  };

  // =====================================================
  // API Helper
  // =====================================================

  const adminFetch = async (
    path,
    options = {}
  ) => {
    const token = getToken();

    if (!token) {
      throw new Error(
        "توکن ورود موجود نیست."
      );
    }

    const response = await fetch(
      `${API_URL}${path}`,
      {
        ...options,

        headers: {
          ...(options.body
            ? {
                "Content-Type":
                  "application/json",
              }
            : {}),

          Authorization:
            `Bearer ${token}`,

          ...(options.headers || {}),
        },
      }
    );

    if (response.status === 401) {
      logout();

      throw new Error(
        "نشست شما منقضی شده است."
      );
    }

    if (response.status === 403) {
      throw new Error(
        "شما دسترسی Admin ندارید."
      );
    }

    return response;
  };

  // =====================================================
  // Fetch Stats
  // =====================================================

  const fetchStats = async () => {
    const response =
      await adminFetch(
        "/api/admin/customers/stats"
      );

    const data = await response
      .json()
      .catch(() => null);

    if (!response.ok) {
      throw new Error(
        data?.message ||
          "دریافت آمار مشتریان ناموفق بود."
      );
    }

    setStats({
      totalUsers:
        Number(
          data?.totalUsers ?? 0
        ),

      activeUsers:
        Number(
          data?.activeUsers ?? 0
        ),

      inactiveUsers:
        Number(
          data?.inactiveUsers ?? 0
        ),

      completedProfiles:
        Number(
          data?.completedProfiles ?? 0
        ),

      incompleteProfiles:
        Number(
          data?.incompleteProfiles ?? 0
        ),

      completionPercentage:
        Number(
          data?.completionPercentage ?? 0
        ),
    });
  };

  // =====================================================
  // Fetch Customers
  // Server-side Search + Filter + Pagination
  // =====================================================

  const fetchCustomers = async (
    {
      searchValue = appliedSearch,
      profileValue = profileFilter,
      pageValue = page,
      pageSizeValue = pageSize,
    } = {}
  ) => {
    const params =
      new URLSearchParams();

    if (
      searchValue &&
      searchValue.trim()
    ) {
      params.set(
        "search",
        searchValue.trim()
      );
    }

    params.set(
      "profile",
      profileValue
    );

    params.set(
      "page",
      String(pageValue)
    );

    params.set(
      "pageSize",
      String(pageSizeValue)
    );

    const response =
      await adminFetch(
        `/api/admin/customers/query?${params.toString()}`
      );

    const data =
      await response
        .json()
        .catch(() => null);

    if (!response.ok) {
      throw new Error(
        data?.message ||
          "دریافت اطلاعات مشتریان ناموفق بود."
      );
    }

    setCustomers(
      Array.isArray(data?.items)
        ? data.items
        : []
    );

    setPagination({
      page:
        Number(
          data?.pagination?.page ??
            pageValue
        ),

      pageSize:
        Number(
          data?.pagination?.pageSize ??
            pageSizeValue
        ),

      totalCount:
        Number(
          data?.pagination?.totalCount ??
            0
        ),

      totalPages:
        Number(
          data?.pagination?.totalPages ??
            1
        ),

      hasPreviousPage:
        Boolean(
          data?.pagination
            ?.hasPreviousPage
        ),

      hasNextPage:
        Boolean(
          data?.pagination
            ?.hasNextPage
        ),
    });

    setFilterCounts({
      completedCount:
        Number(
          data?.counts?.completedCount ??
            0
        ),

      incompleteCount:
        Number(
          data?.counts?.incompleteCount ??
            0
        ),
    });

    const returnedPage =
      Number(
        data?.pagination?.page ??
          pageValue
      );

    if (
      returnedPage !==
      page
    ) {
      setPage(
        returnedPage
      );
    }
  };

  // =====================================================
  // Initial Stats
  // =====================================================

  useEffect(() => {
    const loadStats = async () => {
      try {
        await fetchStats();
      } catch (err) {
        console.error(
          "Customer Stats Error:",
          err
        );

        setError(
          err.message ||
            "خطا در دریافت آمار مشتریان."
        );
      }
    };

    loadStats();
  }, []);

  // =====================================================
  // Load paginated customer list
  // =====================================================

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        setLoading(true);
        setError("");

        await fetchCustomers();
      } catch (err) {
        console.error(
          "Admin Customers Load Error:",
          err
        );

        setError(
          err.message ||
            "خطا در دریافت اطلاعات مشتریان."
        );
      } finally {
        setLoading(false);
      }
    };

    loadCustomers();
  }, [
    page,
    pageSize,
    profileFilter,
    appliedSearch,
  ]);

  // =====================================================
  // Search
  // =====================================================

  const handleSearch = (
    event
  ) => {
    event.preventDefault();

    setPage(1);

    setAppliedSearch(
      search.trim()
    );
  };

  // =====================================================
  // Clear Search
  // =====================================================

  const clearSearch = () => {
    setSearch("");
    setAppliedSearch("");
    setPage(1);
  };

  // =====================================================
  // Customer Details
  // =====================================================

  const openCustomerDetails =
    async (userId) => {
      try {
        setLoadingDetails(true);
        setDetailsUserId(userId);
        setError("");

        const response =
          await adminFetch(
            `/api/admin/customers/${userId}`
          );

        const data =
          await response
            .json()
            .catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.message ||
              "دریافت جزئیات مشتری ناموفق بود."
          );
        }

        setSelectedCustomer(
          data
        );
      } catch (err) {
        console.error(
          "Customer Details Error:",
          err
        );

        setError(
          err.message ||
            "خطا در دریافت جزئیات مشتری."
        );
      } finally {
        setLoadingDetails(false);
        setDetailsUserId(null);
      }
    };

  // =====================================================
  // Refresh
  // =====================================================

  const refreshAll = async () => {
    try {
      setSearching(true);
      setError("");

      await Promise.all([
        fetchStats(),
        fetchCustomers(),
      ]);
    } catch (err) {
      console.error(
        "Refresh Customers Error:",
        err
      );

      setError(
        err.message ||
          "خطا در بروزرسانی اطلاعات."
      );
    } finally {
      setSearching(false);
    }
  };

  // =====================================================
  // Current page
  // =====================================================

  const visibleCustomers =
    customers;

  // =====================================================
  // Multi Selection
  // Selection persists between pages
  // =====================================================

  const selectedCount =
    Object.keys(
      selectedCustomers
    ).length;

  const selectedList =
    Object.values(
      selectedCustomers
    );

  const allCurrentPageSelected =
    visibleCustomers.length > 0 &&
    visibleCustomers.every(
      (customer) =>
        Boolean(
          selectedCustomers[
            customer.userId
          ]
        )
    );

  const toggleCustomerSelection = (
    customer
  ) => {
    setSelectedCustomers(
      (prev) => {
        const next = {
          ...prev,
        };

        if (
          next[
            customer.userId
          ]
        ) {
          delete next[
            customer.userId
          ];
        } else {
          next[
            customer.userId
          ] = customer;
        }

        return next;
      }
    );
  };

  const toggleCurrentPageSelection =
    () => {
      setSelectedCustomers(
        (prev) => {
          const next = {
            ...prev,
          };

          if (
            allCurrentPageSelected
          ) {
            visibleCustomers.forEach(
              (customer) => {
                delete next[
                  customer.userId
                ];
              }
            );
          } else {
            visibleCustomers.forEach(
              (customer) => {
                next[
                  customer.userId
                ] = customer;
              }
            );
          }

          return next;
        }
      );
    };

  const clearSelection = () => {
    setSelectedCustomers(
      {}
    );
  };

  const changeProfileFilter = (
    value
  ) => {
    setProfileFilter(
      value
    );

    setPage(1);
  };

  const changePageSize = (
    event
  ) => {
    setPageSize(
      Number(
        event.target.value
      )
    );

    setPage(1);
  };

  // =====================================================
  // Completion Percentage
  // =====================================================

  const completionPercent =
    useMemo(() => {
      if (
        Number.isFinite(
          stats.completionPercentage
        ) &&
        stats.completionPercentage >= 0
      ) {
        return Math.min(
          stats.completionPercentage,
          100
        );
      }

      if (
        stats.totalUsers === 0
      ) {
        return 0;
      }

      return Math.round(
        (
          stats.completedProfiles /
          stats.totalUsers
        ) * 100
      );
    }, [stats]);

  // =====================================================
  // Export Data Resolver
  // selected | filtered | all
  // =====================================================

  const fetchExportCustomers = async (
    mode
  ) => {
    if (
      mode === "selected"
    ) {
      return selectedList;
    }

    const query =
      mode === "filtered" &&
      appliedSearch
        ? `?search=${encodeURIComponent(
            appliedSearch
          )}`
        : "";

    const response =
      await adminFetch(
        `/api/admin/customers${query}`
      );

    const data =
      await response
        .json()
        .catch(() => null);

    if (!response.ok) {
      throw new Error(
        data?.message ||
          "دریافت اطلاعات خروجی ناموفق بود."
      );
    }

    let rows =
      Array.isArray(
        data?.customers
      )
        ? data.customers
        : [];

    if (
      mode === "filtered"
    ) {
      if (
        profileFilter ===
        "completed"
      ) {
        rows =
          rows.filter(
            (customer) =>
              customer.profileCompleted
          );
      }

      if (
        profileFilter ===
        "incomplete"
      ) {
        rows =
          rows.filter(
            (customer) =>
              !customer.profileCompleted
          );
      }
    }

    return rows;
  };

  // =====================================================
  // Excel Export
  // =====================================================

  const exportToExcel = async () => {
    try {
      setExporting(true);
      setError("");

      if (
        exportMode ===
          "selected" &&
        selectedCount === 0
      ) {
        setError(
          "حداقل یک مشتری را انتخاب کنید."
        );

        return;
      }

      const exportCustomers =
        await fetchExportCustomers(
          exportMode
        );

      if (
        exportCustomers.length ===
        0
      ) {
        setError(
          "اطلاعاتی برای خروجی Excel وجود ندارد."
        );

        return;
      }

      const rows =
        exportCustomers.map(
          customerToExcelRow
        );

      const worksheet =
        XLSX.utils.json_to_sheet(
          rows
        );

      worksheet["!cols"] = [
        { wch: 8 },
        { wch: 22 },
        { wch: 18 },
        { wch: 16 },
        { wch: 20 },
        { wch: 16 },
        { wch: 18 },
        { wch: 18 },
        { wch: 16 },
        { wch: 16 },
        { wch: 16 },
        { wch: 16 },
        { wch: 45 },
        { wch: 14 },
        { wch: 12 },
        { wch: 22 },
        { wch: 22 },
        { wch: 24 },
      ];

      const workbook =
        XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "مشتریان"
      );

      const now = new Date();

      const fileDate = [
        now.getFullYear(),
        String(
          now.getMonth() + 1
        ).padStart(2, "0"),
        String(
          now.getDate()
        ).padStart(2, "0"),
      ].join("-");

      const modeSuffix =
        exportMode ===
        "selected"
          ? `Selected-${selectedCount}`
          : exportMode ===
              "filtered"
            ? "Filtered"
            : "All";

      const fileName =
        `RakhshKhodro-Customers-${modeSuffix}-${fileDate}.xlsx`;

      XLSX.writeFileXLSX(
        workbook,
        fileName,
        {
          compression: true,
        }
      );
    } catch (err) {
      console.error(
        "Excel Export Error:",
        err
      );

      setError(
        err.message ||
          "ساخت فایل Excel ناموفق بود."
      );
    } finally {
      setExporting(false);
    }
  };

  // =====================================================
  // Print
  // =====================================================

  const printCustomers = async () => {
    try {
      setPrinting(true);
      setError("");

      if (
        exportMode ===
          "selected" &&
        selectedCount === 0
      ) {
        setError(
          "برای چاپ، حداقل یک مشتری را انتخاب کنید."
        );

        return;
      }

      const printList =
        await fetchExportCustomers(
          exportMode
        );

      if (
        printList.length ===
        0
      ) {
        setError(
          "اطلاعاتی برای چاپ وجود ندارد."
        );

        return;
      }

      const rowsHtml =
        printList
          .map(
            (
              customer,
              index
            ) => `
              <tr>
                <td>${index + 1}</td>
                <td>${escapeHtml(
                  customer.username
                )}</td>
                <td>${escapeHtml(
                  customer.firstName
                )}</td>
                <td>${escapeHtml(
                  customer.lastName
                )}</td>
                <td dir="ltr">${escapeHtml(
                  customer.nationalCode
                )}</td>
                <td dir="ltr">${escapeHtml(
                  customer.mobile
                )}</td>
                <td>${escapeHtml(
                  customer.city
                )}</td>
                <td>${escapeHtml(
                  customer.profileCompleted
                    ? "تکمیل شده"
                    : "تکمیل نشده"
                )}</td>
                <td>${escapeHtml(
                  customer.isActive
                    ? "فعال"
                    : "غیرفعال"
                )}</td>
              </tr>
            `
          )
          .join("");

      const printWindow =
        window.open(
          "",
          "_blank",
          "width=1200,height=800"
        );

      if (!printWindow) {
        throw new Error(
          "مرورگر پنجره چاپ را مسدود کرده است."
        );
      }

      printWindow.document.write(`
        <!doctype html>
        <html lang="fa" dir="rtl">
          <head>
            <meta charset="utf-8" />
            <title>گزارش مشتریان رخش خودرو</title>
            <style>
              * {
                box-sizing: border-box;
              }

              body {
                font-family: Tahoma, Arial, sans-serif;
                direction: rtl;
                margin: 24px;
                color: #111;
              }

              h1 {
                margin: 0 0 8px;
                font-size: 22px;
              }

              .meta {
                margin-bottom: 20px;
                color: #555;
                font-size: 12px;
              }

              table {
                width: 100%;
                border-collapse: collapse;
                font-size: 11px;
              }

              th,
              td {
                border: 1px solid #bbb;
                padding: 7px;
                text-align: right;
                vertical-align: top;
              }

              th {
                background: #f1f1f1;
              }

              tr {
                break-inside: avoid;
              }

              @page {
                size: A4 landscape;
                margin: 10mm;
              }

              @media print {
                body {
                  margin: 0;
                }
              }
            </style>
          </head>

          <body>
            <h1>گزارش مشتریان رخش خودرو پارس</h1>

            <div class="meta">
              تعداد رکورد: ${printList.length}
              &nbsp; | &nbsp;
              تاریخ چاپ: ${escapeHtml(
                formatPersianDateTime(
                  new Date()
                )
              )}
            </div>

            <table>
              <thead>
                <tr>
                  <th>ردیف</th>
                  <th>نام کاربری</th>
                  <th>نام</th>
                  <th>نام خانوادگی</th>
                  <th>کد ملی</th>
                  <th>موبایل</th>
                  <th>شهر</th>
                  <th>وضعیت اطلاعات</th>
                  <th>وضعیت حساب</th>
                </tr>
              </thead>

              <tbody>
                ${rowsHtml}
              </tbody>
            </table>
          </body>
        </html>
      `);

      printWindow.document.close();

      printWindow.focus();

      setTimeout(() => {
        printWindow.print();
      }, 250);
    } catch (err) {
      console.error(
        "Print Customers Error:",
        err
      );

      setError(
        err.message ||
          "چاپ اطلاعات مشتریان ناموفق بود."
      );
    } finally {
      setPrinting(false);
    }
  };

  // =====================================================
  // Loading
  // =====================================================

  if (
    loading &&
    customers.length === 0
  ) {
    return (
      <main
        dir="rtl"
        className="
          flex
          min-h-screen
          items-center
          justify-center
          bg-[#050505]
          text-white
        "
      >
        <div className="text-center">

          <div
            className="
              mx-auto
              mb-5
              h-10
              w-10
              animate-spin
              rounded-full
              border-2
              border-white/10
              border-t-white
            "
          />

          <p className="text-sm text-white/40">
            در حال دریافت اطلاعات مشتریان...
          </p>

        </div>
      </main>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <main
      dir="rtl"
      className="
        min-h-screen
        bg-[#050505]
        px-4
        pb-10
        pt-24
        text-white
        md:px-8
        md:pt-28
      "
    >
      <div className="mx-auto max-w-7xl">

        {/* =================================================
            HEADER
        ================================================= */}

        <div
          className="
            mb-8
            flex
            flex-col
            gap-5
            lg:flex-row
            lg:items-center
            lg:justify-between
          "
        >
          <div>
            <p className="mb-2 text-[11px] tracking-[0.35em] text-white/30">
              RAKHSH KHODRO ADMIN
            </p>

            <h1 className="text-2xl font-bold md:text-3xl">
              اطلاعات مشتریان
            </h1>

            <p className="mt-2 text-sm text-white/35">
              مشاهده کاربران، وضعیت تکمیل پروفایل و گزارش‌گیری
            </p>
          </div>

          <div
            className="
              flex
              flex-wrap
              gap-3
            "
          >
            <button
              type="button"
              onClick={
                refreshAll
              }
              disabled={
                searching
              }
              className="
                rounded-xl
                border
                border-white/10
                bg-white/[0.04]
                px-5
                py-3
                text-sm
                text-white/60
                transition
                hover:bg-white/10
                hover:text-white
                disabled:opacity-40
              "
            >
              {searching
                ? "در حال بروزرسانی..."
                : "بروزرسانی"}
            </button>

            <button
              type="button"
              onClick={() =>
                navigate("/admin")
              }
              className="
                rounded-xl
                border
                border-white/10
                bg-white/[0.04]
                px-5
                py-3
                text-sm
                text-white/60
                transition
                hover:bg-white/10
                hover:text-white
              "
            >
              بازگشت به پنل
            </button>
          </div>
        </div>

        {/* =================================================
            ERROR
        ================================================= */}

        {error && (
          <div
            className="
              mb-6
              rounded-2xl
              border
              border-red-500/20
              bg-red-500/10
              px-5
              py-4
              text-sm
              text-red-300
            "
          >
            {error}
          </div>
        )}

        {/* =================================================
            STATS
        ================================================= */}

        <section
          className="
            mb-6
            grid
            gap-4
            sm:grid-cols-2
            xl:grid-cols-5
          "
        >
          <StatCard
            title="کل کاربران"
            value={
              stats.totalUsers
            }
            description="تمام حساب‌های User"
          />

          <StatCard
            title="کاربران فعال"
            value={
              stats.activeUsers
            }
            description="حساب‌های فعال"
          />

          <StatCard
            title="کاربران غیرفعال"
            value={
              stats.inactiveUsers
            }
            description="حساب‌های غیرفعال"
          />

          <StatCard
            title="پروفایل تکمیل‌شده"
            value={
              stats.completedProfiles
            }
            description={`${completionPercent}% تکمیل شده`}
          />

          <StatCard
            title="پروفایل تکمیل‌نشده"
            value={
              stats.incompleteProfiles
            }
            description="بدون اطلاعات مشتری"
          />
        </section>

        {/* =================================================
            COMPLETION
        ================================================= */}

        <section
          className="
            mb-6
            rounded-3xl
            border
            border-white/10
            bg-white/[0.03]
            p-5
            md:p-6
          "
        >
          <div
            className="
              flex
              items-center
              justify-between
              gap-4
            "
          >
            <div>
              <h2 className="font-bold">
                تکمیل اطلاعات مشتریان
              </h2>

              <p className="mt-1 text-xs text-white/30">
                نسبت کاربران دارای پروفایل ثبت‌شده
              </p>
            </div>

            <span className="text-xl font-bold">
              {completionPercent}%
            </span>
          </div>

          <div
            className="
              mt-5
              h-2
              overflow-hidden
              rounded-full
              bg-white/10
            "
          >
            <div
              className="
                h-full
                rounded-full
                bg-white
                transition-all
                duration-500
              "
              style={{
                width:
                  `${Math.min(
                    completionPercent,
                    100
                  )}%`,
              }}
            />
          </div>
        </section>

        {/* =================================================
            SEARCH + FILTER
        ================================================= */}

        <section
          className="
            mb-6
            rounded-3xl
            border
            border-white/10
            bg-white/[0.03]
            p-5
            md:p-6
          "
        >
          <form
            onSubmit={
              handleSearch
            }
            className="
              flex
              flex-col
              gap-3
              md:flex-row
            "
          >
            <input
              type="text"
              value={search}
              onChange={(
                event
              ) =>
                setSearch(
                  event.target.value
                )
              }
              placeholder="جستجو با نام کاربری، نام، کد ملی، موبایل، شهر..."
              className="
                min-w-0
                flex-1
                rounded-xl
                border
                border-white/10
                bg-white/[0.04]
                px-4
                py-3
                text-sm
                text-white
                outline-none
                transition
                placeholder:text-white/20
                focus:border-white/30
                focus:bg-white/[0.06]
              "
            />

            <button
              type="submit"
              disabled={
                searching
              }
              className="
                rounded-xl
                bg-white
                px-6
                py-3
                text-sm
                font-semibold
                text-black
                transition
                hover:bg-white/90
                disabled:opacity-40
              "
            >
              {searching
                ? "..."
                : "جستجو"}
            </button>

            {(appliedSearch ||
              search) && (
              <button
                type="button"
                onClick={
                  clearSearch
                }
                disabled={
                  searching
                }
                className="
                  rounded-xl
                  border
                  border-white/10
                  bg-white/[0.04]
                  px-6
                  py-3
                  text-sm
                  text-white/60
                  transition
                  hover:bg-white/10
                  hover:text-white
                "
              >
                پاک کردن
              </button>
            )}
          </form>

          <div
            className="
              mt-5
              flex
              flex-wrap
              gap-2
            "
          >
            <FilterButton
              active={
                profileFilter ===
                "all"
              }
              onClick={() =>
                changeProfileFilter(
                  "all"
                )
              }
            >
              همه ({
                filterCounts.completedCount +
                filterCounts.incompleteCount
              })
            </FilterButton>

            <FilterButton
              active={
                profileFilter ===
                "completed"
              }
              onClick={() =>
                changeProfileFilter(
                  "completed"
                )
              }
            >
              تکمیل شده (
              {filterCounts.completedCount}
              )
            </FilterButton>

            <FilterButton
              active={
                profileFilter ===
                "incomplete"
              }
              onClick={() =>
                changeProfileFilter(
                  "incomplete"
                )
              }
            >
              تکمیل نشده (
              {filterCounts.incompleteCount}
              )
            </FilterButton>
          </div>

          {appliedSearch && (
            <p
              className="
                mt-4
                text-xs
                text-white/35
              "
            >
              نتایج جستجو برای:{" "}
              <span className="text-white/70">
                {appliedSearch}
              </span>
            </p>
          )}
        </section>

        {/* =================================================
            SELECTION + EXPORT
        ================================================= */}

        <section
          className="
            mb-6
            rounded-3xl
            border
            border-white/10
            bg-white/[0.03]
            p-5
            md:p-6
          "
        >
          <div
            className="
              flex
              flex-col
              gap-5
              xl:flex-row
              xl:items-end
              xl:justify-between
            "
          >
            <div>
              <h2 className="font-bold">
                انتخاب و خروجی
              </h2>

              <p className="mt-1 text-xs text-white/30">
                انتخاب‌ها بین صفحات حفظ می‌شوند؛ می‌توانید مثلاً ۱۰ مشتری از چند صفحه مختلف انتخاب کنید.
              </p>

              <div
                className="
                  mt-4
                  flex
                  flex-wrap
                  items-center
                  gap-3
                "
              >
                <span
                  className="
                    rounded-full
                    border
                    border-white/10
                    bg-white/[0.04]
                    px-4
                    py-2
                    text-xs
                    text-white/60
                  "
                >
                  {selectedCount} مشتری انتخاب شده
                </span>

                {selectedCount > 0 && (
                  <button
                    type="button"
                    onClick={
                      clearSelection
                    }
                    className="
                      rounded-xl
                      border
                      border-red-500/20
                      bg-red-500/10
                      px-4
                      py-2
                      text-xs
                      text-red-300
                      transition
                      hover:bg-red-500/20
                    "
                  >
                    پاک کردن انتخاب‌ها
                  </button>
                )}
              </div>
            </div>

            <div
              className="
                grid
                gap-3
                sm:grid-cols-[minmax(220px,1fr)_auto_auto]
              "
            >
              <div>
                <label className="mb-2 block text-xs text-white/35">
                  نوع خروجی
                </label>

                <select
                  value={
                    exportMode
                  }
                  onChange={(
                    event
                  ) =>
                    setExportMode(
                      event.target.value
                    )
                  }
                  className="
                    w-full
                    rounded-xl
                    border
                    border-white/10
                    bg-[#111]
                    px-4
                    py-3
                    text-sm
                    text-white/70
                    outline-none
                  "
                >
                  <option value="selected">
                    انتخاب‌شده‌ها ({selectedCount})
                  </option>

                  <option value="filtered">
                    نتایج جستجو/فیلتر ({pagination.totalCount})
                  </option>

                  <option value="all">
                    همه مشتریان ({stats.totalUsers})
                  </option>
                </select>
              </div>

              <button
                type="button"
                onClick={
                  exportToExcel
                }
                disabled={
                  exporting ||
                  (
                    exportMode ===
                      "selected" &&
                    selectedCount ===
                      0
                  )
                }
                className="
                  self-end
                  rounded-xl
                  bg-white
                  px-5
                  py-3
                  text-sm
                  font-semibold
                  text-black
                  transition
                  hover:bg-white/90
                  disabled:cursor-not-allowed
                  disabled:opacity-40
                "
              >
                {exporting
                  ? "در حال ساخت..."
                  : "خروجی Excel"}
              </button>

              <button
                type="button"
                onClick={
                  printCustomers
                }
                disabled={
                  printing ||
                  (
                    exportMode ===
                      "selected" &&
                    selectedCount ===
                      0
                  )
                }
                className="
                  self-end
                  rounded-xl
                  border
                  border-white/10
                  bg-white/[0.04]
                  px-5
                  py-3
                  text-sm
                  font-semibold
                  text-white/70
                  transition
                  hover:bg-white/10
                  hover:text-white
                  disabled:cursor-not-allowed
                  disabled:opacity-40
                "
              >
                {printing
                  ? "در حال آماده‌سازی..."
                  : "چاپ"}
              </button>
            </div>
          </div>
        </section>

        {/* =================================================
            CUSTOMER LIST
        ================================================= */}

        <section
          className="
            overflow-hidden
            rounded-3xl
            border
            border-white/10
            bg-white/[0.03]
          "
        >
          <div
            className="
              flex
              flex-col
              gap-4
              border-b
              border-white/10
              p-5
              lg:flex-row
              lg:items-center
              lg:justify-between
              md:p-6
            "
          >
            <div>
              <h2 className="font-bold">
                لیست کاربران
              </h2>

              <p className="mt-1 text-xs text-white/30">
                {pagination.totalCount} نتیجه
                {" • "}
                صفحه {pagination.page} از{" "}
                {pagination.totalPages}
              </p>
            </div>

            <div
              className="
                flex
                flex-wrap
                items-center
                gap-3
              "
            >
              <label
                className="
                  flex
                  cursor-pointer
                  items-center
                  gap-2
                  rounded-xl
                  border
                  border-white/10
                  bg-white/[0.04]
                  px-4
                  py-2.5
                  text-xs
                  text-white/60
                "
              >
                <input
                  type="checkbox"
                  checked={
                    allCurrentPageSelected
                  }
                  onChange={
                    toggleCurrentPageSelection
                  }
                  disabled={
                    visibleCustomers.length ===
                    0
                  }
                  className="
                    h-4
                    w-4
                    accent-white
                  "
                />

                انتخاب همه این صفحه
              </label>

              <div className="flex items-center gap-2">
                <span className="text-xs text-white/30">
                  نمایش
                </span>

                <select
                  value={
                    pageSize
                  }
                  onChange={
                    changePageSize
                  }
                  className="
                    rounded-xl
                    border
                    border-white/10
                    bg-[#111]
                    px-3
                    py-2.5
                    text-xs
                    text-white/70
                    outline-none
                  "
                >
                  <option value={25}>
                    25
                  </option>

                  <option value={50}>
                    50
                  </option>

                  <option value={100}>
                    100
                  </option>
                </select>
              </div>
            </div>
          </div>

          {visibleCustomers.length === 0 ? (
            <div
              className="
                px-5
                py-20
                text-center
              "
            >
              <div className="text-4xl">
                👥
              </div>

              <p className="mt-4 text-sm text-white/30">
                نتیجه‌ای مطابق فیلتر فعلی پیدا نشد.
              </p>
            </div>
          ) : (
            <div
              className="
                divide-y
                divide-white/10
              "
            >
              {visibleCustomers.map(
                (customer) => (
                  <CustomerRow
                    key={
                      customer.userId
                    }
                    customer={
                      customer
                    }
                    selected={
                      Boolean(
                        selectedCustomers[
                          customer.userId
                        ]
                      )
                    }
                    onToggleSelection={() =>
                      toggleCustomerSelection(
                        customer
                      )
                    }
                    loading={
                      loadingDetails &&
                      detailsUserId ===
                        customer.userId
                    }
                    onDetails={() =>
                      openCustomerDetails(
                        customer.userId
                      )
                    }
                  />
                )
              )}
            </div>
          )}

          <div
            className="
              flex
              flex-col
              gap-4
              border-t
              border-white/10
              p-5
              sm:flex-row
              sm:items-center
              sm:justify-between
              md:px-6
            "
          >
            <p className="text-xs text-white/30">
              نمایش{" "}
              {pagination.totalCount ===
              0
                ? 0
                : (
                    (pagination.page -
                      1) *
                      pagination.pageSize +
                    1
                  )}
              {" تا "}
              {Math.min(
                pagination.page *
                  pagination.pageSize,
                pagination.totalCount
              )}
              {" از "}
              {pagination.totalCount}
              {" مشتری"}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={
                  !pagination.hasPreviousPage ||
                  loading
                }
                onClick={() =>
                  setPage(
                    (prev) =>
                      Math.max(
                        1,
                        prev - 1
                      )
                  )
                }
                className="
                  rounded-xl
                  border
                  border-white/10
                  bg-white/[0.04]
                  px-4
                  py-2.5
                  text-xs
                  text-white/60
                  transition
                  hover:bg-white/10
                  hover:text-white
                  disabled:cursor-not-allowed
                  disabled:opacity-30
                "
              >
                قبلی
              </button>

              <div
                className="
                  rounded-xl
                  border
                  border-white/10
                  bg-white/[0.04]
                  px-4
                  py-2.5
                  text-xs
                  text-white/60
                "
              >
                {pagination.page} /{" "}
                {pagination.totalPages}
              </div>

              <button
                type="button"
                disabled={
                  !pagination.hasNextPage ||
                  loading
                }
                onClick={() =>
                  setPage(
                    (prev) =>
                      prev + 1
                  )
                }
                className="
                  rounded-xl
                  border
                  border-white/10
                  bg-white/[0.04]
                  px-4
                  py-2.5
                  text-xs
                  text-white/60
                  transition
                  hover:bg-white/10
                  hover:text-white
                  disabled:cursor-not-allowed
                  disabled:opacity-30
                "
              >
                بعدی
              </button>
            </div>
          </div>
        </section>

      </div>

      {/* =================================================
          CUSTOMER DETAILS MODAL
      ================================================= */}

      {selectedCustomer && (
        <div
          className="
            fixed
            inset-0
            z-[80]
            flex
            items-center
            justify-center
            bg-black/80
            px-4
            backdrop-blur-sm
          "
          onMouseDown={(
            event
          ) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setSelectedCustomer(
                null
              );
            }
          }}
        >
          <div
            className="
              max-h-[88vh]
              w-full
              max-w-4xl
              overflow-y-auto
              rounded-3xl
              border
              border-white/10
              bg-[#111]
              p-5
              shadow-2xl
              md:p-7
            "
          >

            {/* Modal Header */}

            <div
              className="
                flex
                items-start
                justify-between
                gap-5
              "
            >
              <div>
                <div
                  className="
                    flex
                    flex-wrap
                    items-center
                    gap-2
                  "
                >
                  <span
                    className={`
                      rounded-full
                      px-3
                      py-1
                      text-[10px]

                      ${
                        selectedCustomer.isActive
                          ? "bg-green-500/10 text-green-300"
                          : "bg-red-500/10 text-red-300"
                      }
                    `}
                  >
                    {selectedCustomer.isActive
                      ? "حساب فعال"
                      : "حساب غیرفعال"}
                  </span>

                  <span
                    className={`
                      rounded-full
                      px-3
                      py-1
                      text-[10px]

                      ${
                        selectedCustomer.profileCompleted
                          ? "bg-green-500/10 text-green-300"
                          : "bg-orange-500/10 text-orange-300"
                      }
                    `}
                  >
                    {selectedCustomer.profileCompleted
                      ? "اطلاعات تکمیل شده"
                      : "اطلاعات تکمیل نشده"}
                  </span>
                </div>

                <h2
                  className="
                    mt-4
                    text-xl
                    font-bold
                    md:text-2xl
                  "
                >
                  {selectedCustomer.profileCompleted
                    ? `${selectedCustomer.firstName} ${selectedCustomer.lastName}`
                    : selectedCustomer.username}
                </h2>

                <p className="mt-2 text-sm text-white/35">
                  نام کاربری:{" "}
                  <span className="text-white/65">
                    {selectedCustomer.username}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedCustomer(
                    null
                  )
                }
                className="
                  flex
                  h-10
                  w-10
                  flex-shrink-0
                  items-center
                  justify-center
                  rounded-full
                  border
                  border-white/10
                  bg-white/[0.04]
                  text-xl
                  text-white/60
                  transition
                  hover:bg-white/10
                  hover:text-white
                "
              >
                ×
              </button>
            </div>

            {!selectedCustomer.profileCompleted ? (
              <div
                className="
                  mt-6
                  rounded-2xl
                  border
                  border-orange-500/20
                  bg-orange-500/10
                  p-5
                "
              >
                <h3 className="font-bold text-orange-300">
                  پروفایل مشتری هنوز تکمیل نشده است
                </h3>

                <p className="mt-2 text-sm leading-7 text-orange-200/60">
                  این کاربر حساب کاربری دارد، اما هنوز اطلاعات هویتی،
                  تماس و آدرس خود را در پنل کاربری ثبت نکرده است.
                </p>
              </div>
            ) : (
              <>
                {/* Identity */}

                <DetailsSection
                  title="اطلاعات هویتی"
                >
                  <DetailItem
                    label="نام"
                    value={
                      selectedCustomer.firstName
                    }
                  />

                  <DetailItem
                    label="نام خانوادگی"
                    value={
                      selectedCustomer.lastName
                    }
                  />

                  <DetailItem
                    label="کد ملی"
                    value={
                      selectedCustomer.nationalCode
                    }
                    ltr
                  />

                  <DetailItem
                    label="تاریخ تولد"
                    value={
                      formatPersianDate(
                        selectedCustomer.birthDate
                      )
                    }
                  />
                </DetailsSection>

                {/* Contact */}

                <DetailsSection
                  title="اطلاعات تماس"
                >
                  <DetailItem
                    label="موبایل"
                    value={
                      selectedCustomer.mobile
                    }
                    ltr
                  />

                  <DetailItem
                    label="تلفن ثابت"
                    value={
                      selectedCustomer.phone ||
                      "-"
                    }
                    ltr
                  />

                  <DetailItem
                    label="استان"
                    value={
                      selectedCustomer.province
                    }
                  />

                  <DetailItem
                    label="شهر"
                    value={
                      selectedCustomer.city
                    }
                  />

                  <DetailItem
                    label="کد پستی"
                    value={
                      selectedCustomer.postalCode
                    }
                    ltr
                  />
                </DetailsSection>

                {/* Address */}

                <div
                  className="
                    mt-6
                    rounded-2xl
                    border
                    border-white/10
                    bg-white/[0.025]
                    p-5
                  "
                >
                  <p className="text-xs text-white/30">
                    آدرس کامل
                  </p>

                  <p
                    className="
                      mt-3
                      whitespace-pre-wrap
                      text-sm
                      leading-8
                      text-white/70
                    "
                  >
                    {selectedCustomer.address ||
                      "-"}
                  </p>
                </div>
              </>
            )}

            {/* System */}

            <DetailsSection
              title="اطلاعات حساب"
            >
              <DetailItem
                label="نام کاربری"
                value={
                  selectedCustomer.username
                }
              />

              <DetailItem
                label="User ID"
                value={
                  selectedCustomer.userId
                }
              />

              <DetailItem
                label="وضعیت حساب"
                value={
                  selectedCustomer.isActive
                    ? "فعال"
                    : "غیرفعال"
                }
              />

              <DetailItem
                label="تاریخ ساخت حساب"
                value={
                  formatPersianDateTime(
                    selectedCustomer.userCreatedAt
                  )
                }
              />

              {selectedCustomer.profileCompleted && (
                <>
                  <DetailItem
                    label="تاریخ ثبت پروفایل"
                    value={
                      formatPersianDateTime(
                        selectedCustomer.profileCreatedAt
                      )
                    }
                  />

                  <DetailItem
                    label="آخرین بروزرسانی"
                    value={
                      formatPersianDateTime(
                        selectedCustomer.profileUpdatedAt
                      )
                    }
                  />
                </>
              )}
            </DetailsSection>

          </div>
        </div>
      )}

    </main>
  );
};

// =====================================================
// Customer Row
// =====================================================

const CustomerRow = ({
  customer,
  selected,
  onToggleSelection,
  onDetails,
  loading,
}) => {
  const displayName =
    customer.profileCompleted
      ? `${customer.firstName || ""} ${customer.lastName || ""}`.trim()
      : customer.username;

  return (
    <div
      className={`
        p-5
        transition
        hover:bg-white/[0.02]
        md:p-6

        ${
          selected
            ? "bg-white/[0.035]"
            : ""
        }
      `}
    >
      <div
        className="
          flex
          flex-col
          gap-5
          lg:flex-row
          lg:items-center
          lg:justify-between
        "
      >
        <div
          className="
            flex
            min-w-0
            items-center
            gap-4
          "
        >
          <label
            className="
              flex
              h-10
              w-10
              flex-shrink-0
              cursor-pointer
              items-center
              justify-center
              rounded-xl
              border
              border-white/10
              bg-white/[0.04]
            "
            title="انتخاب مشتری"
          >
            <input
              type="checkbox"
              checked={
                selected
              }
              onChange={
                onToggleSelection
              }
              className="
                h-4
                w-4
                accent-white
              "
            />
          </label>

          <div
            className={`
              flex
              h-12
              w-12
              flex-shrink-0
              items-center
              justify-center
              rounded-full
              border
              text-base
              font-bold

              ${
                customer.profileCompleted
                  ? "border-white/10 bg-white/[0.05]"
                  : "border-orange-500/20 bg-orange-500/10 text-orange-300"
              }
            `}
          >
            {customer.profileCompleted
              ? (
                  customer.firstName
                    ?.charAt(0) ||
                  customer.username
                    ?.charAt(0) ||
                  "U"
                )
              : "!"}
          </div>

          <div className="min-w-0">

            <div
              className="
                flex
                flex-wrap
                items-center
                gap-2
              "
            >
              <h3 className="font-semibold">
                {displayName ||
                  customer.username}
              </h3>

              <span
                className={`
                  rounded-full
                  px-2
                  py-1
                  text-[10px]

                  ${
                    customer.profileCompleted
                      ? "bg-green-500/10 text-green-300"
                      : "bg-orange-500/10 text-orange-300"
                  }
                `}
              >
                {customer.profileCompleted
                  ? "تکمیل شده"
                  : "تکمیل نشده"}
              </span>

              <span
                className={`
                  rounded-full
                  px-2
                  py-1
                  text-[10px]

                  ${
                    customer.isActive
                      ? "bg-blue-500/10 text-blue-300"
                      : "bg-red-500/10 text-red-300"
                  }
                `}
              >
                {customer.isActive
                  ? "فعال"
                  : "غیرفعال"}
              </span>
            </div>

            <p className="mt-1 text-xs text-white/30">
              @{customer.username}
            </p>

            {customer.profileCompleted ? (
              <div
                className="
                  mt-3
                  flex
                  flex-wrap
                  gap-x-5
                  gap-y-2
                  text-xs
                  text-white/40
                "
              >
                <span dir="ltr">
                  {customer.mobile ||
                    "-"}
                </span>

                <span>
                  {customer.city ||
                    "-"}
                </span>

                <span dir="ltr">
                  کد ملی:{" "}
                  {customer.nationalCode ||
                    "-"}
                </span>
              </div>
            ) : (
              <p
                className="
                  mt-3
                  text-xs
                  text-orange-300/60
                "
              >
                اطلاعات هویتی و تماس هنوز ثبت نشده است.
              </p>
            )}

          </div>
        </div>

        <div
          className="
            flex
            flex-wrap
            items-center
            gap-3
          "
        >
          <div
            className="
              rounded-xl
              border
              border-white/10
              bg-white/[0.03]
              px-4
              py-2.5
            "
          >
            <p className="text-[10px] text-white/25">
              {customer.profileCompleted
                ? "آخرین بروزرسانی"
                : "تاریخ ساخت حساب"}
            </p>

            <p className="mt-1 text-xs text-white/60">
              {formatPersianDate(
                customer.profileCompleted
                  ? customer.profileUpdatedAt
                  : customer.userCreatedAt
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={
              onDetails
            }
            disabled={
              loading
            }
            className="
              rounded-xl
              bg-white
              px-5
              py-3
              text-xs
              font-semibold
              text-black
              transition
              hover:bg-white/90
              disabled:opacity-40
            "
          >
            {loading
              ? "در حال دریافت..."
              : "مشاهده جزئیات"}
          </button>
        </div>

      </div>
    </div>
  );
};

// =====================================================
// Filter Button
// =====================================================

const FilterButton = ({
  active,
  onClick,
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`
      rounded-full
      border
      px-4
      py-2
      text-xs
      transition

      ${
        active
          ? "border-white bg-white text-black"
          : "border-white/10 bg-white/[0.04] text-white/45 hover:bg-white/10 hover:text-white"
      }
    `}
  >
    {children}
  </button>
);

// =====================================================
// Stat Card
// =====================================================

const StatCard = ({
  title,
  value,
  description,
}) => (
  <div
    className="
      rounded-3xl
      border
      border-white/10
      bg-white/[0.04]
      p-5
    "
  >
    <p className="text-xs text-white/35">
      {title}
    </p>

    <p className="mt-3 text-3xl font-bold">
      {value}
    </p>

    <p className="mt-2 text-[11px] text-white/25">
      {description}
    </p>
  </div>
);

// =====================================================
// Details Section
// =====================================================

const DetailsSection = ({
  title,
  children,
}) => (
  <section className="mt-6">

    <h3 className="mb-3 text-sm font-bold text-white/70">
      {title}
    </h3>

    <div
      className="
        grid
        gap-3
        sm:grid-cols-2
        lg:grid-cols-3
      "
    >
      {children}
    </div>

  </section>
);

// =====================================================
// Detail Item
// =====================================================

const DetailItem = ({
  label,
  value,
  ltr = false,
}) => (
  <div
    className="
      rounded-2xl
      border
      border-white/10
      bg-white/[0.025]
      p-4
    "
  >
    <p className="text-[11px] text-white/30">
      {label}
    </p>

    <p
      dir={
        ltr ? "ltr" : "rtl"
      }
      className={`
        mt-2
        break-words
        text-sm
        font-medium
        text-white/75

        ${
          ltr
            ? "text-right"
            : ""
        }
      `}
    >
      {value || "-"}
    </p>
  </div>
);

export default AdminCustomers;