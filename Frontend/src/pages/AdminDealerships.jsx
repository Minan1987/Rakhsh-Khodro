import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5272";

// =====================================================
// Empty Form
// =====================================================

const emptyForm = {
  contactName: "",
  name: "",
  city: "",

  salesPhone: "",
  servicePhone: "",
  mobile: "",

  salesAddress: "",
  serviceAddress: "",

  salesMapUrl: "",
  serviceMapUrl: "",

  // این موارد در UI نمایش داده نمی‌شوند.
  // فقط برای حفظ اطلاعات قدیمی هستند.
  salesLatitude: null,
  salesLongitude: null,
  serviceLatitude: null,
  serviceLongitude: null,

  sortOrder: 0,
  isActive: true,
};

// =====================================================
// Helpers
// =====================================================

const nullableString = (
  value
) => {
  const clean =
    value?.toString().trim();

  return clean || null;
};

const isGoogleMapsUrl = (
  value
) => {
  const clean =
    value?.trim();

  if (!clean) {
    return true;
  }

  try {
    const url =
      new URL(clean);

    if (
      url.protocol !==
      "https:"
    ) {
      return false;
    }

    const host =
      url.hostname
        .toLowerCase();

    return (
      host.includes(
        "google."
      ) ||
      host.endsWith(
        "goo.gl"
      )
    );
  } catch {
    return false;
  }
};

// =====================================================
// Component
// =====================================================

