import React from "react";
import { useNavigate } from "react-router-dom";

const UserDeliveryTracking = () => {
  const navigate = useNavigate();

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
              پیگیری تحویل خودرو
            </h1>

            <p className="mt-2 text-sm text-white/35">
              وضعیت مراحل سفارش و تحویل خودرو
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

        <section
          className="
            rounded-3xl
            border
            border-white/10
            bg-white/[0.03]
            p-6
            md:p-8
          "
        >
          <div
            className="
              flex
              flex-col
              items-center
              justify-center
              py-14
              text-center
            "
          >
            <div
              className="
                flex
                h-16
                w-16
                items-center
                justify-center
                rounded-2xl
                bg-white/10
                text-3xl
              "
            >
              🚚
            </div>

            <h2 className="mt-6 text-xl font-bold">
              سامانه پیگیری تحویل در حال آماده‌سازی است
            </h2>

            <p
              className="
                mt-3
                max-w-xl
                text-sm
                leading-7
                text-white/35
              "
            >
              این بخش در مرحله بعد به نرم‌افزار حسابداری و سامانه
              مدیریت سفارشات متصل می‌شود تا وضعیت واقعی خودرو،
              مدارک و زمان تحویل نمایش داده شود.
            </p>

            <div
              className="
                mt-8
                rounded-2xl
                border
                border-orange-500/20
                bg-orange-500/10
                px-5
                py-3
                text-sm
                text-orange-300
              "
            >
              اتصال به سامانه حسابداری هنوز فعال نشده است.
            </div>
          </div>
        </section>

      </div>
    </main>
  );
};

export default UserDeliveryTracking;