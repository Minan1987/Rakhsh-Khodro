import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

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

const AdminVehicles = () => {
  const navigate = useNavigate();

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================================
  // دریافت خودروها
  // =====================================================

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/Vehicle?_=${Date.now()}`,
        {
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error(
          "دریافت خودروها با خطا مواجه شد."
        );
      }

      const data = await response.json();

      setVehicles(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(
        "Admin Vehicles Error:",
        err
      );

      setError(
        err.message ||
          "خطا در دریافت اطلاعات خودروها."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // Initial Fetch
  // =====================================================

  useEffect(() => {
    fetchVehicles();
  }, []);

  // =====================================================
  // Logout
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUsername");
    localStorage.removeItem("adminRole");

    navigate("/admin/login");
  };

  // =====================================================
  // Delete
  // =====================================================

  const handleDelete = async (id, name) => {
    const confirmed = window.confirm(
      `آیا از حذف خودرو «${name}» مطمئن هستید؟`
    );

    if (!confirmed) {
      return;
    }

    const token = localStorage.getItem(
      "adminToken"
    );

    if (!token) {
      navigate("/admin/login");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/Vehicle/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (response.status === 403) {
        alert(
          "شما دسترسی لازم برای حذف خودرو را ندارید."
        );
        return;
      }

      const data = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "حذف خودرو با خطا مواجه شد."
        );
      }

      setVehicles((prevVehicles) =>
        prevVehicles.filter(
          (vehicle) => vehicle.id !== id
        )
      );

      alert("خودرو با موفقیت حذف شد.");
    } catch (err) {
      console.error(
        "Delete Vehicle Error:",
        err
      );

      alert(
        err.message ||
          "خطایی هنگام حذف خودرو رخ داد."
      );
    }
  };

  // =====================================================
  // Loading
  // =====================================================

  if (loading) {
    return (
      <div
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
          <img
            src="/logotow.png"
            alt="رخش خودرو"
            className="
              mx-auto
              mb-6
              w-28
              opacity-80
            "
          />

          <div className="text-white/60">
            در حال دریافت خودروها...
          </div>
        </div>
      </div>
    );
  }

  // =====================================================
  // Error
  // =====================================================

  if (error) {
    return (
      <div
        dir="rtl"
        className="
          flex
          min-h-screen
          items-center
          justify-center
          bg-[#050505]
          px-5
          text-white
        "
      >
        <div className="w-full max-w-md text-center">
          <div className="mb-5 text-4xl">
            ⚠️
          </div>

          <h2 className="mb-3 text-xl font-bold">
            خطا در دریافت خودروها
          </h2>

          <p className="mb-6 text-sm text-white/40">
            {error}
          </p>

          <button
            type="button"
            onClick={fetchVehicles}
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
            "
          >
            تلاش مجدد
          </button>
        </div>
      </div>
    );
  }

  // =====================================================
  // Main
  // =====================================================

  return (
    <div
  dir="rtl"
  className="
    min-h-screen
    bg-[#050505]
    pt-[68px]
    text-white
  "
>
      {/* =================================================
          HEADER
      ================================================= */}

      <header
  className="
    sticky
    top-[68px]
    z-40
    border-b
    border-white/10
    bg-black/70
    backdrop-blur-xl
  "
>
        <div
          className="
            mx-auto
            flex
            max-w-7xl
            items-center
            justify-between
            gap-4
            px-5
            py-4
          "
        >
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() =>
                navigate("/admin")
              }
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-xl
                border
                border-white/10
                bg-white/[0.04]
                text-lg
                transition
                hover:bg-white/10
              "
              title="بازگشت به داشبورد"
            >
              →
            </button>

            <div>
              <h1 className="text-lg font-bold">
                مدیریت خودروها
              </h1>

              <p className="text-xs text-white/30">
                RAKHSH KHODRO ADMIN
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="
              rounded-xl
              border
              border-red-500/20
              bg-red-500/10
              px-4
              py-2
              text-sm
              text-red-300
              transition
              hover:bg-red-500/20
            "
          >
            خروج
          </button>
        </div>
      </header>

      {/* =================================================
          CONTENT
      ================================================= */}

      <main className="mx-auto max-w-7xl px-5 py-8">
        {/* Header */}

        <div
          className="
            mb-8
            flex
            flex-col
            gap-4
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
          <div>
            <p className="mb-2 text-sm text-white/40">
              مدیریت محتوای سایت
            </p>

            <h2 className="text-2xl font-bold md:text-3xl">
              خودروها
            </h2>

            <p className="mt-2 text-sm text-white/30">
              {vehicles.length} خودرو در سیستم ثبت شده
              است.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate("/admin/vehicles/new")
            }
            className="
              rounded-2xl
              bg-white
              px-6
              py-3.5
              text-sm
              font-semibold
              text-black
              transition-all
              duration-300
              hover:scale-[1.02]
              hover:bg-white/90
            "
          >
            + افزودن خودرو
          </button>
        </div>

        {/* =================================================
            EMPTY
        ================================================= */}

        {vehicles.length === 0 ? (
          <div
            className="
              rounded-3xl
              border
              border-white/10
              bg-white/[0.03]
              p-12
              text-center
            "
          >
            <div className="mb-4 text-5xl">
              🚗
            </div>

            <h3 className="mb-2 text-lg font-bold">
              خودرویی وجود ندارد
            </h3>

            <p className="mb-6 text-sm text-white/30">
              هنوز هیچ خودرویی در دیتابیس ثبت نشده است.
            </p>

            <button
              type="button"
              onClick={() =>
                navigate("/admin/vehicles/new")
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
              "
            >
              + افزودن اولین خودرو
            </button>
          </div>
        ) : (
          /* =================================================
             VEHICLE GRID
          ================================================= */

          <div
            className="
              grid
              grid-cols-1
              gap-5
              md:grid-cols-2
              xl:grid-cols-3
            "
          >
            {vehicles.map((vehicle) => {
              const imageUrl = getMediaUrl(
                vehicle.image
              );

              return (
                <article
                  key={vehicle.id}
                  className="
                    group
                    overflow-hidden
                    rounded-3xl
                    border
                    border-white/10
                    bg-white/[0.035]
                    transition-all
                    duration-300
                    hover:-translate-y-1
                    hover:border-white/20
                    hover:bg-white/[0.05]
                  "
                >
                  {/* IMAGE */}

                  <div
                    className="
                      relative
                      aspect-[16/9]
                      overflow-hidden
                      bg-[#0a0a0a]
                    "
                  >
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={vehicle.name}
                        className="
                          h-full
                          w-full
                          object-cover
                          transition-transform
                          duration-500
                          group-hover:scale-105
                        "
                        onError={(event) => {
                          console.error(
                            "Admin vehicle image failed:",
                            imageUrl
                          );

                          event.currentTarget.style.display =
                            "none";

                          const fallback =
                            event.currentTarget.parentElement?.querySelector(
                              "[data-image-fallback]"
                            );

                          if (fallback) {
                            fallback.classList.remove(
                              "hidden"
                            );
                          }
                        }}
                      />
                    ) : null}

                    <div
                      data-image-fallback
                      className={`
                        absolute
                        inset-0
                        flex
                        items-center
                        justify-center
                        bg-black
                        text-5xl
                        ${
                          imageUrl
                            ? "hidden"
                            : ""
                        }
                      `}
                    >
                      🚗
                    </div>

                    {/* ID */}

                    <div
                      className="
                        absolute
                        right-3
                        top-3
                        rounded-full
                        border
                        border-white/10
                        bg-black/60
                        px-3
                        py-1
                        text-xs
                        text-white/70
                        backdrop-blur-md
                      "
                    >
                      #{vehicle.id}
                    </div>

                    {/* BRAND */}

                    <div
                      className="
                        absolute
                        left-3
                        top-3
                        rounded-full
                        border
                        border-white/10
                        bg-black/60
                        px-3
                        py-1
                        text-xs
                        text-white/70
                        backdrop-blur-md
                      "
                    >
                      {vehicle.brand}
                    </div>
                  </div>

                  {/* INFO */}

                  <div className="p-5">
                    <h3 className="mb-1 text-lg font-bold">
                      {vehicle.name}
                    </h3>

                    <p className="mb-5 text-sm text-white/30">
                      {vehicle.price ||
                        "قیمت ثبت نشده"}
                    </p>

                    {/* Specs */}

                    <div
                      className="
                        mb-5
                        grid
                        grid-cols-2
                        gap-2
                      "
                    >
                      <Spec
                        label="موتور"
                        value={
                          vehicle.engine
                        }
                      />

                      <Spec
                        label="گیربکس"
                        value={
                          vehicle.transmission
                        }
                      />

                      <Spec
                        label="مصرف"
                        value={
                          vehicle.fuelConsumption
                        }
                      />

                      <Spec
                        label="صندلی"
                        value={vehicle.seats}
                      />
                    </div>

                    {/* Media count */}

                    <div
                      className="
                        mb-5
                        grid
                        grid-cols-3
                        gap-2
                      "
                    >
                      <MediaCount
                        icon="🖼️"
                        label="گالری"
                        value={
                          vehicle.galleryImages
                            ?.length || 0
                        }
                      />

                      <MediaCount
                        icon="🎬"
                        label="ویدیو"
                        value={
                          vehicle.videos
                            ?.length || 0
                        }
                      />

                      <MediaCount
                        icon="⚙️"
                        label="ویژگی"
                        value={
                          vehicle.features
                            ?.length || 0
                        }
                      />
                    </div>

                    {/* Actions */}

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/admin/vehicles/edit/${vehicle.id}`
                          )
                        }
                        className="
                          flex-1
                          rounded-xl
                          border
                          border-white/10
                          bg-white/[0.05]
                          px-4
                          py-3
                          text-sm
                          text-white/80
                          transition
                          hover:bg-white/10
                          hover:text-white
                        "
                      >
                        ویرایش
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleDelete(
                            vehicle.id,
                            vehicle.name
                          )
                        }
                        className="
                          rounded-xl
                          border
                          border-red-500/20
                          bg-red-500/10
                          px-4
                          py-3
                          text-sm
                          text-red-300
                          transition
                          hover:bg-red-500/20
                        "
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

// =====================================================
// Components
// =====================================================

const Spec = ({ label, value }) => {
  return (
    <div className="rounded-xl bg-white/[0.04] p-3">
      <p className="text-[11px] text-white/25">
        {label}
      </p>

      <p className="mt-1 truncate text-xs text-white/70">
        {value || "-"}
      </p>
    </div>
  );
};

const MediaCount = ({
  icon,
  label,
  value,
}) => {
  return (
    <div className="rounded-xl bg-white/[0.04] p-3 text-center">
      <div className="text-sm">
        {icon}
      </div>

      <p className="mt-1 text-[10px] text-white/30">
        {label}
      </p>

      <p className="mt-1 text-xs font-semibold text-white/70">
        {value}
      </p>
    </div>
  );
};

export default AdminVehicles;