const AdminDealerships =
  () => {
    const navigate =
      useNavigate();

    const [
      dealerships,
      setDealerships,
    ] = useState([]);

    const [
      loading,
      setLoading,
    ] = useState(true);

    const [
      refreshing,
      setRefreshing,
    ] = useState(false);

    const [
      submitting,
      setSubmitting,
    ] = useState(false);

    const [
      actionLoadingId,
      setActionLoadingId,
    ] = useState(null);

    const [
      editingId,
      setEditingId,
    ] = useState(null);

    const [
      form,
      setForm,
    ] = useState(
      emptyForm
    );

    const [
      search,
      setSearch,
    ] = useState("");

    const [
      cityFilter,
      setCityFilter,
    ] = useState(
      "all"
    );

    const [
      statusFilter,
      setStatusFilter,
    ] = useState(
      "all"
    );

    const [
      error,
      setError,
    ] = useState("");

    const [
      success,
      setSuccess,
    ] = useState("");

    // =================================================
    // Auth
    // =================================================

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

      navigate(
        "/login"
      );
    };

    const getToken =
      () => {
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

    // =================================================
    // Fetch Helper
    // =================================================

    const adminFetch =
      async (
        path,
        options = {}
      ) => {
        const token =
          getToken();

        if (!token) {
          throw new Error(
            "توکن ورود موجود نیست."
          );
        }

        const response =
          await fetch(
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

                ...(
                  options.headers ||
                  {}
                ),
              },
            }
          );

        if (
          response.status ===
          401
        ) {
          logout();

          throw new Error(
            "نشست شما منقضی شده است."
          );
        }

        if (
          response.status ===
          403
        ) {
          throw new Error(
            "شما دسترسی مدیریت ندارید."
          );
        }

        return response;
      };

    // =================================================
    // Load
    // =================================================

    const fetchDealerships =
      async (
        isRefresh =
          false
      ) => {
        try {
          if (
            isRefresh
          ) {
            setRefreshing(
              true
            );
          } else {
            setLoading(
              true
            );
          }

          setError("");

          const response =
            await adminFetch(
              "/api/Dealerships/all"
            );

          const data =
            await response
              .json()
              .catch(
                () => null
              );

          if (
            !response.ok
          ) {
            throw new Error(
              data?.message ||
                "دریافت نمایندگی‌ها ناموفق بود."
            );
          }

          setDealerships(
            Array.isArray(
              data
            )
              ? data
              : []
          );
        } catch (
          err
        ) {
          console.error(
            "Dealership Fetch Error:",
            err
          );

          setError(
            err?.message ||
              "خطا در دریافت نمایندگی‌ها."
          );
        } finally {
          setLoading(
            false
          );

          setRefreshing(
            false
          );
        }
      };

    useEffect(() => {
      fetchDealerships();
    }, []);

    // =================================================
    // Cities
    // =================================================

    const cities =
      useMemo(() => {
        return [
          ...new Set(
            dealerships
              .map(
                (item) =>
                  item.city
              )
              .filter(
                Boolean
              )
          ),
        ].sort(
          (a, b) =>
            a.localeCompare(
              b,
              "fa"
            )
        );
      }, [
        dealerships,
      ]);

    // =================================================
    // Filter
    // =================================================

    const filteredDealerships =
      useMemo(() => {
        const query =
          search
            .trim()
            .toLowerCase();

        return dealerships.filter(
          (
            dealership
          ) => {
            if (
              cityFilter !==
                "all" &&
              dealership.city !==
                cityFilter
            ) {
              return false;
            }

            if (
              statusFilter ===
                "active" &&
              !dealership.isActive
            ) {
              return false;
            }

            if (
              statusFilter ===
                "inactive" &&
              dealership.isActive
            ) {
              return false;
            }

            if (
              !query
            ) {
              return true;
            }

            const text = [
              dealership.name,
              dealership.contactName,
              dealership.city,
              dealership.salesPhone,
              dealership.servicePhone,
              dealership.mobile,
              dealership.salesAddress,
              dealership.serviceAddress,
            ]
              .filter(
                Boolean
              )
              .join(" ")
              .toLowerCase();

            return text.includes(
              query
            );
          }
        );
      }, [
        dealerships,
        search,
        cityFilter,
        statusFilter,
      ]);

    // =================================================
    // Stats
    // =================================================

    const stats =
      useMemo(() => {
        const total =
          dealerships.length;

        const active =
          dealerships.filter(
            (item) =>
              item.isActive
          ).length;

        return {
          total,

          active,

          inactive:
            total -
            active,

          cities:
            new Set(
              dealerships
                .map(
                  (item) =>
                    item.city
                )
                .filter(
                  Boolean
                )
            ).size,
        };
      }, [
        dealerships,
      ]);

    // =================================================
    // Change
    // =================================================

    const handleChange =
      (event) => {
        const {
          name,
          value,
          type,
          checked,
        } =
          event.target;

        setForm(
          (prev) => ({
            ...prev,

            [name]:
              type ===
              "checkbox"
                ? checked
                : value,
          })
        );
      };

    // =================================================
    // Test Map
    // =================================================

    const testMapLink =
      (
        url,
        title
      ) => {
        setError("");

        if (
          !url?.trim()
        ) {
          setError(
            `لینک Google Maps ${title} وارد نشده است.`
          );

          return;
        }

        if (
          !isGoogleMapsUrl(
            url
          )
        ) {
          setError(
            `لینک Google Maps ${title} معتبر نیست.`
          );

          return;
        }

        window.open(
          url.trim(),
          "_blank",
          "noopener,noreferrer"
        );
      };

    // =================================================
    // Reset
    // =================================================

    const resetForm =
      () => {
        setEditingId(
          null
        );

        setForm(
          emptyForm
        );

        setError("");
      };

    // =================================================
    // Edit
    // =================================================

    const handleEdit =
      (
        dealership
      ) => {
        setEditingId(
          dealership.id
        );

        setForm({
          contactName:
            dealership.contactName ||
            "",

          name:
            dealership.name ||
            "",

          city:
            dealership.city ||
            "",

          salesPhone:
            dealership.salesPhone ||
            "",

          servicePhone:
            dealership.servicePhone ||
            "",

          mobile:
            dealership.mobile ||
            "",

          salesAddress:
            dealership.salesAddress ||
            "",

          serviceAddress:
            dealership.serviceAddress ||
            "",

          salesMapUrl:
            dealership.salesMapUrl ||
            "",

          serviceMapUrl:
            dealership.serviceMapUrl ||
            "",

          salesLatitude:
            dealership.salesLatitude ??
            null,

          salesLongitude:
            dealership.salesLongitude ??
            null,

          serviceLatitude:
            dealership.serviceLatitude ??
            null,

          serviceLongitude:
            dealership.serviceLongitude ??
            null,

          sortOrder:
            dealership.sortOrder ??
            0,

          isActive:
            dealership.isActive ??
            true,
        });

        setError("");
        setSuccess("");

        window.scrollTo({
          top: 0,
          behavior:
            "smooth",
        });
      };

    // =================================================
    // Payload
    // =================================================

    const buildPayload =
      () => ({
        id:
          editingId ||
          0,

        contactName:
          form.contactName.trim(),

        name:
          form.name.trim(),

        city:
          form.city.trim(),

        salesPhone:
          nullableString(
            form.salesPhone
          ),

        servicePhone:
          nullableString(
            form.servicePhone
          ),

        mobile:
          nullableString(
            form.mobile
          ),

        salesAddress:
          nullableString(
            form.salesAddress
          ),

        serviceAddress:
          nullableString(
            form.serviceAddress
          ),

        salesMapUrl:
          nullableString(
            form.salesMapUrl
          ),

        serviceMapUrl:
          nullableString(
            form.serviceMapUrl
          ),

        // مختصات قبلی را اگر وجود داشته باشند حفظ می‌کنیم.

        salesLatitude:
          form.salesLatitude,

        salesLongitude:
          form.salesLongitude,

        serviceLatitude:
          form.serviceLatitude,

        serviceLongitude:
          form.serviceLongitude,

        sortOrder:
          Number(
            form.sortOrder ||
              0
          ),

        isActive:
          Boolean(
            form.isActive
          ),
      });

    // =================================================
    // Submit
    // =================================================

    const handleSubmit =
      async (
        event
      ) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (
          !form.name.trim()
        ) {
          setError(
            "نام نمایندگی را وارد کنید."
          );

          return;
        }

        if (
          !form.city.trim()
        ) {
          setError(
            "نام شهر را وارد کنید."
          );

          return;
        }

        if (
          form.salesMapUrl &&
          !isGoogleMapsUrl(
            form.salesMapUrl
          )
        ) {
          setError(
            "لینک Google Maps نمایندگی فروش معتبر نیست."
          );

          return;
        }

        if (
          form.serviceMapUrl &&
          !isGoogleMapsUrl(
            form.serviceMapUrl
          )
        ) {
          setError(
            "لینک Google Maps خدمات پس از فروش معتبر نیست."
          );

          return;
        }

        try {
          setSubmitting(
            true
          );

          const isEdit =
            Boolean(
              editingId
            );

          const response =
            await adminFetch(
              isEdit
                ? `/api/Dealerships/${editingId}`
                : "/api/Dealerships",
              {
                method:
                  isEdit
                    ? "PUT"
                    : "POST",

                body:
                  JSON.stringify(
                    buildPayload()
                  ),
              }
            );

          const data =
            await response
              .json()
              .catch(
                () => null
              );

          if (
            !response.ok
          ) {
            throw new Error(
              data?.message ||
                "ذخیره اطلاعات نمایندگی ناموفق بود."
            );
          }

          setSuccess(
            isEdit
              ? "نمایندگی با موفقیت ویرایش شد."
              : "نمایندگی با موفقیت اضافه شد."
          );

          resetForm();

          await fetchDealerships(
            true
          );
        } catch (
          err
        ) {
          console.error(
            err
          );

          setError(
            err?.message ||
              "خطا در ذخیره نمایندگی."
          );
        } finally {
          setSubmitting(
            false
          );
        }
      };

    // =================================================
    // Status
    // =================================================

    const handleToggleStatus =
      async (
        dealership
      ) => {
        try {
          setActionLoadingId(
            dealership.id
          );

          setError("");
          setSuccess("");

          const response =
            await adminFetch(
              `/api/Dealerships/${dealership.id}/status`,
              {
                method:
                  "PATCH",

                body:
                  JSON.stringify(
                    {
                      isActive:
                        !dealership.isActive,
                    }
                  ),
              }
            );

          const data =
            await response
              .json()
              .catch(
                () => null
              );

          if (
            !response.ok
          ) {
            throw new Error(
              data?.message ||
                "تغییر وضعیت ناموفق بود."
            );
          }

          setSuccess(
            dealership.isActive
              ? "نمایندگی غیرفعال شد."
              : "نمایندگی فعال شد."
          );

          await fetchDealerships(
            true
          );
        } catch (
          err
        ) {
          setError(
            err?.message ||
              "خطا در تغییر وضعیت."
          );
        } finally {
          setActionLoadingId(
            null
          );
        }
      };

    // =================================================
    // Delete
    // =================================================

    const handleDelete =
      async (
        dealership
      ) => {
        const confirmed =
          window.confirm(
            `نمایندگی «${dealership.name}» حذف شود؟`
          );

        if (
          !confirmed
        ) {
          return;
        }

        try {
          setActionLoadingId(
            dealership.id
          );

          setError("");
          setSuccess("");

          const response =
            await adminFetch(
              `/api/Dealerships/${dealership.id}`,
              {
                method:
                  "DELETE",
              }
            );

          const data =
            await response
              .json()
              .catch(
                () => null
              );

          if (
            !response.ok
          ) {
            throw new Error(
              data?.message ||
                "حذف نمایندگی ناموفق بود."
            );
          }

          if (
            editingId ===
            dealership.id
          ) {
            resetForm();
          }

          setSuccess(
            "نمایندگی حذف شد."
          );

          await fetchDealerships(
            true
          );
        } catch (
          err
        ) {
          setError(
            err?.message ||
              "خطا در حذف نمایندگی."
          );
        } finally {
          setActionLoadingId(
            null
          );
        }
      };

    // =================================================
    // UI
    // =================================================

    return (
      <main
        dir="rtl"
        className="
          min-h-screen
          bg-[#050505]
          px-4
          pb-16
          pt-28
          text-white
          md:px-8
          md:pt-32
        "
      >
        <div className="mx-auto max-w-7xl">

          {/* Header */}

          <section
            className="
              mb-6
              rounded-[30px]
              border
              border-white/10
              bg-white/[0.035]
              p-5
              md:p-7
            "
          >
            <div
              className="
                flex
                flex-col
                gap-5
                sm:flex-row
                sm:items-center
                sm:justify-between
              "
            >
              <div>
                <p className="mb-2 text-[11px] tracking-[0.3em] text-white/30">
                  RAKHSH KHODRO ADMIN
                </p>

                <h1 className="text-2xl font-bold md:text-3xl">
                  مدیریت نمایندگی‌ها
                </h1>

                <p className="mt-2 text-sm leading-7 text-white/40">
                  مدیریت نمایندگی‌های فروش و خدمات پس از فروش
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      "/dealerships"
                    )
                  }
                  className="
                    rounded-xl
                    border
                    border-white/10
                    bg-white/[0.04]
                    px-4
                    py-3
                    text-sm
                    text-white/60
                    transition
                    hover:bg-white/10
                    hover:text-white
                  "
                >
                  مشاهده سایت
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      "/admin"
                    )
                  }
                  className="
                    rounded-xl
                    border
                    border-white/10
                    bg-white/[0.04]
                    px-4
                    py-3
                    text-sm
                    text-white/60
                    transition
                    hover:bg-white/10
                    hover:text-white
                  "
                >
                  داشبورد
                </button>
              </div>
            </div>
          </section>

          {/* Messages */}

          {error && (
            <div
              className="
                mb-5
                rounded-2xl
                border
                border-red-500/20
                bg-red-500/[0.08]
                px-5
                py-4
                text-sm
                leading-7
                text-red-300
              "
            >
              {error}
            </div>
          )}

          {success && (
            <div
              className="
                mb-5
                rounded-2xl
                border
                border-green-500/20
                bg-green-500/[0.08]
                px-5
                py-4
                text-sm
                text-green-300
              "
            >
              {success}
            </div>
          )}

          {/* Stats */}

          <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              title="کل نمایندگی‌ها"
              value={
                stats.total
              }
            />

            <StatCard
              title="فعال"
              value={
                stats.active
              }
            />

            <StatCard
              title="غیرفعال"
              value={
                stats.inactive
              }
            />

            <StatCard
              title="شهرها"
              value={
                stats.cities
              }
            />
          </section>

          {/* Form */}

          <section
            className="
              mb-8
              rounded-[30px]
              border
              border-white/10
              bg-white/[0.035]
              p-5
              md:p-7
            "
          >
            <div className="mb-7 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">
                  {editingId
                    ? "ویرایش نمایندگی"
                    : "افزودن نمایندگی"}
                </h2>

                <p className="mt-2 text-xs text-white/30">
                  اطلاعات نمایندگی را وارد کنید.
                </p>
              </div>

              {editingId && (
                <button
                  type="button"
                  onClick={
                    resetForm
                  }
                  className="text-xs text-white/40 transition hover:text-white"
                >
                  لغو ویرایش
                </button>
              )}
            </div>

            <form
              onSubmit={
                handleSubmit
              }
              className="space-y-8"
            >
              <FormSection
                title="اطلاعات اصلی"
              >
                <FormInput
                  label="نام نمایندگی"
                  name="name"
                  value={
                    form.name
                  }
                  onChange={
                    handleChange
                  }
                  required
                />

                <FormInput
                  label="مسئول نمایندگی"
                  name="contactName"
                  value={
                    form.contactName
                  }
                  onChange={
                    handleChange
                  }
                />

                <FormInput
                  label="شهر"
                  name="city"
                  value={
                    form.city
                  }
                  onChange={
                    handleChange
                  }
                  required
                />

                <FormInput
                  label="ترتیب نمایش"
                  type="number"
                  name="sortOrder"
                  value={
                    form.sortOrder
                  }
                  onChange={
                    handleChange
                  }
                />
              </FormSection>

              <FormSection
                title="شماره‌های تماس"
              >
                <FormInput
                  label="تلفن فروش"
                  name="salesPhone"
                  value={
                    form.salesPhone
                  }
                  onChange={
                    handleChange
                  }
                  dir="ltr"
                />

                <FormInput
                  label="تلفن خدمات"
                  name="servicePhone"
                  value={
                    form.servicePhone
                  }
                  onChange={
                    handleChange
                  }
                  dir="ltr"
                />

                <FormInput
                  label="شماره همراه"
                  name="mobile"
                  value={
                    form.mobile
                  }
                  onChange={
                    handleChange
                  }
                  dir="ltr"
                />
              </FormSection>

              <FormSection
                title="آدرس‌ها"
                columns="lg:grid-cols-2"
              >
                <FormTextarea
                  label="آدرس فروش"
                  name="salesAddress"
                  value={
                    form.salesAddress
                  }
                  onChange={
                    handleChange
                  }
                />

                <FormTextarea
                  label="آدرس خدمات پس از فروش"
                  name="serviceAddress"
                  value={
                    form.serviceAddress
                  }
                  onChange={
                    handleChange
                  }
                />
              </FormSection>

              {/* Google Maps */}

              <div>
                <div className="mb-4 border-b border-white/[0.07] pb-4">
                  <h3 className="text-sm font-semibold text-white/80">
                    لینک Google Maps
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-white/35">
                    مکان را در Google Maps باز کنید، روی Share بزنید،
                    Copy link را انتخاب کنید و لینک را اینجا Paste کنید.
                  </p>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                  <MapInput
                    label="Google Maps نمایندگی فروش"
                    name="salesMapUrl"
                    value={
                      form.salesMapUrl
                    }
                    onChange={
                      handleChange
                    }
                    onTest={() =>
                      testMapLink(
                        form.salesMapUrl,
                        "فروش"
                      )
                    }
                  />

                  <MapInput
                    label="Google Maps خدمات پس از فروش"
                    name="serviceMapUrl"
                    value={
                      form.serviceMapUrl
                    }
                    onChange={
                      handleChange
                    }
                    onTest={() =>
                      testMapLink(
                        form.serviceMapUrl,
                        "خدمات"
                      )
                    }
                  />
                </div>
              </div>

              {/* Active */}

              <label
                className="
                  flex
                  cursor-pointer
                  items-center
                  justify-between
                  gap-4
                  rounded-2xl
                  border
                  border-white/10
                  bg-black/20
                  px-5
                  py-4
                "
              >
                <div>
                  <p className="text-sm text-white/80">
                    نمایندگی فعال باشد
                  </p>

                  <p className="mt-1 text-xs text-white/30">
                    نمایندگی غیرفعال در سایت نمایش داده نمی‌شود.
                  </p>
                </div>

                <input
                  type="checkbox"
                  name="isActive"
                  checked={
                    form.isActive
                  }
                  onChange={
                    handleChange
                  }
                  className="h-5 w-5 accent-white"
                />
              </label>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={
                    submitting
                  }
                  className="
                    h-14
                    flex-1
                    rounded-2xl
                    bg-white
                    px-6
                    text-sm
                    font-semibold
                    text-black
                    transition
                    hover:bg-white/90
                    disabled:opacity-50
                  "
                >
                  {submitting
                    ? "در حال ذخیره..."
                    : editingId
                      ? "ذخیره تغییرات"
                      : "افزودن نمایندگی"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={
                      resetForm
                    }
                    className="
                      h-14
                      rounded-2xl
                      border
                      border-white/10
                      bg-white/[0.04]
                      px-7
                      text-sm
                      text-white/60
                    "
                  >
                    انصراف
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* List Header */}

          <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="text-xl font-bold">
                لیست نمایندگی‌ها
              </h2>

              <p className="mt-1 text-xs text-white/30">
                {filteredDealerships.length} نمایندگی
              </p>
            </div>

            <button
              type="button"
              disabled={
                refreshing
              }
              onClick={() =>
                fetchDealerships(
                  true
                )
              }
              className="
                rounded-xl
                border
                border-white/10
                bg-white/[0.04]
                px-4
                py-3
                text-xs
                text-white/60
              "
            >
              {refreshing
                ? "در حال بروزرسانی..."
                : "بروزرسانی"}
            </button>
          </div>

          {/* Filters */}

          <div
            className="
              mb-5
              grid
              gap-3
              rounded-[26px]
              border
              border-white/10
              bg-white/[0.03]
              p-3
              md:grid-cols-[1fr_180px_180px]
            "
          >
            <input
              value={
                search
              }
              onChange={(
                event
              ) =>
                setSearch(
                  event
                    .target
                    .value
                )
              }
              placeholder="جستجوی نام، شهر، شماره یا آدرس..."
              className="
                h-12
                rounded-2xl
                border
                border-white/10
                bg-black/30
                px-4
                text-sm
                text-white
                outline-none
              "
            />

            <select
              value={
                cityFilter
              }
              onChange={(
                event
              ) =>
                setCityFilter(
                  event
                    .target
                    .value
                )
              }
              className="
                h-12
                rounded-2xl
                border
                border-white/10
                bg-[#111]
                px-4
                text-sm
              "
            >
              <option value="all">
                همه شهرها
              </option>

              {cities.map(
                (city) => (
                  <option
                    key={
                      city
                    }
                    value={
                      city
                    }
                  >
                    {city}
                  </option>
                )
              )}
            </select>

            <select
              value={
                statusFilter
              }
              onChange={(
                event
              ) =>
                setStatusFilter(
                  event
                    .target
                    .value
                )
              }
              className="
                h-12
                rounded-2xl
                border
                border-white/10
                bg-[#111]
                px-4
                text-sm
              "
            >
              <option value="all">
                همه وضعیت‌ها
              </option>

              <option value="active">
                فعال
              </option>

              <option value="inactive">
                غیرفعال
              </option>
            </select>
          </div>

          {/* List */}

          {loading ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {[1, 2, 3, 4].map(
                (item) => (
                  <div
                    key={
                      item
                    }
                    className="
                      h-72
                      animate-pulse
                      rounded-[28px]
                      border
                      border-white/10
                      bg-white/[0.03]
                    "
                  />
                )
              )}
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {filteredDealerships.map(
                (
                  dealership
                ) => (
                  <DealershipCard
                    key={
                      dealership.id
                    }
                    dealership={
                      dealership
                    }
                    loading={
                      actionLoadingId ===
                      dealership.id
                    }
                    onEdit={() =>
                      handleEdit(
                        dealership
                      )
                    }
                    onToggle={() =>
                      handleToggleStatus(
                        dealership
                      )
                    }
                    onDelete={() =>
                      handleDelete(
                        dealership
                      )
                    }
                  />
                )
              )}
            </div>
          )}
        </div>
      </main>
    );
  };

