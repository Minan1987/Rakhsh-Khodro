import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5272";

// =====================================================
// Digits
// =====================================================

const toEnglishDigits = (
  value = ""
) =>
  String(value)
    .replace(
      /[۰-۹]/g,
      (digit) =>
        String(
          "۰۱۲۳۴۵۶۷۸۹".indexOf(
            digit
          )
        )
    )
    .replace(
      /[٠-٩]/g,
      (digit) =>
        String(
          "٠١٢٣٤٥٦٧٨٩".indexOf(
            digit
          )
        )
    );

// =====================================================
// Phone Display
// =====================================================

const formatPhone = (
  phone
) => {
  const digits =
    toEnglishDigits(
      phone
    ).replace(
      /\D/g,
      ""
    );

  if (
    digits.length ===
      11 &&
    digits.startsWith(
      "09"
    )
  ) {
    return `${digits.slice(
      0,
      4
    )}-${digits.slice(
      4,
      7
    )}-${digits.slice(
      7
    )}`;
  }

  if (
    digits.length ===
      11 &&
    digits.startsWith(
      "0"
    )
  ) {
    return `${digits.slice(
      0,
      3
    )}-${digits.slice(
      3
    )}`;
  }

  return digits;
};

// =====================================================
// Parse Phones
// =====================================================

const parsePhoneNumbers = (
  value
) => {
  if (!value) {
    return [];
  }

  const input =
    toEnglishDigits(
      value
    )
      .replace(
        /[،,؛;]/g,
        "|"
      )
      .replace(
        /\s*\/\s*/g,
        "|"
      )
      .replace(
        /\s+/g,
        ""
      );

  const groups =
    input
      .split("|")
      .filter(Boolean);

  const numbers = [];

  const addNumber = (
    digits
  ) => {
    const clean =
      String(
        digits
      ).replace(
        /\D/g,
        ""
      );

    if (
      !clean ||
      clean.length <
        7
    ) {
      return;
    }

    if (
      !numbers.some(
        (item) =>
          item.digits ===
          clean
      )
    ) {
      numbers.push({
        digits:
          clean,

        display:
          formatPhone(
            clean
          ),
      });
    }
  };

  groups.forEach(
    (group) => {
      const parts =
        group
          .split("-")
          .filter(
            Boolean
          );

      if (
        parts.length ===
        1
      ) {
        addNumber(
          parts[0]
        );

        return;
      }

      // مثال:
      // 051-43219942
      // 028-33342255-6
      // 011-32357191-2

      if (
        parts[0].startsWith(
          "0"
        ) &&
        parts[0].length <=
          4 &&
        parts[1]?.length >=
          7
      ) {
        const areaCode =
          parts[0];

        const local =
          parts[1];

        const base =
          `${areaCode}${local}`;

        addNumber(
          base
        );

        parts
          .slice(2)
          .forEach(
            (
              extra
            ) => {
              if (
                extra.length ===
                1
              ) {
                addNumber(
                  `${base.slice(
                    0,
                    -1
                  )}${extra}`
                );
              } else if (
                extra.length ===
                local.length
              ) {
                addNumber(
                  `${areaCode}${extra}`
                );
              }
            }
          );

        return;
      }

      // مثال:
      // 02177890931-77347239

      const first =
        parts[0].replace(
          /\D/g,
          ""
        );

      addNumber(
        first
      );

      if (
        first.length >=
          10 &&
        first.startsWith(
          "0"
        )
      ) {
        const areaCode =
          first.slice(
            0,
            3
          );

        parts
          .slice(1)
          .forEach(
            (
              extra
            ) => {
              const cleanExtra =
                extra.replace(
                  /\D/g,
                  ""
                );

              if (
                cleanExtra.length ===
                8
              ) {
                addNumber(
                  `${areaCode}${cleanExtra}`
                );
              } else if (
                cleanExtra.length ===
                1
              ) {
                addNumber(
                  `${first.slice(
                    0,
                    -1
                  )}${cleanExtra}`
                );
              }
            }
          );
      }
    }
  );

  return numbers;
};

// =====================================================
// Google Maps
// =====================================================

