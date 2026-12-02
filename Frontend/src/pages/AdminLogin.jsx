import React, {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

// =====================================================
// API
// =====================================================

const API_URL =
  import.meta.env.VITE_API_URL ||
  (
    window.location.hostname === "localhost"
      ? "http://localhost:5272"
      : "https://api.rakhshkhodropars.com"
  );

// =====================================================
// Login
// =====================================================

const AdminLogin = () => {
  const navigate =
    useNavigate();

  const [
    username,
    setUsername,
  ] = useState("");

  const [
    password,
    setPassword,
  ] = useState("");

  const [
    showPassword,
    setShowPassword,
  ] = useState(false);

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  const [
    captchaId,
    setCaptchaId,
  ] = useState("");

  const [
    captchaCode,
    setCaptchaCode,
  ] = useState("");

  const [
    captchaImage,
    setCaptchaImage,
  ] = useState("");

  const [
    captchaLoading,
    setCaptchaLoading,
  ] = useState(false);

  // =====================================================
  // Captcha
  // =====================================================

  const loadCaptcha = async () => {
    try {
      setCaptchaLoading(true);

      const response =
        await fetch(
          `${API_URL}/api/Auth/captcha`,
          {
            cache: "no-store",
          }
        );

      const data =
        await response
          .json()
          .catch(
            () => null
          );

      if (
        !response.ok ||
        !data?.captchaId ||
        !data?.imageDataUrl
      ) {
        throw new Error(
          data?.message ||
            "دریافت کد امنیتی انجام نشد."
        );
      }

      setCaptchaId(
        data.captchaId
      );

      setCaptchaImage(
        data.imageDataUrl
      );

      setCaptchaCode("");
    } catch (err) {
      console.error(
        "Captcha Error:",
        err
      );

      setCaptchaId("");
      setCaptchaImage("");

      setError(
        err?.message ||
          "خطا در دریافت کد امنیتی."
      );
    } finally {
      setCaptchaLoading(false);
    }
  };

  useEffect(() => {
    loadCaptcha();
  }, []);

  // =====================================================
  // Already Logged In
  // =====================================================

  useEffect(() => {
    const token =
      localStorage.getItem(
        "adminToken"
      );

    const role =
      localStorage.getItem(
        "adminRole"
      );

    if (!token) {
      return;
    }

    if (role === "Admin") {
      navigate(
        "/admin",
        {
          replace: true,
        }
      );

      return;
    }

    if (role === "User") {
      navigate(
        "/user",
        {
          replace: true,
        }
      );
    }
  }, [
    navigate,
  ]);

  // =====================================================
  // Login
  // =====================================================

  const handleSubmit =
    async (
      event
    ) => {
      event.preventDefault();

      setError("");

      const cleanUsername =
        username.trim();

      if (
        !cleanUsername ||
        !password.trim() ||
        !captchaId ||
        !captchaCode.trim()
      ) {
        setError(
          "نام کاربری، رمز عبور و کد امنیتی را وارد کنید."
        );

        return;
      }

      try {
        setLoading(
          true
        );

        const response =
          await fetch(
            `${API_URL}/api/Auth/login`,
            {
              method:
                "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body:
                JSON.stringify({
                  username:
                    cleanUsername,

                  password:
                    password,

                  captchaId:
                    captchaId,

                  captchaCode:
                    captchaCode.trim(),
                }),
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
              "نام کاربری یا رمز عبور اشتباه است."
          );
        }

        if (
          !data?.token
        ) {
          throw new Error(
            "توکن ورود از سرور دریافت نشد."
          );
        }

        if (
          !data?.role
        ) {
          throw new Error(
            "سطح دسترسی کاربر از سرور دریافت نشد."
          );
        }

        // =============================================
        // Save Login Data
        // =============================================

        localStorage.setItem(
          "adminToken",
          data.token
        );

        localStorage.setItem(
          "adminUsername",
          data.username ||
            cleanUsername
        );

        localStorage.setItem(
          "adminRole",
          data.role
        );

        // =============================================
        // Redirect By Role
        // =============================================

        if (
          data.role ===
          "Admin"
        ) {
          navigate(
            "/admin",
            {
              replace: true,
            }
          );

          return;
        }

        if (
          data.role ===
          "User"
        ) {
          navigate(
            "/user",
            {
              replace: true,
            }
          );

          return;
        }

        // Unknown role

        localStorage.removeItem(
          "adminToken"
        );

        localStorage.removeItem(
          "adminUsername"
        );

        localStorage.removeItem(
          "adminRole"
        );

        throw new Error(
          "سطح دسترسی این حساب معتبر نیست."
        );
      } catch (
        err
      ) {
        console.error(
          "Login Error:",
          err
        );

        setError(
          err?.message ||
            "خطایی هنگام ورود رخ داد."
        );

        await loadCaptcha();
      } finally {
        setLoading(
          false
        );
      }
    };

  // =====================================================
  // UI
  // =====================================================

  return (
    <main
      dir="rtl"
      className="
        relative
        flex
        min-h-screen
        items-center
        justify-center
        overflow-hidden
        bg-[#050505]
        px-4
        pb-10
        pt-28
        text-white
      "
    >
      {/* =============================================
          Background
      ============================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          overflow-hidden
        "
      >
        <div
          className="
            absolute
            right-[-180px]
            top-[15%]
            h-[420px]
            w-[420px]
            rounded-full
            bg-white/[0.035]
            blur-[110px]
          "
        />

        <div
          className="
            absolute
            bottom-[-180px]
            left-[-160px]
            h-[420px]
            w-[420px]
            rounded-full
            bg-white/[0.025]
            blur-[120px]
          "
        />

        <div
          className="
            absolute
            left-1/2
            top-0
            h-px
            w-[80%]
            -translate-x-1/2
            bg-gradient-to-r
            from-transparent
            via-white/10
            to-transparent
          "
        />
      </div>

      {/* =============================================
          Content
      ============================================= */}

      <div
        className="
          relative
          z-10
          w-full
          max-w-md
        "
      >
        {/* Logo / Title */}

        <div
          className="
            mb-8
            text-center
          "
        >
          <button
            type="button"
            onClick={() =>
              navigate("/")
            }
            className="
              mx-auto
              mb-6
              block
              rounded-2xl
              outline-none
              transition
              focus-visible:ring-1
              focus-visible:ring-white/30
            "
            aria-label="بازگشت به صفحه اصلی"
          >
            <img
              src="/logotow.png"
              alt="رخش خودرو"
              className="
                mx-auto
                h-auto
                w-32
                object-contain
                opacity-90
                sm:w-36
              "
            />
          </button>

          <p
            className="
              mb-3
              text-[10px]
              tracking-[0.32em]
              text-white/25
            "
          >
            RAKHSH KHODRO PARS
          </p>

          <h1
            className="
              text-2xl
              font-bold
              md:text-3xl
            "
          >
            ورود به حساب کاربری
          </h1>

          <p
            className="
              mt-3
              text-sm
              leading-7
              text-white/40
            "
          >
            برای ورود به پنل، اطلاعات حساب خود را وارد کنید.
          </p>
        </div>

        {/* =============================================
            Glass Card
        ============================================= */}

        <div
          className="
            rounded-[30px]
            border
            border-white/[0.09]
            bg-white/[0.045]
            p-5
            shadow-2xl
            shadow-black/30
            backdrop-blur-2xl
            sm:p-7
          "
        >
          <form
            onSubmit={
              handleSubmit
            }
            className="
              space-y-5
            "
          >
            {/* Username */}

            <div>
              <label
                htmlFor="username"
                className="
                  mb-2
                  block
                  text-xs
                  text-white/50
                "
              >
                نام کاربری
              </label>

              <input
                id="username"
                type="text"
                value={
                  username
                }
                onChange={(
                  event
                ) => {
                  setUsername(
                    event.target
                      .value
                  );

                  if (error) {
                    setError("");
                  }
                }}
                autoComplete="username"
                disabled={
                  loading
                }
                placeholder="نام کاربری"
                autoFocus
                className="
                  h-14
                  w-full
                  rounded-[18px]
                  border
                  border-white/[0.08]
                  bg-black/25
                  px-4
                  text-sm
                  text-white
                  outline-none
                  transition
                  placeholder:text-white/20
                  focus:border-white/20
                  focus:bg-black/35
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              />
            </div>

            {/* Password */}

            <div>
              <label
                htmlFor="password"
                className="
                  mb-2
                  block
                  text-xs
                  text-white/50
                "
              >
                رمز عبور
              </label>

              <div
                className="
                  relative
                "
              >
                <input
                  id="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={
                    password
                  }
                  onChange={(
                    event
                  ) => {
                    setPassword(
                      event.target
                        .value
                    );

                    if (error) {
                      setError("");
                    }
                  }}
                  autoComplete="current-password"
                  disabled={
                    loading
                  }
                  placeholder="رمز عبور"
                  className="
                    h-14
                    w-full
                    rounded-[18px]
                    border
                    border-white/[0.08]
                    bg-black/25
                    py-0
                    pl-14
                    pr-4
                    text-sm
                    text-white
                    outline-none
                    transition
                    placeholder:text-white/20
                    focus:border-white/20
                    focus:bg-black/35
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      (prev) =>
                        !prev
                    )
                  }
                  disabled={
                    loading
                  }
                  aria-label={
                    showPassword
                      ? "مخفی کردن رمز عبور"
                      : "نمایش رمز عبور"
                  }
                  className="
                    absolute
                    left-2
                    top-1/2
                    flex
                    h-10
                    w-10
                    -translate-y-1/2
                    items-center
                    justify-center
                    rounded-xl
                    text-white/35
                    transition
                    hover:bg-white/[0.06]
                    hover:text-white/70
                    disabled:opacity-40
                  "
                >
                  {showPassword ? (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-5 w-5"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 3L21 21"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />

                      <path
                        d="M10.6 10.65A2 2 0 0013.35 13.4"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />

                      <path
                        d="M9.88 4.24A10.1 10.1 0 0112 4c5.5 0 9 5 9 5a15.8 15.8 0 01-3.1 3.7M6.6 6.6C4.35 8.1 3 10 3 10s3.5 5 9 5c1 0 1.94-.16 2.8-.44"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-5 w-5"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 12s3.5-5 9-5 9 5 9 5-3.5 5-9 5-9-5-9-5Z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      <circle
                        cx="12"
                        cy="12"
                        r="2.25"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Captcha */}

            <div>
              <div
                className="
                  mb-2
                  flex
                  items-center
                  justify-between
                  gap-3
                "
              >
                <label
                  htmlFor="captchaCode"
                  className="
                    block
                    text-xs
                    text-white/50
                  "
                >
                  کد امنیتی
                </label>

                <button
                  type="button"
                  onClick={loadCaptcha}
                  disabled={
                    loading ||
                    captchaLoading
                  }
                  className="
                    text-[11px]
                    text-white/35
                    transition
                    hover:text-white/70
                    disabled:opacity-40
                  "
                >
                  دریافت کد جدید
                </button>
              </div>

              <div
                className="
                  grid
                  grid-cols-[1fr_122px]
                  gap-3
                "
              >
                <input
                  id="captchaCode"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={5}
                  value={captchaCode}
                  onChange={(event) => {
                    setCaptchaCode(
                      event.target.value
                        .replace(/\D/g, "")
                        .slice(0, 5)
                    );

                    if (error) {
                      setError("");
                    }
                  }}
                  disabled={
                    loading ||
                    captchaLoading
                  }
                  placeholder="کد ۵ رقمی"
                  className="
                    h-14
                    w-full
                    rounded-[18px]
                    border
                    border-white/[0.08]
                    bg-black/25
                    px-4
                    text-center
                    text-base
                    tracking-[0.28em]
                    text-white
                    outline-none
                    transition
                    placeholder:text-sm
                    placeholder:tracking-normal
                    placeholder:text-white/20
                    focus:border-white/20
                    focus:bg-black/35
                    disabled:opacity-50
                  "
                />

                <button
                  type="button"
                  onClick={loadCaptcha}
                  disabled={
                    loading ||
                    captchaLoading
                  }
                  title="تغییر کد امنیتی"
                  className="
                    flex
                    h-14
                    items-center
                    justify-center
                    overflow-hidden
                    rounded-[18px]
                    border
                    border-white/[0.08]
                    bg-white/[0.05]
                    p-1.5
                    transition
                    hover:bg-white/[0.08]
                    disabled:opacity-50
                  "
                >
                  {captchaLoading ? (
                    <span
                      className="
                        h-5
                        w-5
                        animate-spin
                        rounded-full
                        border-2
                        border-white/20
                        border-t-white/70
                      "
                    />
                  ) : captchaImage ? (
                    <img
                      src={captchaImage}
                      alt="کد امنیتی"
                      className="
                        h-full
                        w-full
                        rounded-xl
                        object-cover
                      "
                    />
                  ) : (
                    <span
                      className="
                        text-[10px]
                        text-white/30
                      "
                    >
                      تازه‌سازی
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Error */}

            {error && (
              <div
                role="alert"
                className="
                  rounded-2xl
                  border
                  border-red-500/20
                  bg-red-500/[0.07]
                  px-4
                  py-3.5
                  text-xs
                  leading-6
                  text-red-300
                "
              >
                {error}
              </div>
            )}

            {/* Submit */}

            <button
              type="submit"
              disabled={
                loading
              }
              className="
                relative
                flex
                h-14
                w-full
                items-center
                justify-center
                overflow-hidden
                rounded-[18px]
                bg-white
                px-5
                text-sm
                font-semibold
                text-black
                transition
                duration-300
                hover:bg-white/90
                active:scale-[0.99]
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              {loading ? (
                <span
                  className="
                    flex
                    items-center
                    gap-3
                  "
                >
                  <span
                    className="
                      h-4
                      w-4
                      animate-spin
                      rounded-full
                      border-2
                      border-black/20
                      border-t-black
                    "
                  />

                  در حال ورود...
                </span>
              ) : (
                <span
                  className="
                    flex
                    items-center
                    gap-2
                  "
                >
                  ورود

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12H19M14 7L19 12L14 17"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              )}
            </button>
          </form>

          {/* Bottom */}

          <div
            className="
              mt-6
              border-t
              border-white/[0.07]
              pt-5
              text-center
            "
          >
            <button
              type="button"
              onClick={() =>
                navigate("/")
              }
              className="
                text-xs
                text-white/35
                transition
                hover:text-white/70
              "
            >
              بازگشت به سایت
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default AdminLogin;