// =====================================================
// Form Components
// =====================================================

const FormSection = ({
  title,
  children,
  columns =
    "lg:grid-cols-4",
}) => (
  <div>
    <div className="mb-4 border-b border-white/[0.07] pb-3">
      <h3 className="text-sm font-semibold text-white/75">
        {title}
      </h3>
    </div>

    <div
      className={`
        grid
        gap-4
        sm:grid-cols-2
        ${columns}
      `}
    >
      {children}
    </div>
  </div>
);

const FormInput = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  dir,
}) => (
  <label>
    <span className="mb-2 block text-xs text-white/45">
      {label}
      {required && (
        <span className="mr-1 text-red-300">
          *
        </span>
      )}
    </span>

    <input
      type={
        type
      }
      name={
        name
      }
      value={
        value
      }
      onChange={
        onChange
      }
      required={
        required
      }
      dir={
        dir
      }
      className="
        h-[52px]
        w-full
        rounded-2xl
        border
        border-white/10
        bg-black/25
        px-4
        text-sm
        text-white
        outline-none
        transition
        focus:border-white/25
      "
    />
  </label>
);

const FormTextarea = ({
  label,
  name,
  value,
  onChange,
}) => (
  <label>
    <span className="mb-2 block text-xs text-white/45">
      {label}
    </span>

    <textarea
      name={
        name
      }
      value={
        value
      }
      onChange={
        onChange
      }
      rows={4}
      className="
        w-full
        resize-none
        rounded-2xl
        border
        border-white/10
        bg-black/25
        px-4
        py-3
        text-sm
        leading-7
        text-white
        outline-none
        focus:border-white/25
      "
    />
  </label>
);

