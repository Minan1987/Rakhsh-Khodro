import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

const emptyForm = {
  title: "",
  saleType: "",
  description: "",
  publishDate: "",
  saleStartDate: "",
  saleEndDate: "",
  isActive: true,
  pdfFile: null,
};

// =====================================================
// Helpers
// =====================================================

const getMediaUrl = (path) => {
  if (!path) return "";

  if (
    path.startsWith("http://") ||
    path.startsWith("https://")
  ) {
    return path;
  }

  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
};

const normalizeDigits = (value = "") => {
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";

  return String(value)
    .replace(/[۰-۹]/g, (digit) =>
      String(
        persianDigits.indexOf(digit)
      )
    )
    .replace(/[٠-٩]/g, (digit) =>
      String(
        arabicDigits.indexOf(digit)
      )
    );
};

const getJalaliPartsFromDate = (date) => {
  const formatter =
    new Intl.DateTimeFormat(
      "en-US-u-ca-persian-nu-latn",
      {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        timeZone: "UTC",
      }
    );

  const parts =
    formatter.formatToParts(date);

  const getPart = (type) =>
    parts.find(
      (part) =>
        part.type === type
    )?.value || "";

  return {
    year: getPart("year"),
    month: getPart("month"),
    day: getPart("day"),
  };
};

const toJalaliInputValue = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const {
    year,
    month,
    day,
  } = getJalaliPartsFromDate(
    date
  );

  if (
    !year ||
    !month ||
    !day
  ) {
    return "";
  }

  return `${year}/${month}/${day}`;
};

const parseJalaliInput = (value) => {
  const normalized =
    normalizeDigits(value)
      .trim()
      .replace(/-/g, "/");

  const match =
    normalized.match(
      /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/
    );

  if (!match) {
    return null;
  }

  const year =
    Number(match[1]);

  const month =
    Number(match[2]);

  const day =
    Number(match[3]);

  if (
    year < 1200 ||
    year > 1600 ||
    month < 1 ||
    month > 12 ||
    day < 1
  ) {
    return null;
  }

  const maxDay =
    month <= 6
      ? 31
      : month <= 11
        ? 30
        : 30;

  if (day > maxDay) {
    return null;
  }

  return {
    year,
    month,
    day,
  };
};

const jalaliToGregorianIso = (value) => {
  if (!value) return "";

  const parsed =
    parseJalaliInput(value);

  if (!parsed) {
    return null;
  }

  const target =
    `${parsed.year}/` +
    `${String(parsed.month).padStart(2, "0")}/` +
    `${String(parsed.day).padStart(2, "0")}`;

  const approximateGregorianYear =
    parsed.year + 621;

  const startDate =
    new Date(
      Date.UTC(
        approximateGregorianYear,
        1,
        20
      )
    );

  for (
    let offset = 0;
    offset < 400;
    offset += 1
  ) {
    const candidate =
      new Date(
        startDate.getTime() +
          offset *
            24 *
            60 *
            60 *
            1000
      );

    const {
      year,
      month,
      day,
    } = getJalaliPartsFromDate(
      candidate
    );

    const candidateJalali =
      `${year}/${month}/${day}`;

    if (
      candidateJalali ===
      target
    ) {
      const gy =
        candidate.getUTCFullYear();

      const gm =
        String(
          candidate.getUTCMonth() + 1
        ).padStart(2, "0");

      const gd =
        String(
          candidate.getUTCDate()
        ).padStart(2, "0");

      return `${gy}-${gm}-${gd}`;
    }
  }

  return null;
};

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

// =====================================================
// Component
// =====================================================