const getMapUrl = ({
  mapUrl,
  latitude,
  longitude,
  address,
}) => {
  // ===============================================
  // اولویت اول:
  // همان لینک Google Maps که Admin ذخیره کرده
  // ===============================================

  if (
    mapUrl?.trim()
  ) {
    return mapUrl.trim();
  }

  // ===============================================
  // اطلاعات قدیمی:
  // مختصات قبلی
  // ===============================================

  if (
    latitude !==
      null &&
    latitude !==
      undefined &&
    longitude !==
      null &&
    longitude !==
      undefined
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${latitude},${longitude}`
    )}`;
  }

  // ===============================================
  // آخرین fallback:
  // جستجوی آدرس
  // ===============================================

  if (
    address?.trim()
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      address.trim()
    )}`;
  }

  return null;
};

// =====================================================
// Page
// =====================================================

const Dealerships =
  () => {
    const [
      dealerships,
      setDealerships,
    ] = useState([]);

    const [
      loading,
      setLoading,
    ] = useState(true);

    const [
      error,
      setError,
    ] = useState("");

    const [
      search,
      setSearch,
    ] = useState("");

    const [
      selectedCity,
      setSelectedCity,
    ] = useState(
      "all"
    );

    const [
      expandedId,
      setExpandedId,
    ] = useState(
      null
    );

    // =================================================
    // Fetch
    // =================================================

    useEffect(() => {
      const fetchDealerships =
        async () => {
          try {
            setLoading(
              true
            );

            setError("");

            const response =
              await fetch(
                `${API_URL}/api/Dealerships`
              );

            if (
              !response.ok
            ) {
              throw new Error(
                "دریافت اطلاعات نمایندگی‌ها ناموفق بود."
              );
            }

            const data =
              await response.json();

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
              err
            );

            setError(
              "در حال حاضر امکان دریافت اطلاعات نمایندگی‌ها وجود ندارد."
            );
          } finally {
            setLoading(
              false
            );
          }
        };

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
              selectedCity !==
                "all" &&
              dealership.city !==
                selectedCity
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
        selectedCity,
      ]);

    // =================================================
    // Loading
    // =================================================

    if (loading) {
      return (
        <main
          dir="rtl"
          className="min-h-screen bg-[#050505] text-white"
        >
          <div className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
            <div className="mb-12">
              <div className="mb-4 h-4 w-28 animate-pulse rounded-full bg-white/10" />

              <div className="mb-4 h-10 w-72 max-w-full animate-pulse rounded-2xl bg-white/10" />

              <div className="h-5 w-full max-w-xl animate-pulse rounded-xl bg-white/5" />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              {[1, 2, 3, 4].map(
                (
                  item
                ) => (
                  <div
                    key={
                      item
                    }
                    className="h-64 animate-pulse rounded-[30px] border border-white/10 bg-white/[0.04]"
                  />
                )
              )}
            </div>
          </div>
        </main>
      );
    }

    // =================================================
    // UI
    // =================================================

    return (
      <main
        dir="rtl"
        className="relative min-h-screen overflow-hidden bg-[#050505] text-white"
      >
        {/* Background */}

        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute right-[-180px] top-[120px] h-[420px] w-[420px] rounded-full bg-white/[0.035] blur-[100px]" />

          <div className="absolute bottom-[10%] left-[-200px] h-[450px] w-[450px] rounded-full bg-white/[0.025] blur-[120px]" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 md:pt-32 lg:px-8">

          {/* Hero */}

          <section className="mb-12 md:mb-16">
            <motion.div
              initial={{
                opacity:
                  0,

                y:
                  18,
              }}
              animate={{
                opacity:
                  1,

                y:
                  0,
              }}
              transition={{
                duration:
                  0.6,
              }}
            >
              <div className="mb-4 text-sm font-medium text-white/45">
                شبکه فروش و خدمات
              </div>

              <h1 className="max-w-3xl text-3xl font-bold leading-[1.5] tracking-tight sm:text-4xl md:text-5xl">
                نمایندگی‌ها و خدمات
                <span className="text-white/45">
                  {" "}
                  پس از فروش
                </span>
              </h1>

              <p className="mt-5 max-w-2xl text-sm leading-8 text-white/50 sm:text-base">
                اطلاعات تماس، آدرس فروش و مراکز خدمات پس از فروش
                نمایندگی‌های رخش خودرو را مشاهده کنید.
              </p>
            </motion.div>
          </section>

          {/* Filter */}

          <section className="mb-8">
            <div className="rounded-[28px] border border-white/[0.08] bg-white/[0.045] p-3 shadow-2xl shadow-black/20 backdrop-blur-2xl md:p-4">
              <div className="grid gap-3 md:grid-cols-[1fr_220px]">
                <input
                  type="text"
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
                  placeholder="جستجوی نمایندگی، شهر یا آدرس..."
                  className="h-14 w-full rounded-[20px] border border-white/[0.07] bg-black/30 px-5 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white/20 focus:bg-black/40"
                />

                <select
                  value={
                    selectedCity
                  }
                  onChange={(
                    event
                  ) =>
                    setSelectedCity(
                      event
                        .target
                        .value
                    )
                  }
                  className="h-14 cursor-pointer rounded-[20px] border border-white/[0.07] bg-[#101010] px-5 text-sm text-white outline-none"
                >
                  <option value="all">
                    همه شهرها
                  </option>

                  {cities.map(
                    (
                      city
                    ) => (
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
              </div>
            </div>
          </section>

          <div className="mb-5 flex items-center justify-between">
            <p className="text-xs text-white/35 sm:text-sm">
              {filteredDealerships.length} نمایندگی
            </p>

            {(search ||
              selectedCity !==
                "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch(
                    ""
                  );

                  setSelectedCity(
                    "all"
                  );
                }}
                className="text-xs text-white/45 transition hover:text-white"
              >
                حذف فیلترها
              </button>
            )}
          </div>

          {error && (
            <div className="rounded-[28px] border border-red-500/20 bg-red-500/[0.05] p-6 text-sm leading-7 text-red-200">
              {error}
            </div>
          )}

          {!error &&
            filteredDealerships.length ===
              0 && (
              <div className="rounded-[32px] border border-white/[0.08] bg-white/[0.035] px-6 py-16 text-center">
                <p className="text-lg font-medium">
                  نمایندگی پیدا نشد
                </p>

                <p className="mt-2 text-sm text-white/40">
                  عبارت دیگری جستجو کنید یا فیلتر شهر را تغییر دهید.
                </p>
              </div>
            )}

          {/* Dealerships */}

          <section className="grid items-start gap-5 lg:grid-cols-2">
            {filteredDealerships.map(
              (
                dealership,
                index
              ) => {
                const isExpanded =
                  expandedId ===
                  dealership.id;

                const salesMapUrl =
                  getMapUrl({
                    mapUrl:
                      dealership.salesMapUrl,

                    latitude:
                      dealership.salesLatitude,

                    longitude:
                      dealership.salesLongitude,

                    address:
                      dealership.salesAddress,
                  });

                const serviceMapUrl =
                  getMapUrl({
                    mapUrl:
                      dealership.serviceMapUrl,

                    latitude:
                      dealership.serviceLatitude,

                    longitude:
                      dealership.serviceLongitude,

                    address:
                      dealership.serviceAddress,
                  });

                const isLastOddCard =
                  filteredDealerships.length %
                    2 ===
                    1 &&
                  index ===
                    filteredDealerships.length -
                      1;

                return (
                  <motion.article
                    key={
                      dealership.id
                    }
                    initial={{
                      opacity:
                        0,

                      y:
                        20,
                    }}
                    animate={{
                      opacity:
                        1,

                      y:
                        0,
                    }}
                    transition={{
                      duration:
                        0.45,

                      delay:
                        Math.min(
                          index,
                          6
                        ) *
                        0.05,
                    }}
                    className={`
                      overflow-hidden
                      rounded-[30px]
                      border
                      border-white/[0.08]
                      bg-white/[0.045]
                      shadow-2xl
                      shadow-black/20
                      backdrop-blur-2xl

                      ${
                        isLastOddCard
                          ? "lg:col-span-2 lg:w-[calc(50%-0.625rem)] lg:justify-self-center"
                          : ""
                      }
                    `}
                  >
                    <div className="p-5 sm:p-6">
                      <div className="mb-6 flex items-start justify-between gap-4">
                        <div>
                          <div className="mb-3 inline-flex rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] text-white/50">
                            {dealership.city ||
                              "نامشخص"}
                          </div>

                          <h2 className="text-xl font-semibold leading-8 sm:text-2xl">
                            {
                              dealership.name
                            }
                          </h2>

                          {dealership.contactName && (
                            <p className="mt-2 text-sm text-white/40">
                              مسئول نمایندگی:{" "}
                              {
                                dealership.contactName
                              }
                            </p>
                          )}
                        </div>

                        <div className="flex h-10 min-w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-xs text-white/40">
                          {
                            dealership.sortOrder
                          }
                        </div>
                      </div>

                      {/* Phones */}

                      <div className="grid gap-3 sm:grid-cols-2">
                        <PhoneBox
                          title="تلفن فروش"
                          phone={
                            dealership.salesPhone
                          }
                        />

                        <PhoneBox
                          title="خدمات پس از فروش"
                          phone={
                            dealership.servicePhone
                          }
                        />
                      </div>

                      {dealership.mobile && (
                        <div className="mt-3">
                          <PhoneBox
                            title="تلفن همراه"
                            phone={
                              dealership.mobile
                            }
                          />
                        </div>
                      )}

                      {/* Expand */}

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(
                            isExpanded
                              ? null
                              : dealership.id
                          )
                        }
                        className="mt-5 flex h-12 w-full items-center justify-between rounded-[18px] border border-white/[0.07] bg-white/[0.04] px-4 text-sm text-white/70 transition hover:bg-white/[0.07] hover:text-white"
                      >
                        <span>
                          {isExpanded
                            ? "بستن جزئیات"
                            : "مشاهده آدرس و مسیریابی"}
                        </span>

                        <motion.span
                          animate={{
                            rotate:
                              isExpanded
                                ? 180
                                : 0,
                          }}
                          className="text-lg"
                        >
                          ↓
                        </motion.span>
                      </button>
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{
                            height:
                              0,

                            opacity:
                              0,
                          }}
                          animate={{
                            height:
                              "auto",

                            opacity:
                              1,
                          }}
                          exit={{
                            height:
                              0,

                            opacity:
                              0,
                          }}
                          transition={{
                            duration:
                              0.3,
                          }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-white/[0.07] px-5 pb-5 pt-5 sm:px-6 sm:pb-6">

                            <AddressBox
                              title="نمایندگی فروش"
                              address={
                                dealership.salesAddress
                              }
                              mapUrl={
                                salesMapUrl
                              }
                            />

                            <div className="mt-4">
                              <AddressBox
                                title="خدمات پس از فروش"
                                address={
                                  dealership.serviceAddress
                                }
                                mapUrl={
                                  serviceMapUrl
                                }
                              />
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.article>
                );
              }
            )}
          </section>
        </div>
      </main>
    );
  };

// =====================================================
// Phone Box
// =====================================================

const PhoneBox = ({
  title,
  phone,
}) => {
  const numbers =
    parsePhoneNumbers(
      phone
    );

  if (
    numbers.length ===
    0
  ) {
    return (
      <div className="rounded-[20px] border border-white/[0.06] bg-black/20 px-4 py-4">
        <div className="mb-1 text-[11px] text-white/35">
          {title}
        </div>

        <div className="text-sm text-white/25">
          اطلاعات ثبت نشده
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[20px] border border-white/[0.07] bg-black/20 px-4 py-4">
      <div className="mb-2 text-[11px] text-white/35">
        {title}
      </div>

      <div className="space-y-2">
        {numbers.map(
          (
            number
          ) => (
            <a
              key={
                number.digits
              }
              href={`tel:${number.digits}`}
              className="group flex items-center justify-between gap-3"
            >
              <span
                dir="ltr"
                className="text-sm font-medium tracking-wide text-white/90"
              >
                {
                  number.display
                }
              </span>

              <span className="text-[11px] text-white/25 transition group-hover:text-white/60">
                تماس
              </span>
            </a>
          )
        )}
      </div>
    </div>
  );
};

// =====================================================
// Address Box
// =====================================================

const AddressBox = ({
  title,
  address,
  mapUrl,
}) => (
  <div className="rounded-[22px] border border-white/[0.07] bg-black/20 p-4">
    <div className="mb-3 text-xs font-medium text-white/45">
      {title}
    </div>

    {address ? (
      <p className="text-sm leading-7 text-white/70">
        {address}
      </p>
    ) : (
      <p className="text-sm text-white/25">
        آدرس ثبت نشده
      </p>
    )}

    {mapUrl && (
      <a
        href={
          mapUrl
        }
        target="_blank"
        rel="noopener noreferrer"
        className="
          mt-4
          flex
          h-11
          items-center
          justify-center
          gap-2
          rounded-[16px]
          border
          border-white/10
          bg-white/[0.06]
          text-xs
          font-medium
          text-white/75
          transition
          hover:bg-white/10
          hover:text-white
        "
      >
        باز کردن در Google Maps

        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4"
        >
          <path
            d="M7 17L17 7M10 7h7v7"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </a>
    )}
  </div>
);

export default Dealerships;