// =====================================================
// Google Maps Input
// =====================================================

const MapInput = ({
  label,
  name,
  value,
  onChange,
  onTest,
}) => (
  <div
    className="
      rounded-[22px]
      border
      border-white/[0.08]
      bg-black/20
      p-4
    "
  >
    <label>
      <span className="mb-2 block text-xs text-white/55">
        {label}
      </span>

      <input
        type="url"
        dir="ltr"
        name={
          name
        }
        value={
          value
        }
        onChange={
          onChange
        }
        placeholder="https://maps.app.goo.gl/..."
        className="
          h-[52px]
          w-full
          rounded-2xl
          border
          border-white/10
          bg-black/30
          px-4
          text-left
          text-sm
          text-white
          outline-none
          placeholder:text-white/20
          focus:border-white/25
        "
      />
    </label>

    <div className="mt-3 flex items-center justify-between gap-3">
      <p className="text-[10px] leading-5 text-white/25">
        Share → Copy link در Google Maps
      </p>

      <button
        type="button"
        onClick={
          onTest
        }
        className="
          flex-shrink-0
          rounded-xl
          border
          border-white/10
          bg-white/[0.05]
          px-4
          py-2.5
          text-xs
          text-white/60
          transition
          hover:bg-white/10
          hover:text-white
        "
      >
        تست لینک
      </button>
    </div>
  </div>
);