const AdminSalesCirculars = () => {
  const navigate = useNavigate();

  const [circulars, setCirculars] =
    useState([]);

  const [form, setForm] =
    useState(emptyForm);

  const [editingId, setEditingId] =
    useState(null);

  const [currentPdfUrl, setCurrentPdfUrl] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [actionLoadingId, setActionLoadingId] =
    useState(null);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  // =====================================================
  // Auth
  // =====================================================

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUsername");
    localStorage.removeItem("adminRole");

    navigate("/admin/login");
  };

  const getToken = () => {
    const token =
      localStorage.getItem("adminToken");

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
  // Fetch List
  // =====================================================

  const fetchCirculars = async () => {
    try {
      setError("");

      const response =
        await adminFetch(
          "/api/SalesCircular/admin"
        );

      const data =
        await response
          .json()
          .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "دریافت بخشنامه‌ها ناموفق بود."
        );
      }

      setCirculars(
        Array.isArray(data)
          ? data
          : []
      );
    } catch (err) {
      console.error(
        "Sales Circular Fetch Error:",
        err
      );

      setError(
        err.message ||
          "خطا در دریافت بخشنامه‌ها."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCirculars();
  }, []);

  // =====================================================
  // Stats
  // =====================================================

  const stats = useMemo(() => {
    const total =
      circulars.length;

    const active =
      circulars.filter(
        (item) =>
          item.isActive
      ).length;

    const inactive =
      total - active;

    return {
      total,
      active,
      inactive,
    };
  }, [circulars]);

  // =====================================================
  // Form Change
  // =====================================================

  const handleChange = (event) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setForm((prev) => ({
      ...prev,

      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  const handlePdfChange = (event) => {
    const file =
      event.target.files?.[0] ||
      null;

    if (!file) {
      setForm((prev) => ({
        ...prev,
        pdfFile: null,
      }));

      return;
    }

    if (
      file.type !== "application/pdf" &&
      !file.name
        .toLowerCase()
        .endsWith(".pdf")
    ) {
      setError(
        "فقط فایل PDF مجاز است."
      );

      event.target.value = "";
      return;
    }

    const maxSize =
      50 * 1024 * 1024;

    if (file.size > maxSize) {
      setError(
        "حجم فایل PDF نباید بیشتر از ۵۰ مگابایت باشد."
      );

      event.target.value = "";
      return;
    }

    setError("");

    setForm((prev) => ({
      ...prev,
      pdfFile: file,
    }));
  };

  // =====================================================
  // Reset Form
  // =====================================================

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setCurrentPdfUrl("");
    setError("");
    setSuccess("");

    const fileInput =
      document.getElementById(
        "sales-circular-pdf"
      );

    if (fileInput) {
      fileInput.value = "";
    }
  };

  // =====================================================
  // Edit
  // =====================================================

  const startEdit = (item) => {
    setEditingId(
      item.id
    );

    setCurrentPdfUrl(
      item.pdfUrl || ""
    );

    setForm({
      title:
        item.title || "",

      saleType:
        item.saleType || "",

      description:
        item.description || "",

      publishDate:
        toJalaliInputValue(
          item.publishDate
        ),

      saleStartDate:
        toJalaliInputValue(
          item.saleStartDate
        ),

      saleEndDate:
        toJalaliInputValue(
          item.saleEndDate
        ),

      isActive:
        Boolean(
          item.isActive
        ),

      pdfFile:
        null,
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =====================================================
  // Validate
  // =====================================================

  const validateForm = () => {
    if (
      !form.title.trim()
    ) {
      return "عنوان بخشنامه الزامی است.";
    }

    if (
      !editingId &&
      !form.pdfFile
    ) {
      return "فایل PDF بخشنامه الزامی است.";
    }

    const publishDateIso =
      form.publishDate
        ? jalaliToGregorianIso(
            form.publishDate
          )
        : "";

    const saleStartDateIso =
      form.saleStartDate
        ? jalaliToGregorianIso(
            form.saleStartDate
          )
        : "";

    const saleEndDateIso =
      form.saleEndDate
        ? jalaliToGregorianIso(
            form.saleEndDate
          )
        : "";

    if (
      form.publishDate &&
      !publishDateIso
    ) {
      return "تاریخ انتشار معتبر نیست. تاریخ را به شکل ۱۴۰۵/۰۵/۲۳ وارد کنید.";
    }

    if (
      form.saleStartDate &&
      !saleStartDateIso
    ) {
      return "تاریخ شروع فروش معتبر نیست. تاریخ را به شکل ۱۴۰۵/۰۵/۲۳ وارد کنید.";
    }

    if (
      form.saleEndDate &&
      !saleEndDateIso
    ) {
      return "تاریخ پایان فروش معتبر نیست. تاریخ را به شکل ۱۴۰۵/۰۵/۲۳ وارد کنید.";
    }

    if (
      saleStartDateIso &&
      saleEndDateIso &&
      saleEndDateIso <
        saleStartDateIso
    ) {
      return "تاریخ پایان فروش نمی‌تواند قبل از تاریخ شروع باشد.";
    }

    return "";
  };

  // =====================================================
  // Submit
  // =====================================================

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    const validationError =
      validateForm();

    if (validationError) {
      setError(
        validationError
      );

      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const formData =
        new FormData();

      formData.append(
        "Title",
        form.title.trim()
      );

      formData.append(
        "SaleType",
        form.saleType.trim()
      );

      formData.append(
        "Description",
        form.description.trim()
      );

      const publishDateIso =
        form.publishDate
          ? jalaliToGregorianIso(
              form.publishDate
            )
          : "";

      const saleStartDateIso =
        form.saleStartDate
          ? jalaliToGregorianIso(
              form.saleStartDate
            )
          : "";

      const saleEndDateIso =
        form.saleEndDate
          ? jalaliToGregorianIso(
              form.saleEndDate
            )
          : "";

      if (publishDateIso) {
        formData.append(
          "PublishDate",
          publishDateIso
        );
      }

      if (saleStartDateIso) {
        formData.append(
          "SaleStartDate",
          saleStartDateIso
        );
      }

      if (saleEndDateIso) {
        formData.append(
          "SaleEndDate",
          saleEndDateIso
        );
      }

      formData.append(
        "IsActive",
        String(
          form.isActive
        )
      );

      if (form.pdfFile) {
        formData.append(
          "PdfFile",
          form.pdfFile
        );
      }

      const isEdit =
        Boolean(
          editingId
        );

      const response =
        await adminFetch(
          isEdit
            ? `/api/SalesCircular/${editingId}`
            : "/api/SalesCircular",
          {
            method:
              isEdit
                ? "PUT"
                : "POST",

            body:
              formData,
          }
        );

      const data =
        await response
          .json()
          .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "ذخیره بخشنامه ناموفق بود."
        );
      }

      setSuccess(
        data?.message ||
          (
            isEdit
              ? "بخشنامه بروزرسانی شد."
              : "بخشنامه ثبت شد."
          )
      );

      setForm(
        emptyForm
      );

      setEditingId(
        null
      );

      setCurrentPdfUrl(
        ""
      );

      const fileInput =
        document.getElementById(
          "sales-circular-pdf"
        );

      if (fileInput) {
        fileInput.value = "";
      }

      await fetchCirculars();
    } catch (err) {
      console.error(
        "Sales Circular Submit Error:",
        err
      );

      setError(
        err.message ||
          "خطا در ذخیره بخشنامه."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // =====================================================
  // Toggle
  // =====================================================

  const toggleCircular = async (
    item
  ) => {
    try {
      setActionLoadingId(
        item.id
      );

      setError("");
      setSuccess("");

      const response =
        await adminFetch(
          `/api/SalesCircular/${item.id}/toggle`,
          {
            method: "PATCH",
          }
        );

      const data =
        await response
          .json()
          .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "تغییر وضعیت بخشنامه ناموفق بود."
        );
      }

      setSuccess(
        data?.message ||
          "وضعیت بخشنامه تغییر کرد."
      );

      await fetchCirculars();
    } catch (err) {
      console.error(
        "Toggle Circular Error:",
        err
      );

      setError(
        err.message ||
          "خطا در تغییر وضعیت بخشنامه."
      );
    } finally {
      setActionLoadingId(
        null
      );
    }
  };

  // =====================================================
  // Delete
  // =====================================================

  const deleteCircular = async (
    item
  ) => {
    const confirmed =
      window.confirm(
        `بخشنامه «${item.title}» حذف شود؟\nفایل PDF آن نیز از سرور حذف خواهد شد.`
      );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(
        item.id
      );

      setError("");
      setSuccess("");

      const response =
        await adminFetch(
          `/api/SalesCircular/${item.id}`,
          {
            method: "DELETE",
          }
        );

      const data =
        await response
          .json()
          .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "حذف بخشنامه ناموفق بود."
        );
      }

      setSuccess(
        data?.message ||
          "بخشنامه حذف شد."
      );

      if (
        editingId ===
        item.id
      ) {
        resetForm();
      }

      await fetchCirculars();
    } catch (err) {
      console.error(
        "Delete Circular Error:",
        err
      );

      setError(
        err.message ||
          "خطا در حذف بخشنامه."
      );
    } finally {
      setActionLoadingId(
        null
      );
    }
  };

  // =====================================================
  // Loading
  // =====================================================

  if (loading) {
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
            در حال دریافت بخشنامه‌ها...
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
              مدیریت بخشنامه‌های فروش
            </h1>

            <p className="mt-2 text-sm text-white/35">
              ثبت، ویرایش، انتشار و مدیریت فایل PDF بخشنامه‌ها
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
                fetchCirculars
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
              بروزرسانی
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
            ALERTS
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

        {success && (
          <div
            className="
              mb-6
              rounded-2xl
              border
              border-green-500/20
              bg-green-500/10
              px-5
              py-4
              text-sm
              text-green-300
            "
          >
            {success}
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
            sm:grid-cols-3
          "
        >
          <StatCard
            title="کل بخشنامه‌ها"
            value={stats.total}
          />

          <StatCard
            title="فعال"
            value={stats.active}
          />

          <StatCard
            title="غیرفعال"
            value={stats.inactive}
          />
        </section>

        {/* =================================================
            FORM
        ================================================= */}

        <section
          className="
            mb-8
            rounded-3xl
            border
            border-white/10
            bg-white/[0.03]
            p-5
            md:p-7
          "
        >
          <div
            className="
              mb-6
              flex
              flex-col
              gap-3
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <div>
              <h2 className="text-lg font-bold">
                {editingId
                  ? "ویرایش بخشنامه"
                  : "افزودن بخشنامه جدید"}
              </h2>

              <p className="mt-1 text-xs text-white/30">
                اطلاعات بخشنامه و فایل PDF را ثبت کنید
              </p>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={
                  resetForm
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
                "
              >
                لغو ویرایش
              </button>
            )}
          </div>

          <form
            onSubmit={
              handleSubmit
            }
          >
            <div
              className="
                grid
                gap-4
                md:grid-cols-2
              "
            >
              <Field
                label="عنوان بخشنامه *"
              >
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={
                    handleChange
                  }
                  placeholder="مثلاً شرایط فروش BYD SEALION 6"
                  className={inputClass}
                  maxLength={250}
                />
              </Field>

              <Field
                label="نوع فروش"
              >
                <input
                  type="text"
                  name="saleType"
                  value={
                    form.saleType
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="فروش نقدی، پیش‌فروش، اقساطی..."
                  className={inputClass}
                  maxLength={100}
                />
              </Field>

              <Field
                label="تاریخ انتشار"
              >
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  name="publishDate"
                  value={
                    form.publishDate
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="۱۴۰۵/۰۵/۲۳"
                  maxLength={10}
                  className={inputClass}
                />

                <p className="mt-2 text-[11px] text-white/25">
                  تاریخ را به صورت شمسی وارد کنید؛ مثال: ۱۴۰۵/۰۵/۲۳
                </p>
              </Field>

              <Field
                label="تاریخ شروع فروش"
              >
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  name="saleStartDate"
                  value={
                    form.saleStartDate
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="۱۴۰۵/۰۵/۲۳"
                  maxLength={10}
                  className={inputClass}
                />

                <p className="mt-2 text-[11px] text-white/25">
                  اختیاری — تاریخ شمسی
                </p>
              </Field>

              <Field
                label="تاریخ پایان فروش"
              >
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  name="saleEndDate"
                  value={
                    form.saleEndDate
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="۱۴۰۵/۰۵/۲۳"
                  maxLength={10}
                  className={inputClass}
                />

                <p className="mt-2 text-[11px] text-white/25">
                  اختیاری — تاریخ شمسی
                </p>
              </Field>

              <Field
                label={
                  editingId
                    ? "فایل PDF جدید (اختیاری)"
                    : "فایل PDF *"
                }
              >
                <input
                  id="sales-circular-pdf"
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={
                    handlePdfChange
                  }
                  className="
                    block
                    w-full
                    rounded-xl
                    border
                    border-white/10
                    bg-white/[0.04]
                    px-4
                    py-3
                    text-sm
                    text-white/60
                    file:ml-4
                    file:rounded-lg
                    file:border-0
                    file:bg-white
                    file:px-4
                    file:py-2
                    file:text-xs
                    file:font-semibold
                    file:text-black
                  "
                />

                {form.pdfFile && (
                  <p className="mt-2 text-xs text-green-300/70">
                    فایل انتخاب‌شده: {form.pdfFile.name}
                  </p>
                )}

                {editingId &&
                  currentPdfUrl && (
                    <a
                      href={
                        getMediaUrl(
                          currentPdfUrl
                        )
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="
                        mt-2
                        inline-block
                        text-xs
                        text-blue-300
                        hover:text-blue-200
                      "
                    >
                      مشاهده PDF فعلی
                    </a>
                  )}
              </Field>
            </div>

            <div className="mt-4">
              <Field
                label="توضیحات کوتاه"
              >
                <textarea
                  name="description"
                  value={
                    form.description
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="توضیح کوتاهی که در سایت نمایش داده می‌شود..."
                  rows={4}
                  maxLength={1000}
                  className={`
                    ${inputClass}
                    resize-y
                  `}
                />
              </Field>
            </div>

            <label
              className="
                mt-5
                flex
                cursor-pointer
                items-center
                gap-3
                rounded-2xl
                border
                border-white/10
                bg-white/[0.025]
                p-4
              "
            >
              <input
                type="checkbox"
                name="isActive"
                checked={
                  form.isActive
                }
                onChange={
                  handleChange
                }
                className="
                  h-4
                  w-4
                  accent-white
                "
              />

              <div>
                <p className="text-sm font-medium">
                  بخشنامه فعال باشد
                </p>

                <p className="mt-1 text-xs text-white/30">
                  بخشنامه‌های فعال در سایت عمومی نمایش داده می‌شوند.
                </p>
              </div>
            </label>

            <div
              className="
                mt-6
                flex
                flex-wrap
                gap-3
              "
            >
              <button
                type="submit"
                disabled={
                  submitting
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
                  disabled:cursor-not-allowed
                  disabled:opacity-40
                "
              >
                {submitting
                  ? "در حال ذخیره..."
                  : editingId
                    ? "ذخیره تغییرات"
                    : "ثبت بخشنامه"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={
                    resetForm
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
                  انصراف
                </button>
              )}
            </div>
          </form>
        </section>

        {/* =================================================
            LIST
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
              items-center
              justify-between
              gap-4
              border-b
              border-white/10
              p-5
              md:p-6
            "
          >
            <div>
              <h2 className="font-bold">
                لیست بخشنامه‌ها
              </h2>

              <p className="mt-1 text-xs text-white/30">
                مدیریت بخشنامه‌های ثبت‌شده
              </p>
            </div>

            <span
              className="
                rounded-full
                border
                border-white/10
                bg-white/[0.04]
                px-3
                py-1.5
                text-xs
                text-white/50
              "
            >
              {circulars.length} مورد
            </span>
          </div>

          {circulars.length === 0 ? (
            <div
              className="
                px-5
                py-20
                text-center
              "
            >
              <div className="text-4xl">
                📄
              </div>

              <p className="mt-4 text-sm text-white/30">
                هنوز هیچ بخشنامه‌ای ثبت نشده است.
              </p>
            </div>
          ) : (
            <div
              className="
                divide-y
                divide-white/10
              "
            >
              {circulars.map(
                (item) => (
                  <CircularRow
                    key={item.id}
                    item={item}
                    loading={
                      actionLoadingId ===
                      item.id
                    }
                    onEdit={() =>
                      startEdit(item)
                    }
                    onToggle={() =>
                      toggleCircular(item)
                    }
                    onDelete={() =>
                      deleteCircular(item)
                    }
                  />
                )
              )}
            </div>
          )}
        </section>

      </div>
    </main>
  );
};

// =====================================================
// Shared UI
// =====================================================

const inputClass = `
  w-full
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
`;

const Field = ({
  label,
  children,
}) => (
  <label className="block">
    <span
      className="
        mb-2
        block
        text-xs
        text-white/45
      "
    >
      {label}
    </span>

    {children}
  </label>
);

const StatCard = ({
  title,
  value,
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
  </div>
);

const CircularRow = ({
  item,
  loading,
  onEdit,
  onToggle,
  onDelete,
}) => {
  return (
    <div
      className="
        p-5
        transition
        hover:bg-white/[0.02]
        md:p-6
      "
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
        <div className="min-w-0">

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
                px-2.5
                py-1
                text-[10px]

                ${
                  item.isActive
                    ? "bg-green-500/10 text-green-300"
                    : "bg-white/[0.06] text-white/35"
                }
              `}
            >
              {item.isActive
                ? "فعال"
                : "غیرفعال"}
            </span>

            {item.saleType && (
              <span
                className="
                  rounded-full
                  bg-blue-500/10
                  px-2.5
                  py-1
                  text-[10px]
                  text-blue-300
                "
              >
                {item.saleType}
              </span>
            )}
          </div>

          <h3
            className="
              mt-3
              text-base
              font-semibold
              md:text-lg
            "
          >
            {item.title}
          </h3>

          {item.description && (
            <p
              className="
                mt-2
                max-w-3xl
                text-sm
                leading-7
                text-white/35
              "
            >
              {item.description}
            </p>
          )}

          <div
            className="
              mt-4
              flex
              flex-wrap
              gap-x-5
              gap-y-2
              text-xs
              text-white/35
            "
          >
            <span>
              انتشار:{" "}
              {formatPersianDate(
                item.publishDate
              )}
            </span>

            {item.saleStartDate && (
              <span>
                شروع فروش:{" "}
                {formatPersianDate(
                  item.saleStartDate
                )}
              </span>
            )}

            {item.saleEndDate && (
              <span>
                پایان فروش:{" "}
                {formatPersianDate(
                  item.saleEndDate
                )}
              </span>
            )}
          </div>
        </div>

        <div
          className="
            flex
            flex-wrap
            gap-2
          "
        >
          <a
            href={
              getMediaUrl(
                item.pdfUrl
              )
            }
            target="_blank"
            rel="noreferrer"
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
            "
          >
            مشاهده PDF
          </a>

          <button
            type="button"
            onClick={onEdit}
            disabled={loading}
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
              disabled:opacity-40
            "
          >
            ویرایش
          </button>

          <button
            type="button"
            onClick={onToggle}
            disabled={loading}
            className="
              rounded-xl
              border
              border-orange-500/20
              bg-orange-500/10
              px-4
              py-2.5
              text-xs
              text-orange-300
              transition
              hover:bg-orange-500/20
              disabled:opacity-40
            "
          >
            {item.isActive
              ? "غیرفعال کردن"
              : "فعال کردن"}
          </button>

          <button
            type="button"
            onClick={onDelete}
            disabled={loading}
            className="
              rounded-xl
              border
              border-red-500/20
              bg-red-500/10
              px-4
              py-2.5
              text-xs
              text-red-300
              transition
              hover:bg-red-500/20
              disabled:opacity-40
            "
          >
            حذف
          </button>
        </div>

      </div>
    </div>
  );
};

export default AdminSalesCirculars;