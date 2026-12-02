import React, {
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

// =====================================================
// Empty Customer Profile
// =====================================================

const emptyCustomerProfile = {
  firstName: "",
  lastName: "",
  nationalCode: "",
  mobile: "",
  phone: "",
  province: "",
  city: "",
  address: "",
  postalCode: "",
  birthDateJalali: "",
};

// =====================================================
// تبدیل اعداد فارسی و عربی به انگلیسی
// =====================================================

const normalizeDigits = (value = "") => {
  return String(value)
    .replace(/[۰-۹]/g, (digit) =>
      String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
    )
    .replace(/[٠-٩]/g, (digit) =>
      String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))
    );
};

// =====================================================
// National Code Validation
// اعتبارسنجی واقعی کد ملی ایران
// =====================================================

const isValidIranianNationalCode = (value) => {
  const code = normalizeDigits(value).trim();

  if (!/^\d{10}$/.test(code)) {
    return false;
  }

  // کدهایی مثل 1111111111 معتبر نیستند
  if (/^(\d)\1{9}$/.test(code)) {
    return false;
  }

  const check = Number(code[9]);

  let sum = 0;

  for (let i = 0; i < 9; i += 1) {
    sum += Number(code[i]) * (10 - i);
  }

  const remainder = sum % 11;

  const expected =
    remainder < 2
      ? remainder
      : 11 - remainder;

  return check === expected;
};

// =====================================================
// Jalali Date Helpers
//
// UI:
// 1400/01/01
//
// Backend:
// 2021-03-21
//
// از Persian Calendar داخلی Browser استفاده می‌کنیم.
// =====================================================

const persianFormatter =
  new Intl.DateTimeFormat(
    "en-US-u-ca-persian-nu-latn",
    {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      timeZone: "UTC",
    }
  );

const getPersianDateParts = (date) => {
  const parts =
    persianFormatter.formatToParts(date);

  const year = Number(
    parts.find(
      (item) => item.type === "year"
    )?.value
  );

  const month = Number(
    parts.find(
      (item) => item.type === "month"
    )?.value
  );

  const day = Number(
    parts.find(
      (item) => item.type === "day"
    )?.value
  );

  return {
    year,
    month,
    day,
  };
};

// =====================================================
// Gregorian -> Jalali
// =====================================================