// =====================================================
// Stats
// =====================================================

const StatCard = ({
  title,
  value,
}) => (
  <div
    className="
      rounded-2xl
      border
      border-white/10
      bg-white/[0.03]
      p-4
      md:p-5
    "
  >
    <p className="text-xs text-white/30">
      {title}
    </p>

    <p className="mt-2 text-2xl font-bold">
      {value}
    </p>
  </div>
);

// =====================================================
// Dealer Card
// =====================================================

const DealershipCard = ({
  dealership,
  loading,
  onEdit,
  onToggle,
  onDelete,
}) => (
  <article
    className="
      rounded-[28px]
      border
      border-white/10
      bg-white/[0.035]
      p-5
    "
  >
    <div className="flex items-start justify-between gap-4">
      <div>
        <div className="mb-3 flex flex-wrap gap-2">
          <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-[10px] text-white/40">
            {dealership.city}
          </span>

          <span
            className={`
              rounded-full
              border
              px-3
              py-1
              text-[10px]

              ${
                dealership.isActive
                  ? "border-green-500/20 bg-green-500/10 text-green-300"
                  : "border-red-500/20 bg-red-500/10 text-red-300"
              }
            `}
          >
            {dealership.isActive
              ? "فعال"
              : "غیرفعال"}
          </span>
        </div>

        <h3 className="text-lg font-bold">
          {dealership.name}
        </h3>

        {dealership.contactName && (
          <p className="mt-2 text-xs text-white/35">
            مسئول:{" "}
            {dealership.contactName}
          </p>
        )}
      </div>

      <span className="flex h-10 min-w-10 items-center justify-center rounded-full border border-white/10 text-xs text-white/35">
        {dealership.sortOrder}
      </span>
    </div>

    <div className="mt-5 grid gap-3 sm:grid-cols-2">
      <InfoBox
        title="تلفن فروش"
        value={
          dealership.salesPhone
        }
      />

      <InfoBox
        title="تلفن خدمات"
        value={
          dealership.servicePhone
        }
      />
    </div>

    <div className="mt-3">
      <InfoBox
        title="شماره همراه"
        value={
          dealership.mobile
        }
      />
    </div>

    <div className="mt-3 space-y-3">
      <InfoBox
        title="آدرس فروش"
        value={
          dealership.salesAddress
        }
      />

      <InfoBox
        title="آدرس خدمات"
        value={
          dealership.serviceAddress
        }
      />
    </div>

    <div className="mt-4 grid gap-2 sm:grid-cols-2">
      <MapStatus
        title="Google Maps فروش"
        url={
          dealership.salesMapUrl
        }
      />

      <MapStatus
        title="Google Maps خدمات"
        url={
          dealership.serviceMapUrl
        }
      />
    </div>

    <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/[0.07] pt-5">
      <button
        type="button"
        disabled={
          loading
        }
        onClick={
          onEdit
        }
        className="rounded-xl border border-white/10 bg-white/[0.05] py-3 text-xs text-white/60 transition hover:bg-white/10"
      >
        ویرایش
      </button>

      <button
        type="button"
        disabled={
          loading
        }
        onClick={
          onToggle
        }
        className="rounded-xl border border-white/10 bg-white/[0.05] py-3 text-xs text-white/60 transition hover:bg-white/10"
      >
        {dealership.isActive
          ? "غیرفعال"
          : "فعال"}
      </button>

      <button
        type="button"
        disabled={
          loading
        }
        onClick={
          onDelete
        }
        className="rounded-xl border border-red-500/20 bg-red-500/[0.07] py-3 text-xs text-red-300"
      >
        حذف
      </button>
    </div>
  </article>
);

const InfoBox = ({
  title,
  value,
}) => (
  <div className="rounded-2xl border border-white/[0.07] bg-black/20 px-4 py-3">
    <p className="mb-1 text-[10px] text-white/30">
      {title}
    </p>

    <p className="text-sm leading-6 text-white/65">
      {value ||
        "ثبت نشده"}
    </p>
  </div>
);

const MapStatus = ({
  title,
  url,
}) => (
  <div className="rounded-2xl border border-white/[0.07] bg-black/20 p-3">
    <p className="mb-2 text-[10px] text-white/30">
      {title}
    </p>

    {url ? (
      <a
        href={
          url
        }
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-green-300 transition hover:text-green-200"
      >
        تست Google Maps ←
      </a>
    ) : (
      <span className="text-xs text-white/20">
        لینک ثبت نشده
      </span>
    )}
  </div>
);

export default AdminDealerships;