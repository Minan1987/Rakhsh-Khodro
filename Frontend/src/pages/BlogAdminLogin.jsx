import React, {
  useEffect,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../services/blogApi";

const BlogAdminLogin = () => {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [captchaId, setCaptchaId] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaImage, setCaptchaImage] = useState("");
  const [captchaLoading, setCaptchaLoading] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadCaptcha = async () => {
    try {
      setCaptchaLoading(true);

      const response = await fetch(
        `${API_URL}/api/Auth/captcha`,
        { cache: "no-store" }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.captchaId || !data?.imageDataUrl) {
        throw new Error(
          data?.message || "دریافت کد امنیتی انجام نشد."
        );
      }

      setCaptchaId(data.captchaId);
      setCaptchaImage(data.imageDataUrl);
      setCaptchaCode("");
    } catch (err) {
      setError(
        err?.message || "خطا در دریافت کد امنیتی."
      );
    } finally {
      setCaptchaLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("blogAdminToken");
    const role = localStorage.getItem("blogAdminRole");

    if (
      token &&
      (role === "Admin" || role === "BlogEditor")
    ) {
      navigate("/blog-admin", { replace: true });
      return;
    }

    loadCaptcha();
  }, [navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (
      !username.trim() ||
      !password ||
      !captchaId ||
      !captchaCode.trim()
    ) {
      setError("تمام فیلدها را کامل کنید.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/Auth/blog-login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: username.trim(),
            password,
            captchaId,
            captchaCode: captchaCode.trim(),
          }),
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message || "ورود انجام نشد."
        );
      }

      if (
        !data?.token ||
        !(data.role === "Admin" || data.role === "BlogEditor")
      ) {
        throw new Error(
          "دسترسی این حساب به پنل وبلاگ معتبر نیست."
        );
      }

      localStorage.setItem("blogAdminToken", data.token);
      localStorage.setItem(
        "blogAdminUsername",
        data.username || username.trim()
      );
      localStorage.setItem("blogAdminRole", data.role);

      navigate("/blog-admin", {
        replace: true,
      });
    } catch (err) {
      setError(
        err?.message || "خطایی هنگام ورود رخ داد."
      );

      await loadCaptcha();
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      dir="rtl"
      className="
        relative flex min-h-screen items-center justify-center
        overflow-hidden bg-[#050505] px-4 py-12 text-white
      "
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute right-[-160px] top-[12%] h-[430px] w-[430px] rounded-full bg-white/[0.035] blur-[120px]" />
        <div className="absolute bottom-[-160px] left-[-140px] h-[430px] w-[430px] rounded-full bg-white/[0.025] blur-[130px]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-7 text-center">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="mx-auto mb-6 block"
          >
            <img
              src="/rakhsh-logo.svg"
              alt="رخش خودرو پارس"
              className="mx-auto h-auto w-36 opacity-90"
            />
          </button>

          <p className="text-[10px] tracking-[0.3em] text-white/25">
            RAKHSH CONTENT CENTER
          </p>

          <h1 className="mt-3 text-2xl font-bold">
            مدیریت وبلاگ
          </h1>

          <p className="mt-3 text-sm leading-7 text-white/35">
            ورود مدیر یا ویرایشگر محتوای رخش خودرو
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="
            space-y-5 rounded-[30px] border border-white/[0.09]
            bg-white/[0.045] p-5 shadow-2xl shadow-black/30
            backdrop-blur-2xl sm:p-7
          "
        >
          <Field label="نام کاربری">
            <input
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              className={inputClass}
              placeholder="نام کاربری"
              autoFocus
            />
          </Field>

          <Field label="رمز عبور">
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className={`${inputClass} pl-14`}
                placeholder="رمز عبور"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="
                  absolute left-2 top-1/2 -translate-y-1/2
                  rounded-xl px-3 py-2 text-xs text-white/35
                  hover:bg-white/[0.06]
                "
              >
                {showPassword ? "مخفی" : "نمایش"}
              </button>
            </div>
          </Field>

          <Field label="کد امنیتی">
            <div className="grid grid-cols-[1fr_122px] gap-3">
              <input
                type="text"
                inputMode="numeric"
                maxLength={5}
                autoComplete="off"
                value={captchaCode}
                onChange={(e) =>
                  setCaptchaCode(
                    e.target.value.replace(/\D/g, "").slice(0, 5)
                  )
                }
                disabled={loading || captchaLoading}
                className={`${inputClass} text-center tracking-[0.25em]`}
                placeholder="کد ۵ رقمی"
              />

              <button
                type="button"
                onClick={loadCaptcha}
                disabled={loading || captchaLoading}
                className="
                  flex h-14 items-center justify-center overflow-hidden
                  rounded-[18px] border border-white/[0.08]
                  bg-white/[0.05] p-1.5
                "
              >
                {captchaLoading ? (
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white/80" />
                ) : captchaImage ? (
                  <img
                    src={captchaImage}
                    alt="کد امنیتی"
                    className="h-full w-full rounded-xl object-cover"
                  />
                ) : (
                  <span className="text-[10px] text-white/30">
                    تازه‌سازی
                  </span>
                )}
              </button>
            </div>
          </Field>

          {error && (
            <div
              role="alert"
              className="
                rounded-2xl border border-red-500/20
                bg-red-500/[0.07] px-4 py-3 text-xs
                leading-6 text-red-300
              "
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || captchaLoading}
            className="
              flex h-14 w-full items-center justify-center rounded-[18px]
              bg-white text-sm font-semibold text-black transition
              hover:bg-white/90 disabled:opacity-50
            "
          >
            {loading ? "در حال ورود..." : "ورود به پنل وبلاگ"}
          </button>

          <button
            type="button"
            onClick={loadCaptcha}
            className="
              w-full text-center text-[11px] text-white/25
              transition hover:text-white/60
            "
          >
            کد ناخواناست؟ دریافت کد جدید
          </button>
        </form>
      </div>
    </main>
  );
};

const Field = ({ label, children }) => (
  <label className="block">
    <span className="mb-2 block text-xs text-white/50">
      {label}
    </span>
    {children}
  </label>
);

const inputClass = `
  h-14 w-full rounded-[18px] border border-white/[0.08]
  bg-black/25 px-4 text-sm text-white outline-none transition
  placeholder:text-white/20 focus:border-white/20 focus:bg-black/35
  disabled:opacity-50
`;

export default BlogAdminLogin;