const gregorianToJalaliString = (
  dateValue
) => {
  if (!dateValue) {
    return "";
  }

  const date = new Date(dateValue);

  if (
    Number.isNaN(date.getTime())
  ) {
    return "";
  }

  const {
    year,
    month,
    day,
  } = getPersianDateParts(date);

  return [
    year,
    String(month).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join("/");
};

// =====================================================
// Jalali -> Gregorian
//
// با تقویم Persian خود Browser تاریخ متناظر را پیدا می‌کنیم.
// این روش از خطاهای تبدیل دستی جلوگیری می‌کند.
// =====================================================

const jalaliToGregorianDate = (
  jalaliValue
) => {
  const clean = normalizeDigits(
    jalaliValue
  )
    .trim()
    .replace(/-/g, "/");

  const match = clean.match(
    /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/
  );

  if (!match) {
    return null;
  }

  const jy = Number(match[1]);
  const jm = Number(match[2]);
  const jd = Number(match[3]);

  if (
    jy < 1200 ||
    jy > 1500 ||
    jm < 1 ||
    jm > 12 ||
    jd < 1 ||
    jd > 31
  ) {
    return null;
  }

  // محدودیت اولیه تعداد روزهای ماه
  if (
    jm >= 7 &&
    jm <= 11 &&
    jd > 30
  ) {
    return null;
  }

  if (
    jm === 12 &&
    jd > 30
  ) {
    return null;
  }

  // سال شمسی تقریباً از March سال jy + 621 شروع می‌شود
  const approximateGregorianYear =
    jy + 621;

  const start = new Date(
    Date.UTC(
      approximateGregorianYear,
      2,
      1
    )
  );

  // کمی بیشتر از یک سال جستجو می‌کنیم
  for (
    let offset = 0;
    offset < 400;
    offset += 1
  ) {
    const date = new Date(
      start.getTime() +
        offset *
          24 *
          60 *
          60 *
          1000
    );

    const parts =
      getPersianDateParts(date);

    if (
      parts.year === jy &&
      parts.month === jm &&
      parts.day === jd
    ) {
      return date;
    }
  }

  return null;
};

// =====================================================
// Date -> YYYY-MM-DD
// =====================================================

const dateToApiString = (date) => {
  return date
    .toISOString()
    .slice(0, 10);
};

// =====================================================
// User Profile
// =====================================================

const UserProfile = () => {
  const navigate = useNavigate();

  // =====================================================
  // Account
  // =====================================================

  const [account, setAccount] =
    useState(null);

  // =====================================================
  // Customer Information
  // =====================================================

  const [
    customerProfile,
    setCustomerProfile,
  ] = useState(
    emptyCustomerProfile
  );

  const [
    customerExists,
    setCustomerExists,
  ] = useState(false);

  // =====================================================
  // Password
  // =====================================================

  const [
    currentPassword,
    setCurrentPassword,
  ] = useState("");

  const [
    newPassword,
    setNewPassword,
  ] = useState("");

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState("");

  // =====================================================
  // States
  // =====================================================

  const [loading, setLoading] =
    useState(true);

  const [
    savingProfile,
    setSavingProfile,
  ] = useState(false);

  const [
    savingPassword,
    setSavingPassword,
  ] = useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  // =====================================================
  // Auth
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

  const userFetch = async (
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

    if (
      response.status === 401
    ) {
      logout();

      throw new Error(
        "نشست شما منقضی شده است."
      );
    }

    return response;
  };

  // =====================================================
  // Load Account
  // =====================================================

  const fetchAccount = async () => {
    const response =
      await userFetch(
        "/api/MyAccount"
      );

    const data =
      await response
        .json()
        .catch(() => null);

    if (!response.ok) {
      throw new Error(
        data?.message ||
          "دریافت اطلاعات حساب ناموفق بود."
      );
    }

    setAccount(data);
  };

  // =====================================================
  // Load Customer Profile
  // =====================================================

  const fetchCustomerProfile =
    async () => {
      const response =
        await userFetch(
          "/api/CustomerProfile/me"
        );

      const data =
        await response
          .json()
          .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "دریافت اطلاعات شخصی ناموفق بود."
        );
      }

      setCustomerExists(
        Boolean(data?.exists)
      );

      setCustomerProfile({
        firstName:
          data?.firstName ?? "",

        lastName:
          data?.lastName ?? "",

        nationalCode:
          data?.nationalCode ?? "",

        mobile:
          data?.mobile ?? "",

        phone:
          data?.phone ?? "",

        province:
          data?.province ?? "",

        city:
          data?.city ?? "",

        address:
          data?.address ?? "",

        postalCode:
          data?.postalCode ?? "",

        birthDateJalali:
          data?.birthDate
            ? gregorianToJalaliString(
                data.birthDate
              )
            : "",
      });
    };

  // =====================================================
  // Initial Load
  // =====================================================

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError("");

        await Promise.all([
          fetchAccount(),
          fetchCustomerProfile(),
        ]);
      } catch (err) {
        console.error(
          "User Profile Load Error:",
          err
        );

        setError(
          err.message ||
            "خطا در دریافت اطلاعات."
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  // =====================================================
  // Customer Input
  // =====================================================

  const handleCustomerChange = (
    event
  ) => {
    const {
      name,
      value,
    } = event.target;

    let newValue = value;

    // فیلدهایی که فقط عدد می‌گیریم
    if (
      [
        "nationalCode",
        "mobile",
        "phone",
        "postalCode",
      ].includes(name)
    ) {
      newValue =
        normalizeDigits(value)
          .replace(/\D/g, "");
    }

    setCustomerProfile(
      (prev) => ({
        ...prev,
        [name]: newValue,
      })
    );
  };

  // =====================================================
  // Save Customer Profile
  // =====================================================

  const handleSaveProfile =
    async (event) => {
      event.preventDefault();

      setError("");
      setSuccess("");

      const firstName =
        customerProfile.firstName.trim();

      const lastName =
        customerProfile.lastName.trim();

      const nationalCode =
        normalizeDigits(
          customerProfile.nationalCode
        ).trim();

      const mobile =
        normalizeDigits(
          customerProfile.mobile
        ).trim();

      const phone =
        normalizeDigits(
          customerProfile.phone
        ).trim();

      const postalCode =
        normalizeDigits(
          customerProfile.postalCode
        ).trim();

      // =================================================
      // First Name
      // =================================================

      if (!firstName) {
        setError(
          "نام را وارد کنید."
        );

        return;
      }

      // =================================================
      // Last Name
      // =================================================

      if (!lastName) {
        setError(
          "نام خانوادگی را وارد کنید."
        );

        return;
      }

      // =================================================
      // National Code
      // =================================================

      if (!nationalCode) {
        setError(
          "کد ملی را وارد کنید."
        );

        return;
      }

      if (
        nationalCode.length !==
        10
      ) {
        setError(
          "کد ملی باید دقیقاً ۱۰ رقم باشد."
        );

        return;
      }

      if (
        !isValidIranianNationalCode(
          nationalCode
        )
      ) {
        setError(
          "کد ملی واردشده معتبر نیست."
        );

        return;
      }

      // =================================================
      // Mobile
      // =================================================

      if (!mobile) {
        setError(
          "شماره موبایل را وارد کنید."
        );

        return;
      }

      if (
        !/^09\d{9}$/.test(
          mobile
        )
      ) {
        setError(
          "شماره موبایل باید ۱۱ رقم و با 09 شروع شود."
        );

        return;
      }

      // =================================================
      // Phone
      // =================================================

      if (
        phone &&
        !/^\d{8,11}$/.test(
          phone
        )
      ) {
        setError(
          "شماره تلفن واردشده معتبر نیست."
        );

        return;
      }

      // =================================================
      // Postal Code
      // =================================================

      if (!postalCode) {
        setError(
          "کد پستی را وارد کنید."
        );

        return;
      }

      if (
        !/^\d{10}$/.test(
          postalCode
        )
      ) {
        setError(
          "کد پستی باید دقیقاً ۱۰ رقم باشد."
        );

        return;
      }

      // =================================================
      // Province
      // =================================================

      if (
        !customerProfile.province.trim()
      ) {
        setError(
          "استان را وارد کنید."
        );

        return;
      }

      // =================================================
      // City
      // =================================================

      if (
        !customerProfile.city.trim()
      ) {
        setError(
          "شهر را وارد کنید."
        );

        return;
      }

      // =================================================
      // Address
      // =================================================

      if (
        !customerProfile.address.trim()
      ) {
        setError(
          "آدرس کامل را وارد کنید."
        );

        return;
      }

      // =================================================
      // Birth Date
      // =================================================

      if (
        !customerProfile
          .birthDateJalali
          .trim()
      ) {
        setError(
          "تاریخ تولد را وارد کنید."
        );

        return;
      }

      const birthDate =
        jalaliToGregorianDate(
          customerProfile
            .birthDateJalali
        );

      if (!birthDate) {
        setError(
          "تاریخ تولد شمسی معتبر نیست. مثال: ۱۳۷۹/۰۵/۲۲"
        );

        return;
      }

      const today = new Date();

      if (
        birthDate.getTime() >
        today.getTime()
      ) {
        setError(
          "تاریخ تولد نمی‌تواند در آینده باشد."
        );

        return;
      }

      // =================================================
      // Save
      // =================================================

      try {
        setSavingProfile(true);

        const payload = {
          firstName,

          lastName,

          nationalCode,

          mobile,

          phone,

          province:
            customerProfile.province.trim(),

          city:
            customerProfile.city.trim(),

          address:
            customerProfile.address.trim(),

          postalCode,

          birthDate:
            dateToApiString(
              birthDate
            ),
        };

        const response =
          await userFetch(
            "/api/CustomerProfile/me",
            {
              method: "PUT",

              body:
                JSON.stringify(
                  payload
                ),
            }
          );

        const data =
          await response
            .json()
            .catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.message ||
              "ذخیره اطلاعات ناموفق بود."
          );
        }

        setCustomerExists(true);

        setSuccess(
          customerExists
            ? "اطلاعات شخصی با موفقیت بروزرسانی شد."
            : "اطلاعات شخصی با موفقیت ثبت شد."
        );

        await fetchCustomerProfile();

        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      } catch (err) {
        console.error(
          "Save Customer Profile Error:",
          err
        );

        setError(
          err.message ||
            "خطا در ذخیره اطلاعات."
        );
      } finally {
        setSavingProfile(false);
      }
    };

  // =====================================================
  // Change Password
  // =====================================================

  const handleChangePassword =
    async (event) => {
      event.preventDefault();

      setError("");
      setSuccess("");

      if (
        !currentPassword.trim()
      ) {
        setError(
          "رمز عبور فعلی را وارد کنید."
        );

        return;
      }

      if (
        newPassword.length < 6
      ) {
        setError(
          "رمز عبور جدید باید حداقل ۶ کاراکتر باشد."
        );

        return;
      }

      if (
        newPassword !==
        confirmPassword
      ) {
        setError(
          "تکرار رمز عبور جدید مطابقت ندارد."
        );

        return;
      }

      if (
        currentPassword ===
        newPassword
      ) {
        setError(
          "رمز عبور جدید باید با رمز فعلی متفاوت باشد."
        );

        return;
      }

      try {
        setSavingPassword(true);

        const response =
          await userFetch(
            "/api/MyAccount/password",
            {
              method: "PUT",

              body:
                JSON.stringify({
                  currentPassword,
                  newPassword,
                }),
            }
          );

        const data =
          await response
            .json()
            .catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.message ||
              "تغییر رمز عبور ناموفق بود."
          );
        }

        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");

        setSuccess(
          "رمز عبور با موفقیت تغییر کرد."
        );
      } catch (err) {
        console.error(
          "Change Password Error:",
          err
        );

        setError(
          err.message ||
            "خطا در تغییر رمز عبور."
        );
      } finally {
        setSavingPassword(false);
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
          pt-24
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
            در حال دریافت اطلاعات حساب...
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
      <div className="mx-auto max-w-5xl">

        {/* =================================================
            HEADER
        ================================================= */}

        <div
          className="
            mb-8
            flex
            flex-col
            gap-4
            md:flex-row
            md:items-center
            md:justify-between
          "
        >
          <div>
            <p className="mb-2 text-[11px] tracking-[0.35em] text-white/30">
              RAKHSH KHODRO
            </p>

            <h1 className="text-2xl font-bold md:text-3xl">
              اطلاعات حساب و مشتری
            </h1>

            <p className="mt-2 text-sm text-white/35">
              اطلاعات هویتی، تماس، آدرس و امنیت حساب
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate("/user")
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

        {/* =================================================
            ERROR / SUCCESS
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
            ACCOUNT SUMMARY
        ================================================= */}

        <section
          className="
            mb-6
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
              flex
              flex-col
              gap-5
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <div>
              <p className="text-xs text-white/30">
                حساب کاربری
              </p>

              <h2 className="mt-2 text-xl font-bold">
                {account?.username ||
                  "User"}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">

              <span
                className="
                  rounded-full
                  border
                  border-blue-500/20
                  bg-blue-500/10
                  px-3
                  py-1.5
                  text-xs
                  text-blue-300
                "
              >
                {account?.role ||
                  "User"}
              </span>

              <span
                className={`
                  rounded-full
                  border
                  px-3
                  py-1.5
                  text-xs

                  ${
                    customerExists
                      ? "border-green-500/20 bg-green-500/10 text-green-300"
                      : "border-orange-500/20 bg-orange-500/10 text-orange-300"
                  }
                `}
              >
                {customerExists
                  ? "اطلاعات تکمیل شده"
                  : "اطلاعات تکمیل نشده"}
              </span>

            </div>
          </div>
        </section>

        {/* =================================================
            CUSTOMER PROFILE FORM
        ================================================= */}

        <section
          className="
            mb-6
            rounded-3xl
            border
            border-white/10
            bg-white/[0.03]
            p-5
            md:p-7
          "
        >
          <div className="mb-7">

            <h2 className="text-lg font-bold">
              اطلاعات شخصی
            </h2>

            <p className="mt-2 text-sm leading-6 text-white/30">
              اطلاعات زیر برای امور مشتریان، تحویل خودرو و خدمات بعدی استفاده می‌شود.
            </p>

          </div>

          <form
            onSubmit={
              handleSaveProfile
            }
          >

            <div
              className="
                grid
                gap-5
                md:grid-cols-2
              "
            >

              <TextField
                label="نام"
                name="firstName"
                value={
                  customerProfile.firstName
                }
                onChange={
                  handleCustomerChange
                }
                required
              />

              <TextField
                label="نام خانوادگی"
                name="lastName"
                value={
                  customerProfile.lastName
                }
                onChange={
                  handleCustomerChange
                }
                required
              />

              <TextField
                label="کد ملی"
                name="nationalCode"
                value={
                  customerProfile.nationalCode
                }
                onChange={
                  handleCustomerChange
                }
                placeholder="0123456789"
                maxLength={10}
                inputMode="numeric"
                required
              />

              <div>
                <label className={labelClass}>
                  تاریخ تولد شمسی
                  <span className="mr-1 text-red-400">
                    *
                  </span>
                </label>

                <input
                  type="text"
                  name="birthDateJalali"
                  value={
                    customerProfile.birthDateJalali
                  }
                  onChange={(
                    event
                  ) => {
                    setCustomerProfile(
                      (prev) => ({
                        ...prev,

                        birthDateJalali:
                          event.target.value,
                      })
                    );
                  }}
                  placeholder="مثال: ۱۳۷۹/۰۵/۲۲"
                  maxLength={10}
                  className={inputClass}
                />

                <p className="mt-2 text-[11px] text-white/25">
                  تاریخ را به فرمت سال/ماه/روز شمسی وارد کنید.
                </p>
              </div>

              <TextField
                label="شماره موبایل"
                name="mobile"
                value={
                  customerProfile.mobile
                }
                onChange={
                  handleCustomerChange
                }
                placeholder="09121234567"
                maxLength={11}
                inputMode="numeric"
                required
              />

              <TextField
                label="تلفن ثابت"
                name="phone"
                value={
                  customerProfile.phone
                }
                onChange={
                  handleCustomerChange
                }
                placeholder="02112345678"
                maxLength={11}
                inputMode="numeric"
              />

              <TextField
                label="استان"
                name="province"
                value={
                  customerProfile.province
                }
                onChange={
                  handleCustomerChange
                }
                required
              />

              <TextField
                label="شهر"
                name="city"
                value={
                  customerProfile.city
                }
                onChange={
                  handleCustomerChange
                }
                required
              />

              <TextField
                label="کد پستی"
                name="postalCode"
                value={
                  customerProfile.postalCode
                }
                onChange={
                  handleCustomerChange
                }
                placeholder="1234567890"
                maxLength={10}
                inputMode="numeric"
                required
              />

            </div>

            {/* Address */}

            <div className="mt-5">

              <label className={labelClass}>
                آدرس کامل

                <span className="mr-1 text-red-400">
                  *
                </span>
              </label>

              <textarea
                name="address"
                value={
                  customerProfile.address
                }
                onChange={
                  handleCustomerChange
                }
                rows={5}
                placeholder="آدرس کامل محل سکونت..."
                className={textareaClass}
              />

            </div>

            {/* Save */}

            <div
              className="
                mt-7
                flex
                flex-col
                gap-3
                border-t
                border-white/10
                pt-6
                sm:flex-row
                sm:items-center
                sm:justify-between
              "
            >
              <p className="text-xs leading-6 text-white/30">
                قبل از ذخیره، صحت اطلاعات واردشده را بررسی کنید.
              </p>

              <button
                type="submit"
                disabled={
                  savingProfile
                }
                className="
                  rounded-xl
                  bg-white
                  px-7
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
                {savingProfile
                  ? "در حال ذخیره..."
                  : customerExists
                  ? "ذخیره تغییرات"
                  : "ثبت اطلاعات"}
              </button>

            </div>

          </form>
        </section>

        {/* =================================================
            ACCOUNT INFORMATION
        ================================================= */}

        <section
          className="
            mb-6
            rounded-3xl
            border
            border-white/10
            bg-white/[0.03]
            p-5
            md:p-7
          "
        >
          <h2 className="text-lg font-bold">
            مشخصات حساب
          </h2>

          <div
            className="
              mt-6
              grid
              gap-4
              sm:grid-cols-2
            "
          >
            <InfoCard
              label="نام کاربری"
              value={
                account?.username ||
                "-"
              }
            />

            <InfoCard
              label="نقش حساب"
              value={
                account?.role ||
                "-"
              }
            />

            <InfoCard
              label="وضعیت"
              value={
                account?.isActive
                  ? "فعال"
                  : "غیرفعال"
              }
            />

            <InfoCard
              label="تاریخ ایجاد حساب"
              value={
                account?.createdAt
                  ? new Date(
                      account.createdAt
                    ).toLocaleString(
                      "fa-IR"
                    )
                  : "-"
              }
            />
          </div>
        </section>

        {/* =================================================
            PASSWORD
        ================================================= */}

        <section
          className="
            rounded-3xl
            border
            border-white/10
            bg-white/[0.03]
            p-5
            md:p-7
          "
        >
          <h2 className="text-lg font-bold">
            امنیت حساب
          </h2>

          <p className="mt-2 text-sm text-white/30">
            از این بخش می‌توانید رمز عبور حساب خود را تغییر دهید.
          </p>

          <form
            onSubmit={
              handleChangePassword
            }
            className="
              mt-6
              space-y-5
            "
          >

            <PasswordField
              label="رمز عبور فعلی"
              value={
                currentPassword
              }
              onChange={(
                event
              ) =>
                setCurrentPassword(
                  event.target.value
                )
              }
              autoComplete="current-password"
            />

            <PasswordField
              label="رمز عبور جدید"
              value={
                newPassword
              }
              onChange={(
                event
              ) =>
                setNewPassword(
                  event.target.value
                )
              }
              autoComplete="new-password"
            />

            <PasswordField
              label="تکرار رمز عبور جدید"
              value={
                confirmPassword
              }
              onChange={(
                event
              ) =>
                setConfirmPassword(
                  event.target.value
                )
              }
              autoComplete="new-password"
            />

            <button
              type="submit"
              disabled={
                savingPassword
              }
              className="
                rounded-xl
                bg-white
                px-7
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
              {savingPassword
                ? "در حال ذخیره..."
                : "تغییر رمز عبور"}
            </button>

          </form>
        </section>

      </div>
    </main>
  );
};

