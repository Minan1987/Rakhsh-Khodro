import React, {
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

const emptyPagination = {
  page: 1,
  pageSize: 25,
  totalCount: 0,
  totalPages: 1,
  hasPreviousPage: false,
  hasNextPage: false,
};

const emptyStats = {
  totalMessages: 0,
  privateMessages: 0,
  broadcastMessages: 0,
  totalRecipients: 0,
  readRecipients: 0,
  unreadRecipients: 0,
};

// =====================================================
// Admin Messages
// =====================================================

const AdminMessages = () => {
  const navigate = useNavigate();

  const [messages, setMessages] =
    useState([]);

  const [pagination, setPagination] =
    useState(emptyPagination);

  const [stats, setStats] =
    useState(emptyStats);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [sending, setSending] =
    useState(false);

  const [workingId, setWorkingId] =
    useState(null);

  // =====================================================
  // Send Form
  // =====================================================

  const [sendMode, setSendMode] =
    useState("user");

  const [selectedUserId, setSelectedUserId] =
    useState("");

  const [selectedUsername, setSelectedUsername] =
    useState("");

  const [recipientSearch, setRecipientSearch] =
    useState("");

  const [recipientResults, setRecipientResults] =
    useState([]);

  const [searchingRecipients, setSearchingRecipients] =
    useState(false);

  const [title, setTitle] =
    useState("");

  const [body, setBody] =
    useState("");

  // =====================================================
  // History Filters
  // =====================================================

  const [searchInput, setSearchInput] =
    useState("");

  const [appliedSearch, setAppliedSearch] =
    useState("");

  const [typeFilter, setTypeFilter] =
    useState("all");

  const [page, setPage] =
    useState(1);

  const [pageSize, setPageSize] =
    useState(25);

  // =====================================================
  // Alerts
  // =====================================================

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
  // Fetch Messages
  // =====================================================

  const fetchMessages = async (
    isRefresh = false
  ) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const params =
        new URLSearchParams();

      params.set(
        "page",
        String(page)
      );

      params.set(
        "pageSize",
        String(pageSize)
      );

      params.set(
        "type",
        typeFilter
      );

      if (appliedSearch) {
        params.set(
          "search",
          appliedSearch
        );
      }

      const response =
        await adminFetch(
          `/api/Message/query?${params.toString()}`
        );

      const data =
        await response
          .json()
          .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "دریافت پیام‌ها ناموفق بود."
        );
      }

      setMessages(
        Array.isArray(
          data?.items
        )
          ? data.items
          : []
      );

      setPagination({
        page:
          Number(
            data?.pagination?.page ?? 1
          ),

        pageSize:
          Number(
            data?.pagination?.pageSize ??
              pageSize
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

      setStats({
        totalMessages:
          Number(
            data?.stats?.totalMessages ??
              0
          ),

        privateMessages:
          Number(
            data?.stats?.privateMessages ??
              0
          ),

        broadcastMessages:
          Number(
            data?.stats
              ?.broadcastMessages ??
              0
          ),

        totalRecipients:
          Number(
            data?.stats?.totalRecipients ??
              0
          ),

        readRecipients:
          Number(
            data?.stats?.readRecipients ??
              0
          ),

        unreadRecipients:
          Number(
            data?.stats
              ?.unreadRecipients ??
              0
          ),
      });

      const returnedPage =
        Number(
          data?.pagination?.page ??
            page
        );

      if (
        returnedPage !==
        page
      ) {
        setPage(
          returnedPage
        );
      }
    } catch (err) {
      console.error(
        "Fetch Messages Error:",
        err
      );

      setError(
        err.message ||
          "خطا در دریافت پیام‌ها."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [
    page,
    pageSize,
    typeFilter,
    appliedSearch,
  ]);

  // =====================================================
  // Recipient Search
  // =====================================================

  useEffect(() => {
    if (
      sendMode !== "user"
    ) {
      setRecipientResults([]);
      setSearchingRecipients(false);
      return;
    }

    const cleanSearch =
      recipientSearch.trim();

    if (
      cleanSearch.length < 2 ||
      selectedUserId
    ) {
      setRecipientResults([]);
      setSearchingRecipients(false);
      return;
    }

    const timer =
      setTimeout(
        async () => {
          try {
            setSearchingRecipients(
              true
            );

            const response =
              await adminFetch(
                `/api/Message/recipient-search?search=${encodeURIComponent(
                  cleanSearch
                )}&limit=10`
              );

            const data =
              await response
                .json()
                .catch(() => null);

            if (!response.ok) {
              throw new Error(
                data?.message ||
                  "جستجوی کاربر ناموفق بود."
              );
            }

            setRecipientResults(
              Array.isArray(
                data?.items
              )
                ? data.items
                : []
            );
          } catch (err) {
            console.error(
              "Recipient Search Error:",
              err
            );

            setRecipientResults([]);
          } finally {
            setSearchingRecipients(
              false
            );
          }
        },
        350
      );

    return () => {
      clearTimeout(timer);
    };
  }, [
    recipientSearch,
    selectedUserId,
    sendMode,
  ]);

  // =====================================================
  // Select Recipient
  // =====================================================

  const selectRecipient = (
    user
  ) => {
    setSelectedUserId(
      String(user.id)
    );

    setSelectedUsername(
      user.username
    );

    setRecipientSearch(
      user.username
    );

    setRecipientResults([]);
  };

  const clearRecipient = () => {
    setSelectedUserId("");
    setSelectedUsername("");
    setRecipientSearch("");
    setRecipientResults([]);
  };

  // =====================================================
  // Search History
  // =====================================================

  const handleSearch = (
    event
  ) => {
    event.preventDefault();

    setPage(1);

    setAppliedSearch(
      searchInput.trim()
    );
  };

  const clearSearch = () => {
    setSearchInput("");
    setAppliedSearch("");
    setPage(1);
  };

  // =====================================================
  // Send Message
  // =====================================================

  const handleSendMessage = async (
    event
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const cleanTitle =
      title.trim();

    const cleanBody =
      body.trim();

    if (!cleanTitle) {
      setError(
        "عنوان پیام را وارد کنید."
      );

      return;
    }

    if (!cleanBody) {
      setError(
        "متن پیام را وارد کنید."
      );

      return;
    }

    if (
      sendMode === "user" &&
      !selectedUserId
    ) {
      setError(
        "یک کاربر را برای دریافت پیام انتخاب کنید."
      );

      return;
    }

    try {
      setSending(true);

      let path = "";
      let payload = {};

      if (
        sendMode === "user"
      ) {
        path =
          "/api/Message/send-user";

        payload = {
          userId:
            Number(
              selectedUserId
            ),

          title:
            cleanTitle,

          body:
            cleanBody,
        };
      } else {
        path =
          "/api/Message/send-all";

        payload = {
          title:
            cleanTitle,

          body:
            cleanBody,
        };
      }

      const response =
        await adminFetch(
          path,
          {
            method: "POST",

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
            "ارسال پیام ناموفق بود."
        );
      }

      setTitle("");
      setBody("");

      clearRecipient();

      setSuccess(
        sendMode === "user"
          ? `پیام با موفقیت برای ${
              selectedUsername ||
              "کاربر"
            } ارسال شد.`
          : "پیام با موفقیت برای همه کاربران ارسال شد."
      );

      if (page !== 1) {
        setPage(1);
      } else {
        await fetchMessages(
          true
        );
      }
    } catch (err) {
      console.error(
        "Send Message Error:",
        err
      );

      setError(
        err.message ||
          "خطا در ارسال پیام."
      );
    } finally {
      setSending(false);
    }
  };

  // =====================================================
  // Delete Message
  // =====================================================

  const deleteMessage = async (
    message
  ) => {
    const confirmed =
      window.confirm(
        `آیا از حذف پیام "${message.title}" مطمئن هستید؟`
      );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      setWorkingId(
        message.id
      );

      const response =
        await adminFetch(
          `/api/Message/${message.id}`,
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
            "حذف پیام ناموفق بود."
        );
      }

      setSuccess(
        "پیام با موفقیت حذف شد."
      );

      if (
        messages.length === 1 &&
        page > 1
      ) {
        setPage(
          (prev) =>
            prev - 1
        );
      } else {
        await fetchMessages(
          true
        );
      }
    } catch (err) {
      console.error(
        "Delete Message Error:",
        err
      );

      setError(
        err.message ||
          "خطا در حذف پیام."
      );
    } finally {
      setWorkingId(null);
    }
  };

  // =====================================================
  // Page Size
  // =====================================================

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
  // Type Filter
  // =====================================================

  const changeTypeFilter = (
    value
  ) => {
    setTypeFilter(
      value
    );

    setPage(1);
  };

  // =====================================================
  // Loading
  // =====================================================

  if (
    loading &&
    messages.length === 0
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
            در حال دریافت پیام‌ها...
          </p>

        </div>
      </main>
    );
  }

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
              مدیریت پیام‌ها
            </h1>

            <p className="mt-2 text-sm text-white/35">
              ارسال پیام، جستجو، فیلتر و مدیریت تاریخچه
            </p>
          </div>

          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              onClick={() =>
                fetchMessages(
                  true
                )
              }
              disabled={
                refreshing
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
              {refreshing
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
                text-white/70
                transition
                hover:bg-white/10
                hover:text-white
              "
            >
              بازگشت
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
            sm:grid-cols-2
            lg:grid-cols-3
            xl:grid-cols-6
          "
        >
          <StatCard
            title="کل پیام‌ها"
            value={
              stats.totalMessages
            }
          />

          <StatCard
            title="خصوصی"
            value={
              stats.privateMessages
            }
          />

          <StatCard
            title="همگانی"
            value={
              stats.broadcastMessages
            }
          />

          <StatCard
            title="کل دریافت‌ها"
            value={
              stats.totalRecipients
            }
          />

          <StatCard
            title="خوانده‌شده"
            value={
              stats.readRecipients
            }
          />

          <StatCard
            title="خوانده‌نشده"
            value={
              stats.unreadRecipients
            }
          />
        </section>

        {/* =================================================
            SEND MESSAGE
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
          <div className="mb-6">
            <h2 className="text-lg font-bold">
              ارسال پیام جدید
            </h2>

            <p className="mt-1 text-xs text-white/30">
              برای پیام خصوصی، گیرنده را با نام کاربری جستجو کنید.
            </p>
          </div>

          <form
            onSubmit={
              handleSendMessage
            }
          >
            {/* SEND MODE */}

            <div className="mb-5">
              <label className={labelClass}>
                نوع ارسال
              </label>

              <div className="grid gap-3 sm:grid-cols-2">

                <button
                  type="button"
                  onClick={() => {
                    setSendMode(
                      "user"
                    );
                  }}
                  className={`
                    rounded-2xl
                    border
                    px-5
                    py-4
                    text-sm
                    transition

                    ${
                      sendMode ===
                      "user"
                        ? "border-white/30 bg-white text-black"
                        : "border-white/10 bg-white/[0.03] text-white/60 hover:bg-white/[0.06]"
                    }
                  `}
                >
                  ارسال به یک کاربر
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSendMode(
                      "all"
                    );

                    clearRecipient();
                  }}
                  className={`
                    rounded-2xl
                    border
                    px-5
                    py-4
                    text-sm
                    transition

                    ${
                      sendMode ===
                      "all"
                        ? "border-white/30 bg-white text-black"
                        : "border-white/10 bg-white/[0.03] text-white/60 hover:bg-white/[0.06]"
                    }
                  `}
                >
                  ارسال به همه کاربران
                </button>

              </div>
            </div>

            {/* RECIPIENT SEARCH */}

            {sendMode ===
              "user" && (
              <div className="mb-5">

                <label className={labelClass}>
                  جستجوی گیرنده
                </label>

                <div className="relative">

                  <input
                    type="text"
                    value={
                      recipientSearch
                    }
                    onChange={(
                      event
                    ) => {
                      setRecipientSearch(
                        event.target.value
                      );

                      if (
                        selectedUserId
                      ) {
                        setSelectedUserId(
                          ""
                        );

                        setSelectedUsername(
                          ""
                        );
                      }
                    }}
                    placeholder="حداقل ۲ حرف از نام کاربری یا ID..."
                    className={inputClass}
                    autoComplete="off"
                  />

                  {searchingRecipients && (
                    <span
                      className="
                        absolute
                        left-4
                        top-1/2
                        -translate-y-1/2
                        text-xs
                        text-white/30
                      "
                    >
                      در حال جستجو...
                    </span>
                  )}

                  {recipientResults.length >
                    0 && (
                    <div
                      className="
                        absolute
                        left-0
                        right-0
                        top-[calc(100%+8px)]
                        z-30
                        max-h-64
                        overflow-y-auto
                        rounded-2xl
                        border
                        border-white/10
                        bg-[#111]
                        p-2
                        shadow-2xl
                      "
                    >
                      {recipientResults.map(
                        (user) => (
                          <button
                            key={
                              user.id
                            }
                            type="button"
                            onClick={() =>
                              selectRecipient(
                                user
                              )
                            }
                            className="
                              flex
                              w-full
                              items-center
                              justify-between
                              rounded-xl
                              px-4
                              py-3
                              text-right
                              transition
                              hover:bg-white/[0.06]
                            "
                          >
                            <span className="text-sm text-white/75">
                              {user.username}
                            </span>

                            <span className="text-xs text-white/25">
                              ID: {user.id}
                            </span>
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>

                {selectedUserId && (
                  <div
                    className="
                      mt-3
                      flex
                      items-center
                      justify-between
                      rounded-2xl
                      border
                      border-green-500/20
                      bg-green-500/10
                      px-4
                      py-3
                    "
                  >
                    <div>
                      <p className="text-xs text-green-300/60">
                        گیرنده انتخاب‌شده
                      </p>

                      <p className="mt-1 text-sm font-medium text-green-300">
                        {selectedUsername}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={
                        clearRecipient
                      }
                      className="
                        rounded-xl
                        border
                        border-green-500/20
                        px-3
                        py-2
                        text-xs
                        text-green-300
                        transition
                        hover:bg-green-500/10
                      "
                    >
                      تغییر گیرنده
                    </button>
                  </div>
                )}

                {!selectedUserId &&
                  recipientSearch
                    .trim()
                    .length >= 2 &&
                  !searchingRecipients &&
                  recipientResults.length ===
                    0 && (
                    <p className="mt-2 text-xs text-white/25">
                      کاربر فعالی با این عبارت پیدا نشد.
                    </p>
                  )}

              </div>
            )}

            {/* TITLE */}

            <div className="mb-5">
              <label className={labelClass}>
                عنوان پیام
              </label>

              <input
                type="text"
                value={title}
                onChange={(
                  event
                ) =>
                  setTitle(
                    event.target.value
                  )
                }
                placeholder="مثلاً اطلاعیه خدمات"
                className={inputClass}
              />
            </div>

            {/* BODY */}

            <div>
              <label className={labelClass}>
                متن پیام
              </label>

              <textarea
                value={body}
                onChange={(
                  event
                ) =>
                  setBody(
                    event.target.value
                  )
                }
                rows={6}
                placeholder="متن پیام را بنویسید..."
                className={textareaClass}
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">

              <button
                type="submit"
                disabled={
                  sending ||
                  (
                    sendMode ===
                      "user" &&
                    !selectedUserId
                  )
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
                {sending
                  ? "در حال ارسال..."
                  : sendMode ===
                      "user"
                    ? "ارسال پیام"
                    : "ارسال برای همه"}
              </button>

              {sendMode ===
                "all" && (
                <p className="text-xs text-white/30">
                  این پیام برای تمام Userهای فعال ارسال می‌شود.
                </p>
              )}

            </div>
          </form>
        </section>

        {/* =================================================
            HISTORY FILTERS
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
          <div className="mb-5">
            <h2 className="font-bold">
              جستجو و فیلتر تاریخچه
            </h2>

            <p className="mt-1 text-xs text-white/30">
              جستجو در عنوان، متن، ID پیام و نام ارسال‌کننده
            </p>
          </div>

          <form
            onSubmit={
              handleSearch
            }
            className="
              grid
              gap-3
              lg:grid-cols-[1fr_auto_auto_auto]
            "
          >
            <input
              type="text"
              value={
                searchInput
              }
              onChange={(
                event
              ) =>
                setSearchInput(
                  event.target.value
                )
              }
              placeholder="جستجوی پیام..."
              className={inputClass}
            />

            <select
              value={
                typeFilter
              }
              onChange={(
                event
              ) =>
                changeTypeFilter(
                  event.target.value
                )
              }
              className={inputClass}
            >
              <option
                value="all"
                className="bg-[#111]"
              >
                همه پیام‌ها
              </option>

              <option
                value="private"
                className="bg-[#111]"
              >
                فقط خصوصی
              </option>

              <option
                value="broadcast"
                className="bg-[#111]"
              >
                فقط همگانی
              </option>
            </select>

            <button
              type="submit"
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
              جستجو
            </button>

            {(appliedSearch ||
              searchInput) && (
              <button
                type="button"
                onClick={
                  clearSearch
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
                پاک کردن
              </button>
            )}
          </form>

          {appliedSearch && (
            <p className="mt-4 text-xs text-white/35">
              نتایج برای:{" "}
              <span className="text-white/70">
                {appliedSearch}
              </span>
            </p>
          )}
        </section>

        {/* =================================================
            HISTORY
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
              sm:flex-row
              sm:items-center
              sm:justify-between
              md:p-7
            "
          >
            <div>
              <h2 className="font-bold">
                تاریخچه پیام‌ها
              </h2>

              <p className="mt-1 text-xs text-white/30">
                {pagination.totalCount} نتیجه
                {" • "}
                صفحه {pagination.page} از{" "}
                {pagination.totalPages}
              </p>
            </div>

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
                  py-2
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

          {loading ? (
            <div className="px-5 py-16 text-center text-sm text-white/30">
              در حال دریافت نتایج...
            </div>
          ) : messages.length ===
            0 ? (
            <div className="px-5 py-16 text-center text-sm text-white/30">
              پیامی مطابق جستجو یا فیلتر فعلی پیدا نشد.
            </div>
          ) : (
            <div className="divide-y divide-white/10">

              {messages.map(
                (message) => {
                  const busy =
                    workingId ===
                    message.id;

                  return (
                    <div
                      key={
                        message.id
                      }
                      className="
                        p-5
                        md:p-6
                      "
                    >
                      <div
                        className="
                          flex
                          flex-col
                          gap-5
                          lg:flex-row
                          lg:items-start
                          lg:justify-between
                        "
                      >
                        <div className="min-w-0 flex-1">

                          <div className="flex flex-wrap items-center gap-2">

                            <h3 className="font-semibold">
                              {message.title}
                            </h3>

                            <span
                              className={`
                                rounded-full
                                px-2.5
                                py-1
                                text-[10px]

                                ${
                                  message.isBroadcast
                                    ? "bg-blue-500/10 text-blue-300"
                                    : "bg-purple-500/10 text-purple-300"
                                }
                              `}
                            >
                              {message.isBroadcast
                                ? "همگانی"
                                : "خصوصی"}
                            </span>

                            <span
                              className="
                                rounded-full
                                border
                                border-white/10
                                bg-white/[0.03]
                                px-2.5
                                py-1
                                text-[10px]
                                text-white/30
                              "
                            >
                              ID: {message.id}
                            </span>

                          </div>

                          <p
                            className="
                              mt-3
                              line-clamp-3
                              whitespace-pre-wrap
                              text-sm
                              leading-7
                              text-white/50
                            "
                          >
                            {message.body}
                          </p>

                          <div
                            className="
                              mt-4
                              flex
                              flex-wrap
                              gap-4
                              text-xs
                              text-white/25
                            "
                          >
                            <span>
                              ارسال‌کننده:{" "}
                              {message.createdBy ||
                                "Admin"}
                            </span>

                            <span>
                              {new Date(
                                message.createdAt
                              ).toLocaleString(
                                "fa-IR"
                              )}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">

                          <SmallStat
                            label="دریافت"
                            value={
                              message.recipientCount
                            }
                          />

                          <SmallStat
                            label="خوانده"
                            value={
                              message.readCount
                            }
                          />

                          <SmallStat
                            label="نخوانده"
                            value={
                              message.unreadCount
                            }
                          />

                          <button
                            type="button"
                            disabled={
                              busy
                            }
                            onClick={() =>
                              deleteMessage(
                                message
                              )
                            }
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
                            {busy
                              ? "..."
                              : "حذف"}
                          </button>

                        </div>
                      </div>
                    </div>
                  );
                }
              )}

            </div>
          )}

          {/* Pagination */}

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
              md:px-7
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
              {" پیام"}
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
                className={paginationButtonClass}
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
                className={paginationButtonClass}
              >
                بعدی
              </button>

            </div>
          </div>
        </section>

      </div>
    </main>
  );
};

// =====================================================
// Components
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
      p-5
    "
  >
    <p className="text-xs text-white/30">
      {title}
    </p>

    <p className="mt-3 text-2xl font-bold">
      {value}
    </p>
  </div>
);

const SmallStat = ({
  label,
  value,
}) => (
  <div
    className="
      min-w-[70px]
      rounded-xl
      border
      border-white/10
      bg-white/[0.03]
      px-3
      py-2
      text-center
    "
  >
    <p className="text-[10px] text-white/30">
      {label}
    </p>

    <p className="mt-1 text-sm font-semibold">
      {value ?? 0}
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
  resize-y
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

const paginationButtonClass = `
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
`;

export default AdminMessages;