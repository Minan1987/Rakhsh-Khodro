import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

// =====================================================
// Empty Objects
// =====================================================

const emptyVehicle = {
  name: "",
  brand: "BYD",
  image: "",
  catalogUrl: "",
  price: "",
  engine: "",
  transmission: "",
  fuelConsumption: "",
  acceleration: "",
  seats: "",
  warranty: "",
  galleryImages: [],
  videos: [],
  features: [],
};

// =====================================================
// URL Helper
// =====================================================

const getMediaUrl = (path) => {
  if (!path) {
    return "";
  }

  if (
    path.startsWith("http://") ||
    path.startsWith("https://")
  ) {
    return path;
  }

  return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
};

// =====================================================
// Safe Response Reader
// =====================================================

const readResponse = async (response) => {
  const text = await response.text();

  if (!text || !text.trim()) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return {
      message: text,
    };
  }
};

// =====================================================
// Component
// =====================================================

const AdminVehicleForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const isEditMode = Boolean(id);

  const [vehicle, setVehicle] =
    useState(emptyVehicle);

  const [loading, setLoading] =
    useState(isEditMode);

  const [saving, setSaving] =
    useState(false);

  const [
    uploadingMainImage,
    setUploadingMainImage,
  ] = useState(false);

  const [
    uploadingGallery,
    setUploadingGallery,
  ] = useState(false);

  const [
    uploadingVideo,
    setUploadingVideo,
  ] = useState(false);

  const [
    uploadingCatalog,
    setUploadingCatalog,
  ] = useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  // =====================================================
  // Token
  // =====================================================

  const getToken = () => {
    const token =
      localStorage.getItem("adminToken");

    if (!token) {
      navigate("/admin/login");
      return null;
    }

    return token;
  };

  // =====================================================
  // Logout
  // =====================================================

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem(
      "adminUsername"
    );
    localStorage.removeItem("adminRole");

    navigate("/admin/login");
  };

  // =====================================================
  // Fetch Vehicle
  // =====================================================

  useEffect(() => {
    if (!isEditMode) {
      setLoading(false);
      return;
    }

    const fetchVehicle = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/Vehicle/${id}?_=${Date.now()}`,
          {
            cache: "no-store",
          }
        );

        const data =
          await readResponse(response);

        if (!response.ok) {
          throw new Error(
            data?.message ||
              "دریافت اطلاعات خودرو ناموفق بود."
          );
        }

        if (!data) {
          throw new Error(
            "سرور اطلاعات خودرو را برنگرداند."
          );
        }

        setVehicle({
          name: data.name ?? "",
          brand: data.brand ?? "",
          image: data.image ?? "",
          catalogUrl:
            data.catalogUrl ?? "",
          price: data.price ?? "",
          engine: data.engine ?? "",
          transmission:
            data.transmission ?? "",
          fuelConsumption:
            data.fuelConsumption ?? "",
          acceleration:
            data.acceleration ?? "",
          seats: data.seats ?? "",
          warranty: data.warranty ?? "",

          galleryImages: Array.isArray(
            data.galleryImages
          )
            ? data.galleryImages.map(
                (item) => ({
                  imageUrl:
                    item.imageUrl ?? "",
                })
              )
            : [],

          videos: Array.isArray(
            data.videos
          )
            ? data.videos.map((item) => ({
                videoId:
                  item.videoId ?? "",
                title:
                  item.title ?? "",
                thumbnail:
                  item.thumbnail ?? "",
                url: item.url ?? "",
              }))
            : [],

          features: Array.isArray(
            data.features
          )
            ? data.features.map((item) => ({
                icon: item.icon ?? "",
                title:
                  item.title ?? "",
                desc: item.desc ?? "",
              }))
            : [],
        });
      } catch (err) {
        console.error(
          "Fetch Vehicle Error:",
          err
        );

        setError(
          err.message ||
            "خطا در دریافت اطلاعات خودرو."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchVehicle();
  }, [id, isEditMode]);

  // =====================================================
  // Main Inputs
  // =====================================================

  const handleChange = (event) => {
    const {
      name,
      value,
    } = event.target;

    setVehicle((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================================
  // Main Image Upload
  // =====================================================

  const handleMainImageUpload = async (
    event
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError(
        "فقط فایل تصویری مجاز است."
      );
      event.target.value = "";
      return;
    }

    if (
      file.size >
      20 * 1024 * 1024
    ) {
      setError(
        "حجم تصویر نباید بیشتر از ۲۰ مگابایت باشد."
      );
      event.target.value = "";
      return;
    }

    try {
      setUploadingMainImage(true);
      setError("");
      setSuccess("");

      const token = getToken();

      if (!token) {
        return;
      }

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `${API_URL}/api/Upload/image`,
        {
          method: "POST",
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data =
        await readResponse(response);

      if (response.status === 401) {
        logout();
        return;
      }

      if (response.status === 403) {
        throw new Error(
          "شما دسترسی لازم برای آپلود فایل را ندارید."
        );
      }

      if (!response.ok) {
        throw new Error(
          data?.message ||
            `آپلود تصویر ناموفق بود. کد: ${response.status}`
        );
      }

      if (!data?.url) {
        throw new Error(
          "سرور مسیر تصویر آپلودشده را برنگرداند."
        );
      }

      setVehicle((prev) => ({
        ...prev,
        image: data.url,
      }));

      setSuccess(
        "تصویر اصلی با موفقیت آپلود شد."
      );
    } catch (err) {
      console.error(
        "Main Image Upload Error:",
        err
      );

      setError(
        err.message ||
          "خطا در آپلود تصویر اصلی."
      );
    } finally {
      setUploadingMainImage(false);
      event.target.value = "";
    }
  };

  // =====================================================
  // Gallery Upload
  // =====================================================

  const handleGalleryUpload = async (
    event
  ) => {
    const files = Array.from(
      event.target.files || []
    );

    if (files.length === 0) {
      return;
    }

    if (files.length > 30) {
      setError(
        "حداکثر ۳۰ تصویر را می‌توانید همزمان انتخاب کنید."
      );
      event.target.value = "";
      return;
    }

    const invalidFile = files.find(
      (file) =>
        !file.type.startsWith("image/")
    );

    if (invalidFile) {
      setError(
        "تمام فایل‌های گالری باید تصویر باشند."
      );
      event.target.value = "";
      return;
    }

    const tooLarge = files.find(
      (file) =>
        file.size >
        20 * 1024 * 1024
    );

    if (tooLarge) {
      setError(
        "حجم هر تصویر گالری نباید بیشتر از ۲۰ مگابایت باشد."
      );
      event.target.value = "";
      return;
    }

    try {
      setUploadingGallery(true);
      setError("");
      setSuccess("");

      const token = getToken();

      if (!token) {
        return;
      }

      const formData = new FormData();

      files.forEach((file) => {
        formData.append(
          "files",
          file
        );
      });

      const response = await fetch(
        `${API_URL}/api/Upload/gallery`,
        {
          method: "POST",
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data =
        await readResponse(response);

      if (response.status === 401) {
        logout();
        return;
      }

      if (response.status === 403) {
        throw new Error(
          "شما دسترسی لازم برای آپلود فایل را ندارید."
        );
      }

      if (!response.ok) {
        throw new Error(
          data?.message ||
            `آپلود گالری ناموفق بود. کد: ${response.status}`
        );
      }

      if (
        !Array.isArray(
          data?.files
        )
      ) {
        throw new Error(
          "سرور مسیر تصاویر گالری را برنگرداند."
        );
      }

      const uploadedImages =
        data.files.map(
          (url) => ({
            imageUrl: url,
          })
        );

      setVehicle((prev) => ({
        ...prev,
        galleryImages: [
          ...prev.galleryImages,
          ...uploadedImages,
        ],
      }));

      setSuccess(
        `${uploadedImages.length} تصویر گالری با موفقیت آپلود شد.`
      );
    } catch (err) {
      console.error(
        "Gallery Upload Error:",
        err
      );

      setError(
        err.message ||
          "خطا در آپلود تصاویر گالری."
      );
    } finally {
      setUploadingGallery(false);
      event.target.value = "";
    }
  };

  // =====================================================
  // Video Upload
  // =====================================================

  const handleVideoUpload = async (
    event
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    const isMp4 =
      file.type === "video/mp4" ||
      file.name
        .toLowerCase()
        .endsWith(".mp4");

    if (!isMp4) {
      setError(
        "فقط فایل MP4 مجاز است."
      );
      event.target.value = "";
      return;
    }

    if (
      file.size >
      500 * 1024 * 1024
    ) {
      setError(
        "حجم ویدیو نباید بیشتر از ۵۰۰ مگابایت باشد."
      );
      event.target.value = "";
      return;
    }

    try {
      setUploadingVideo(true);
      setError("");
      setSuccess("");

      const token = getToken();

      if (!token) {
        return;
      }

      const formData = new FormData();
      formData.append(
        "file",
        file
      );

      const response = await fetch(
        `${API_URL}/api/Upload/video`,
        {
          method: "POST",
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data =
        await readResponse(response);

      if (response.status === 401) {
        logout();
        return;
      }

      if (response.status === 403) {
        throw new Error(
          "شما دسترسی لازم برای آپلود فایل را ندارید."
        );
      }

      if (!response.ok) {
        throw new Error(
          data?.message ||
            `آپلود ویدیو ناموفق بود. کد: ${response.status}`
        );
      }

      if (!data?.url) {
        throw new Error(
          "سرور مسیر ویدیوی آپلودشده را برنگرداند."
        );
      }

      const videoTitle =
        file.name.replace(
          /\.mp4$/i,
          ""
        );

      setVehicle((prev) => ({
        ...prev,
        videos: [
          ...prev.videos,
          {
            videoId: "",
            title:
              videoTitle,
            thumbnail: "",
            url: data.url,
          },
        ],
      }));

      setSuccess(
        "ویدیو با موفقیت آپلود شد."
      );
    } catch (err) {
      console.error(
        "Video Upload Error:",
        err
      );

      setError(
        err.message ||
          "خطا در آپلود ویدیو."
      );
    } finally {
      setUploadingVideo(false);
      event.target.value = "";
    }
  };

  // =====================================================
  // Catalog Upload
  // =====================================================

  const handleCatalogUpload = async (
    event
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    const isPdf =
      file.type ===
        "application/pdf" ||
      file.name
        .toLowerCase()
        .endsWith(".pdf");

    if (!isPdf) {
      setError(
        "فقط فایل PDF مجاز است."
      );
      event.target.value = "";
      return;
    }

    if (
      file.size >
      50 * 1024 * 1024
    ) {
      setError(
        "حجم کاتالوگ نباید بیشتر از ۵۰ مگابایت باشد."
      );
      event.target.value = "";
      return;
    }

    try {
      setUploadingCatalog(true);
      setError("");
      setSuccess("");

      const token = getToken();

      if (!token) {
        return;
      }

      const formData = new FormData();
      formData.append(
        "file",
        file
      );

      const response = await fetch(
        `${API_URL}/api/Upload/catalog`,
        {
          method: "POST",
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data =
        await readResponse(response);

      if (response.status === 401) {
        logout();
        return;
      }

      if (response.status === 403) {
        throw new Error(
          "شما دسترسی لازم برای آپلود فایل را ندارید."
        );
      }

      if (!response.ok) {
        throw new Error(
          data?.message ||
            `آپلود کاتالوگ ناموفق بود. کد: ${response.status}`
        );
      }

      if (!data?.url) {
        throw new Error(
          "سرور مسیر کاتالوگ آپلودشده را برنگرداند."
        );
      }

      setVehicle((prev) => ({
        ...prev,
        catalogUrl:
          data.url,
      }));

      setSuccess(
        "کاتالوگ با موفقیت آپلود شد."
      );
    } catch (err) {
      console.error(
        "Catalog Upload Error:",
        err
      );

      setError(
        err.message ||
          "خطا در آپلود کاتالوگ."
      );
    } finally {
      setUploadingCatalog(false);
      event.target.value = "";
    }
  };

  // =====================================================
  // Gallery
  // =====================================================

  const removeGalleryImage = (
    index
  ) => {
    setVehicle((prev) => ({
      ...prev,
      galleryImages:
        prev.galleryImages.filter(
          (_, i) => i !== index
        ),
    }));
  };

  // =====================================================
  // Videos
  // =====================================================

  const addVideo = () => {
    setVehicle((prev) => ({
      ...prev,
      videos: [
        ...prev.videos,
        {
          videoId: "",
          title: "",
          thumbnail: "",
          url: "",
        },
      ],
    }));
  };

  const updateVideo = (
    index,
    field,
    value
  ) => {
    setVehicle((prev) => {
      const videos = [
        ...prev.videos,
      ];

      videos[index] = {
        ...videos[index],
        [field]: value,
      };

      return {
        ...prev,
        videos,
      };
    });
  };

  const removeVideo = (
    index
  ) => {
    setVehicle((prev) => ({
      ...prev,
      videos:
        prev.videos.filter(
          (_, i) =>
            i !== index
        ),
    }));
  };

  // =====================================================
  // Features
  // =====================================================

  const addFeature = () => {
    setVehicle((prev) => ({
      ...prev,
      features: [
        ...prev.features,
        {
          icon: "",
          title: "",
          desc: "",
        },
      ],
    }));
  };

  const updateFeature = (
    index,
    field,
    value
  ) => {
    setVehicle((prev) => {
      const features = [
        ...prev.features,
      ];

      features[index] = {
        ...features[index],
        [field]: value,
      };

      return {
        ...prev,
        features,
      };
    });
  };

  const removeFeature = (
    index
  ) => {
    setVehicle((prev) => ({
      ...prev,
      features:
        prev.features.filter(
          (_, i) =>
            i !== index
        ),
    }));
  };

  // =====================================================
  // Save Vehicle
  // =====================================================

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!vehicle.name.trim()) {
      setError(
        "نام خودرو را وارد کنید."
      );
      return;
    }

    if (!vehicle.brand.trim()) {
      setError(
        "برند خودرو را وارد کنید."
      );
      return;
    }

    if (!vehicle.image.trim()) {
      setError(
        "لطفاً تصویر اصلی خودرو را آپلود کنید."
      );
      return;
    }

    const token = getToken();

    if (!token) {
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name:
          vehicle.name.trim(),

        brand:
          vehicle.brand.trim(),

        image:
          vehicle.image.trim(),

        catalogUrl:
          vehicle.catalogUrl.trim(),

        price:
          vehicle.price.trim(),

        engine:
          vehicle.engine.trim(),

        transmission:
          vehicle.transmission.trim(),

        fuelConsumption:
          vehicle.fuelConsumption.trim(),

        acceleration:
          vehicle.acceleration.trim(),

        seats:
          vehicle.seats.trim(),

        warranty:
          vehicle.warranty.trim(),

        galleryImages:
          vehicle.galleryImages
            .filter(
              (item) =>
                item.imageUrl &&
                item.imageUrl.trim()
            )
            .map((item) => ({
              imageUrl:
                item.imageUrl.trim(),
            })),

        videos:
          vehicle.videos
            .filter(
              (video) =>
                video.url?.trim() ||
                video.title?.trim()
            )
            .map((video) => ({
              videoId:
                video.videoId?.trim() ||
                "",

              title:
                video.title?.trim() ||
                "",

              thumbnail:
                video.thumbnail?.trim() ||
                "",

              url:
                video.url?.trim() ||
                "",
            })),

        features:
          vehicle.features
            .filter(
              (feature) =>
                feature.title?.trim() ||
                feature.desc?.trim()
            )
            .map((feature) => ({
              icon:
                feature.icon?.trim() ||
                "",

              title:
                feature.title?.trim() ||
                "",

              desc:
                feature.desc?.trim() ||
                "",
            })),
      };

      const url = isEditMode
        ? `${API_URL}/api/Vehicle/${id}`
        : `${API_URL}/api/Vehicle`;

      const method = isEditMode
        ? "PUT"
        : "POST";

      const response =
        await fetch(url, {
          method,
          headers: {
            "Content-Type":
              "application/json",
            Authorization:
              `Bearer ${token}`,
          },
          body: JSON.stringify(
            payload
          ),
        });

      const data =
        await readResponse(response);

      if (response.status === 401) {
        logout();
        return;
      }

      if (response.status === 403) {
        throw new Error(
          "شما دسترسی Admin ندارید."
        );
      }

      if (!response.ok) {
        console.error(
          "Vehicle API Error:",
          data
        );

        throw new Error(
          data?.message ||
            `ذخیره خودرو ناموفق بود. کد: ${response.status}`
        );
      }

      setSuccess(
        isEditMode
          ? "خودرو با موفقیت ویرایش شد."
          : "خودرو با موفقیت اضافه شد."
      );

      setTimeout(() => {
        navigate(
          "/admin/vehicles"
        );
      }, 900);
    } catch (err) {
      console.error(
        "Save Vehicle Error:",
        err
      );

      setError(
        err.message ||
          "خطایی هنگام ذخیره خودرو رخ داد."
      );
    } finally {
      setSaving(false);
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

          <p className="text-white/50">
            در حال دریافت اطلاعات خودرو...
          </p>
        </div>
      </div>
    );
  }

  // =====================================================
  // Main UI
  // =====================================================

  return (
    <main
      dir="rtl"
      className="
        min-h-screen
        bg-[#050505]
        px-4
        py-8
        text-white
        md:px-8
      "
    >
      <div className="mx-auto max-w-6xl">
        {/* Header */}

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
              RAKHSH KHODRO ADMIN
            </p>

            <h1 className="text-2xl font-bold md:text-3xl">
              {isEditMode
                ? "ویرایش خودرو"
                : "افزودن خودرو"}
            </h1>

            <p className="mt-2 text-sm text-white/35">
              اطلاعات خودرو، تصاویر، ویدیو و کاتالوگ
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate(
                "/admin/vehicles"
              )
            }
            className="
              rounded-xl
              border
              border-white/10
              bg-white/[0.04]
              px-5
              py-3
              text-sm
              text-white/70
              transition
              hover:bg-white/10
              hover:text-white
            "
          >
            بازگشت به خودروها
          </button>
        </div>

        {/* Error */}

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

        {/* Success */}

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

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          {/* =================================================
              BASIC
          ================================================= */}

          <section className={sectionClass}>
            <SectionHeader
              number="01"
              title="اطلاعات اصلی"
              description="مشخصات اصلی خودرو"
            />

            <div className="grid gap-5 md:grid-cols-2">
              <TextInput
                label="نام خودرو"
                name="name"
                value={vehicle.name}
                onChange={handleChange}
                placeholder="BYD SEALION 6"
                required
              />

              <div>
                <label className={labelClass}>
                  برند
                </label>

                <select
                  name="brand"
                  value={vehicle.brand}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option
                    value="BYD"
                    className="bg-[#111]"
                  >
                    BYD
                  </option>

                  <option
                    value="Toyota"
                    className="bg-[#111]"
                  >
                    Toyota
                  </option>
                </select>
              </div>

              <TextInput
                label="قیمت"
                name="price"
                value={vehicle.price}
                onChange={handleChange}
                placeholder="تماس بگیرید"
              />

              <TextInput
                label="گارانتی"
                name="warranty"
                value={vehicle.warranty}
                onChange={handleChange}
                placeholder="5 سال"
              />
            </div>
          </section>

          {/* =================================================
              TECHNICAL
          ================================================= */}

          <section className={sectionClass}>
            <SectionHeader
              number="02"
              title="مشخصات فنی"
              description="اطلاعات فنی خودرو"
            />

            <div className="grid gap-5 md:grid-cols-2">
              <TextInput
                label="نوع موتور"
                name="engine"
                value={vehicle.engine}
                onChange={handleChange}
                placeholder="پلاگین هیبرید"
              />

              <TextInput
                label="گیربکس"
                name="transmission"
                value={
                  vehicle.transmission
                }
                onChange={handleChange}
                placeholder="E-CVT"
              />

              <TextInput
                label="مصرف سوخت"
                name="fuelConsumption"
                value={
                  vehicle.fuelConsumption
                }
                onChange={handleChange}
                placeholder="۶.۵ لیتر"
              />

              <TextInput
                label="شتاب ۰ تا ۱۰۰"
                name="acceleration"
                value={
                  vehicle.acceleration
                }
                onChange={handleChange}
                placeholder="۸.۵ ثانیه"
              />

              <TextInput
                label="تعداد سرنشین"
                name="seats"
                value={vehicle.seats}
                onChange={handleChange}
                placeholder="۵ نفر"
              />
            </div>
          </section>

          {/* =================================================
              MAIN IMAGE
          ================================================= */}

          <section className={sectionClass}>
            <SectionHeader
              number="03"
              title="تصویر اصلی"
              description="تصویر اصلی خودرو"
            />

            <div
              className="
                grid
                gap-6
                lg:grid-cols-[1fr_300px]
              "
            >
              <label
                className="
                  flex
                  min-h-[200px]
                  cursor-pointer
                  flex-col
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-dashed
                  border-white/15
                  bg-white/[0.02]
                  text-center
                  transition
                  hover:border-white/30
                  hover:bg-white/[0.04]
                "
              >
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={
                    handleMainImageUpload
                  }
                  className="hidden"
                />

                <div className="mb-3 text-4xl">
                  {uploadingMainImage
                    ? "⏳"
                    : "📷"}
                </div>

                <div className="text-sm font-medium">
                  {uploadingMainImage
                    ? "در حال آپلود..."
                    : "انتخاب تصویر اصلی"}
                </div>

                <div className="mt-2 text-xs text-white/30">
                  JPG / PNG / WEBP — حداکثر ۲۰MB
                </div>
              </label>

              <div
                className="
                  min-h-[200px]
                  overflow-hidden
                  rounded-2xl
                  border
                  border-white/10
                  bg-black
                "
              >
                {vehicle.image ? (
                  <img
                    src={getMediaUrl(
                      vehicle.image
                    )}
                    alt={
                      vehicle.name ||
                      "Vehicle"
                    }
                    className="
                      h-full
                      min-h-[200px]
                      w-full
                      object-cover
                    "
                    onError={(event) => {
                      console.error(
                        "Main image preview failed:",
                        getMediaUrl(
                          vehicle.image
                        )
                      );

                      event.currentTarget.style.display =
                        "none";
                    }}
                  />
                ) : (
                  <div
                    className="
                      flex
                      min-h-[200px]
                      items-center
                      justify-center
                      text-5xl
                    "
                  >
                    🚗
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* =================================================
              GALLERY
          ================================================= */}

          <section className={sectionClass}>
            <SectionHeader
              number="04"
              title="گالری تصاویر"
              description="چند تصویر را همزمان آپلود کنید"
            />

            <label
              className="
                flex
                cursor-pointer
                items-center
                justify-center
                gap-3
                rounded-2xl
                border
                border-dashed
                border-white/15
                bg-white/[0.02]
                px-5
                py-8
                text-center
                transition
                hover:border-white/30
                hover:bg-white/[0.04]
              "
            >
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={
                  handleGalleryUpload
                }
                className="hidden"
              />

              <span className="text-3xl">
                {uploadingGallery
                  ? "⏳"
                  : "🖼️"}
              </span>

              <div>
                <div className="text-sm font-medium">
                  {uploadingGallery
                    ? "در حال آپلود تصاویر..."
                    : "انتخاب چند تصویر"}
                </div>

                <div className="mt-1 text-xs text-white/30">
                  حداکثر ۳۰ تصویر
                </div>
              </div>
            </label>

            {vehicle.galleryImages.length >
              0 && (
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {vehicle.galleryImages.map(
                  (image, index) => (
                    <div
                      key={`${image.imageUrl}-${index}`}
                      className="
                        group
                        relative
                        overflow-hidden
                        rounded-2xl
                        border
                        border-white/10
                        bg-black
                      "
                    >
                      <img
                        src={getMediaUrl(
                          image.imageUrl
                        )}
                        alt={`Gallery ${
                          index + 1
                        }`}
                        className="
                          aspect-square
                          w-full
                          object-cover
                        "
                        onError={(event) => {
                          console.error(
                            "Gallery preview failed:",
                            getMediaUrl(
                              image.imageUrl
                            )
                          );
                        }}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          removeGalleryImage(
                            index
                          )
                        }
                        className="
                          absolute
                          right-2
                          top-2
                          flex
                          h-8
                          w-8
                          items-center
                          justify-center
                          rounded-full
                          bg-black/70
                          text-lg
                          text-white
                          transition
                          hover:bg-red-500
                        "
                      >
                        ×
                      </button>
                    </div>
                  )
                )}
              </div>
            )}
          </section>

          {/* =================================================
              VIDEO
          ================================================= */}

          <section className={sectionClass}>
            <SectionHeader
              number="05"
              title="ویدیو"
              description="فایل‌های MP4 خودرو"
            />

            <label
              className="
                flex
                cursor-pointer
                items-center
                justify-center
                gap-3
                rounded-2xl
                border
                border-dashed
                border-white/15
                bg-white/[0.02]
                px-5
                py-8
                text-center
                transition
                hover:border-white/30
                hover:bg-white/[0.04]
              "
            >
              <input
                type="file"
                accept="video/mp4,.mp4"
                onChange={
                  handleVideoUpload
                }
                className="hidden"
              />

              <span className="text-3xl">
                {uploadingVideo
                  ? "⏳"
                  : "🎬"}
              </span>

              <div>
                <div className="text-sm font-medium">
                  {uploadingVideo
                    ? "در حال آپلود ویدیو..."
                    : "انتخاب فایل MP4"}
                </div>

                <div className="mt-1 text-xs text-white/30">
                  حداکثر ۵۰۰MB
                </div>
              </div>
            </label>

            <div className="mt-5 space-y-4">
              {vehicle.videos.map(
                (video, index) => (
                  <div
                    key={`${video.url}-${index}`}
                    className="
                      rounded-2xl
                      border
                      border-white/10
                      bg-white/[0.025]
                      p-5
                    "
                  >
                    <div className="mb-4 flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-sm font-semibold">
                          ویدیو {index + 1}
                        </h3>

                        <p className="mt-1 break-all text-xs text-white/30">
                          {video.url}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeVideo(
                            index
                          )
                        }
                        className="
                          rounded-xl
                          border
                          border-red-500/20
                          bg-red-500/10
                          px-3
                          py-2
                          text-xs
                          text-red-300
                        "
                      >
                        حذف
                      </button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <TextInput
                        label="عنوان"
                        value={
                          video.title
                        }
                        onChange={(event) =>
                          updateVideo(
                            index,
                            "title",
                            event.target.value
                          )
                        }
                        placeholder="ویدیوی معرفی خودرو"
                      />

                      <TextInput
                        label="Video ID"
                        value={
                          video.videoId
                        }
                        onChange={(event) =>
                          updateVideo(
                            index,
                            "videoId",
                            event.target.value
                          )
                        }
                        placeholder="اختیاری"
                      />

                      <TextInput
                        label="Thumbnail"
                        value={
                          video.thumbnail
                        }
                        onChange={(event) =>
                          updateVideo(
                            index,
                            "thumbnail",
                            event.target.value
                          )
                        }
                        placeholder="اختیاری"
                      />
                    </div>

                    {video.url && (
                      <video
                        src={getMediaUrl(
                          video.url
                        )}
                        controls
                        className="
                          mt-5
                          max-h-[320px]
                          w-full
                          rounded-xl
                          bg-black
                        "
                      />
                    )}
                  </div>
                )
              )}
            </div>

            <button
              type="button"
              onClick={addVideo}
              className="
                mt-4
                rounded-xl
                border
                border-white/10
                bg-white/[0.04]
                px-5
                py-3
                text-sm
                text-white/70
                transition
                hover:bg-white/10
              "
            >
              + افزودن ویدیو به صورت دستی
            </button>
          </section>

          {/* =================================================
              CATALOG
          ================================================= */}

          <section className={sectionClass}>
            <SectionHeader
              number="06"
              title="کاتالوگ"
              description="فایل PDF کاتالوگ خودرو"
            />

            <label
              className="
                flex
                cursor-pointer
                items-center
                justify-center
                gap-3
                rounded-2xl
                border
                border-dashed
                border-white/15
                bg-white/[0.02]
                px-5
                py-8
                text-center
                transition
                hover:border-white/30
                hover:bg-white/[0.04]
              "
            >
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={
                  handleCatalogUpload
                }
                className="hidden"
              />

              <span className="text-3xl">
                {uploadingCatalog
                  ? "⏳"
                  : "📄"}
              </span>

              <div>
                <div className="text-sm font-medium">
                  {uploadingCatalog
                    ? "در حال آپلود کاتالوگ..."
                    : "انتخاب فایل PDF"}
                </div>

                <div className="mt-1 text-xs text-white/30">
                  حداکثر ۵۰MB
                </div>
              </div>
            </label>

            {vehicle.catalogUrl && (
              <div
                className="
                  mt-4
                  flex
                  items-center
                  justify-between
                  gap-4
                  rounded-2xl
                  border
                  border-white/10
                  bg-white/[0.025]
                  p-4
                "
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="
                      flex
                      h-11
                      w-11
                      flex-shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      bg-red-500/10
                      text-xl
                    "
                  >
                    📄
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      کاتالوگ انتخاب شده
                    </p>

                    <p className="mt-1 truncate text-xs text-white/30">
                      {vehicle.catalogUrl}
                    </p>
                  </div>
                </div>

                <a
                  href={getMediaUrl(
                    vehicle.catalogUrl
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="
                    flex-shrink-0
                    rounded-xl
                    border
                    border-white/10
                    bg-white/[0.05]
                    px-4
                    py-2
                    text-xs
                    text-white/70
                    transition
                    hover:bg-white/10
                  "
                >
                  مشاهده
                </a>
              </div>
            )}
          </section>

          {/* =================================================
              FEATURES
          ================================================= */}

          <section className={sectionClass}>
            <SectionHeader
              number="07"
              title="امکانات و ویژگی‌ها"
              description="ویژگی‌های خودرو"
            />

            <div className="space-y-4">
              {vehicle.features.map(
                (feature, index) => (
                  <div
                    key={index}
                    className="
                      rounded-2xl
                      border
                      border-white/10
                      bg-white/[0.025]
                      p-5
                    "
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-sm text-white/50">
                        ویژگی{" "}
                        {index + 1}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          removeFeature(
                            index
                          )
                        }
                        className="text-xs text-red-300"
                      >
                        حذف
                      </button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <TextInput
                        label="عنوان"
                        value={
                          feature.title
                        }
                        onChange={(event) =>
                          updateFeature(
                            index,
                            "title",
                            event.target.value
                          )
                        }
                        placeholder="سیستم صوتی حرفه‌ای"
                      />

                      <TextInput
                        label="Icon"
                        value={
                          feature.icon
                        }
                        onChange={(event) =>
                          updateFeature(
                            index,
                            "icon",
                            event.target.value
                          )
                        }
                        placeholder="🎵"
                      />
                    </div>

                    <div className="mt-4">
                      <label
                        className={labelClass}
                      >
                        توضیحات
                      </label>

                      <textarea
                        value={
                          feature.desc
                        }
                        onChange={(event) =>
                          updateFeature(
                            index,
                            "desc",
                            event.target.value
                          )
                        }
                        rows={3}
                        placeholder="توضیحات مربوط به ویژگی..."
                        className={textareaClass}
                      />
                    </div>
                  </div>
                )
              )}
            </div>

            <button
              type="button"
              onClick={addFeature}
              className="
                mt-4
                rounded-xl
                border
                border-white/10
                bg-white/[0.04]
                px-5
                py-3
                text-sm
                text-white/70
                transition
                hover:bg-white/10
              "
            >
              + افزودن ویژگی
            </button>
          </section>

          {/* =================================================
              SAVE
          ================================================= */}

          <div
            className="
              sticky
              bottom-4
              z-20
              rounded-2xl
              border
              border-white/10
              bg-[#111]/95
              p-4
              shadow-2xl
              backdrop-blur-xl
            "
          >
            <div
              className="
                flex
                flex-col
                gap-3
                md:flex-row
                md:items-center
                md:justify-between
              "
            >
              <p className="text-sm text-white/40">
                {isEditMode
                  ? "تغییرات خودرو را بررسی و ذخیره کنید."
                  : "اطلاعات خودرو را کامل کرده و ذخیره کنید."}
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      "/admin/vehicles"
                    )
                  }
                  disabled={
                    saving ||
                    uploadingMainImage ||
                    uploadingGallery ||
                    uploadingVideo ||
                    uploadingCatalog
                  }
                  className="
                    rounded-xl
                    border
                    border-white/10
                    bg-white/[0.04]
                    px-6
                    py-3
                    text-sm
                    text-white/70
                    transition
                    hover:bg-white/10
                    disabled:opacity-50
                  "
                >
                  انصراف
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    uploadingMainImage ||
                    uploadingGallery ||
                    uploadingVideo ||
                    uploadingCatalog
                  }
                  className="
                    rounded-xl
                    bg-white
                    px-8
                    py-3
                    text-sm
                    font-semibold
                    text-black
                    transition
                    hover:bg-white/90
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >
                  {saving
                    ? "در حال ذخیره..."
                    : isEditMode
                    ? "ذخیره تغییرات"
                    : "افزودن خودرو"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
};

// =====================================================
// Styles
// =====================================================

const sectionClass = `
  rounded-3xl
  border
  border-white/10
  bg-white/[0.03]
  p-5
  md:p-7
`;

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
  text-white
  outline-none
  transition
  focus:border-white/30
  focus:bg-white/[0.06]
`;

// =====================================================
// Components
// =====================================================

const TextInput = ({
  label,
  name,
  value,
  onChange,
  placeholder = "",
  required = false,
}) => {
  return (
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
        className={inputClass}
      />
    </div>
  );
};

const SectionHeader = ({
  number,
  title,
  description,
}) => {
  return (
    <div className="mb-6 flex items-start gap-4">
      <div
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
          bg-white/[0.03]
          text-xs
          text-white/40
        "
      >
        {number}
      </div>

      <div>
        <h2 className="text-lg font-bold">
          {title}
        </h2>

        <p className="mt-1 text-xs text-white/30">
          {description}
        </p>
      </div>
    </div>
  );
};

export default AdminVehicleForm;