// =====================================================
// Text Field
// =====================================================

const TextField = ({
  label,
  name,
  value,
  onChange,
  placeholder = "",
  required = false,
  maxLength,
  inputMode,
}) => (
  <div>
    <label className={labelClass}>
      {label}

      {required && (
        <span className="mr-1 text-red-400">
          *
        </span>
      )}
    </label>

    <input
      type="text"
      name={name}
      value={value ?? ""}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      maxLength={maxLength}
      inputMode={inputMode}
      className={inputClass}
    />
  </div>
);

// =====================================================
// Password Field
// =====================================================

const PasswordField = ({
  label,
  value,
  onChange,
  autoComplete,
}) => (
  <div>
    <label className={labelClass}>
      {label}
    </label>

    <input
      type="password"
      value={value}
      onChange={onChange}
      autoComplete={
        autoComplete
      }
      className={inputClass}
    />
  </div>
);

// =====================================================
// Info Card
// =====================================================

const InfoCard = ({
  label,
  value,
}) => (
  <div
    className="
      rounded-2xl
      border
      border-white/10
      bg-white/[0.03]
      p-4
    "
  >
    <p className="text-xs text-white/30">
      {label}
    </p>

    <p className="mt-2 break-words text-sm font-medium">
      {value}
    </p>
  </div>
);

// =====================================================
// Styles
// =====================================================

const labelClass =
  "mb-2 block text-sm text-white/60";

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

const textareaClass = `
  w-full
  resize-none
  rounded-xl
  border
  border-white/10
  bg-white/[0.04]
  px-4
  py-3
  text-sm
  leading-7
  text-white
  outline-none
  transition
  placeholder:text-white/20
  focus:border-white/30
  focus:bg-white/[0.06]
`;

export default UserProfile;