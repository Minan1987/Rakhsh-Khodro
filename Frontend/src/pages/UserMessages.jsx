import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

const UserMessages = () => {
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);

  const [loading, setLoading] = useState(true);
  const [openingId, setOpeningId] = useState(null);

  const [error, setError] = useState("");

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
  // User API Helper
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

    if (response.status === 401) {
      logout();

      throw new Error(
        "نشست شما منقضی شده است."
      );
    }

    if (response.status === 403) {
      throw new Error(
        "شما دسترسی User ندارید."
      );
    }

    return response;
  };

  // =====================================================
  // Fetch Inbox
  // GET /api/MyMessages
  // =====================================================

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await userFetch(
          "/api/MyMessages"
        );

      const data = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "دریافت پیام‌ها ناموفق بود."
        );
      }

      setMessages(
        Array.isArray(data)
          ? data
          : []
      );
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
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  // =====================================================
  // Open Message
  // GET /api/MyMessages/{messageId}
  // با باز شدن، Read می‌شود
  // =====================================================

  const openMessage = async (
    message
  ) => {
    try {
      setOpeningId(
        message.messageId
      );

      setError("");

      const response =
        await userFetch(
          `/api/MyMessages/${message.messageId}`
        );

      const data = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "دریافت پیام ناموفق بود."
        );
      }

setSelectedMessage(data);

// همان پیام را در لیست Read کن
setMessages((prev) =>
  prev.map((item) =>
    item.messageId === message.messageId
      ? {
          ...item,
          isRead: true,
          readAt:
            data.readAt ||
            new Date().toISOString(),
        }
      : item
  )
);

// به Header اطلاع بده تعداد پیام‌های خوانده‌نشده تغییر کرده
window.dispatchEvent(
  new Event("userMessagesUpdated")
);
    } catch (err) {
      console.error(
        "Open Message Error:",
        err
      );

      setError(
        err.message ||
          "خطا در باز کردن پیام."
      );
    } finally {
      setOpeningId(null);
    }
  };

  // =====================================================
  // Mark As Read
  // PATCH /api/MyMessages/{messageId}/read
  // =====================================================

  const markAsRead = async (
    messageId
  ) => {
    try {
      const response =
        await userFetch(
          `/api/MyMessages/${messageId}/read`,
          {
            method: "PATCH",
          }
        );

      const data = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "ثبت وضعیت پیام ناموفق بود."
        );
      }

setMessages((prev) =>
  prev.map((item) =>
    item.messageId === messageId
      ? {
          ...item,
          isRead: true,
          readAt:
            new Date().toISOString(),
        }
      : item
  )
);

// به Header اطلاع بده تعداد پیام‌های خوانده‌نشده تغییر کرده
window.dispatchEvent(
  new Event("userMessagesUpdated")
);
    } catch (err) {
      console.error(
        "Mark Read Error:",
        err
      );

      setError(
        err.message ||
          "خطا در ثبت پیام."
      );
    }
  };

  // =====================================================
  // Stats
  // =====================================================

  const stats = useMemo(() => {
    const total = messages.length;

    const unread =
      messages.filter(
        (item) =>
          !item.isRead
      ).length;

    const read =
      total - unread;

    return {
      total,
      unread,
      read,
    };
  }, [messages]);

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
      <div className="mx-auto max-w-6xl">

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
              RAKHSH KHODRO
            </p>

            <h1 className="text-2xl font-bold md:text-3xl">
              پیام‌های من
            </h1>

            <p className="mt-2 text-sm text-white/35">
              پیام‌ها و اطلاعیه‌های مدیریت
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={fetchMessages}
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
              "
            >
              بروزرسانی
            </button>

            <button
              type="button"
              onClick={() =>
                navigate("/user")
              }
              className="
                rounded-xl
                bg-white
                px-5
                py-3
                text-sm
                font-semibold
                text-black
                transition
                hover:bg-white/90
              "
            >
              بازگشت
            </button>
          </div>
        </div>

        {/* =================================================
            ERROR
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

        {/* =================================================
            STATS
        ================================================= */}

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <StatCard
            title="کل پیام‌ها"
            value={stats.total}
          />

          <StatCard
            title="خوانده‌نشده"
            value={stats.unread}
          />

          <StatCard
            title="خوانده‌شده"
            value={stats.read}
          />
        </div>

        {/* =================================================
            MESSAGES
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
              border-b
              border-white/10
              p-5
              md:p-7
            "
          >
            <h2 className="font-bold">
              صندوق پیام‌ها
            </h2>

            <p className="mt-1 text-xs text-white/30">
              {stats.unread > 0
                ? `${stats.unread} پیام خوانده‌نشده دارید.`
                : "تمام پیام‌ها خوانده شده‌اند."}
            </p>
          </div>

          {messages.length === 0 ? (
            <div
              className="
                px-5
                py-20
                text-center
              "
            >
              <div className="text-4xl">
                ✉️
              </div>

              <p className="mt-4 text-sm text-white/30">
                هنوز پیامی برای شما ارسال نشده است.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/10">

              {messages.map(
                (message) => {
                  const opening =
                    openingId ===
                    message.messageId;

                  return (
                    <div
                      key={
                        message.recipientId
                      }
                      className={`
                        relative
                        p-5
                        transition
                        md:p-6

                        ${
                          !message.isRead
                            ? "bg-white/[0.035]"
                            : ""
                        }
                      `}
                    >
                      {!message.isRead && (
                        <div
                          className="
                            absolute
                            right-0
                            top-0
                            h-full
                            w-[3px]
                            bg-white
                          "
                        />
                      )}

                      <div
                        className="
                          flex
                          flex-col
                          gap-5
                          md:flex-row
                          md:items-center
                          md:justify-between
                        "
                      >
                        <button
                          type="button"
                          onClick={() =>
                            openMessage(
                              message
                            )
                          }
                          disabled={opening}
                          className="
                            flex-1
                            text-right
                            disabled:opacity-50
                          "
                        >
                          <div className="flex flex-wrap items-center gap-2">

                            {!message.isRead && (
                              <span
                                className="
                                  rounded-full
                                  bg-white
                                  px-2
                                  py-1
                                  text-[10px]
                                  font-semibold
                                  text-black
                                "
                              >
                                جدید
                              </span>
                            )}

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
                                ? "اطلاعیه عمومی"
                                : "پیام خصوصی"}
                            </span>

                          </div>

                          <h3
                            className={`
                              mt-3
                              text-base

                              ${
                                !message.isRead
                                  ? "font-bold text-white"
                                  : "font-medium text-white/70"
                              }
                            `}
                          >
                            {message.title}
                          </h3>

                          <p
                            className="
                              mt-2
                              line-clamp-2
                              text-sm
                              leading-6
                              text-white/35
                            "
                          >
                            {message.body}
                          </p>

                          <p className="mt-3 text-xs text-white/20">
                            {new Date(
                              message.createdAt
                            ).toLocaleString(
                              "fa-IR"
                            )}
                          </p>
                        </button>

                        <div className="flex flex-shrink-0 gap-2">

                          {!message.isRead && (
                            <button
                              type="button"
                              onClick={() =>
                                markAsRead(
                                  message.messageId
                                )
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
                              "
                            >
                              خوانده شد
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={
                              opening
                            }
                            onClick={() =>
                              openMessage(
                                message
                              )
                            }
                            className="
                              rounded-xl
                              bg-white
                              px-4
                              py-2.5
                              text-xs
                              font-semibold
                              text-black
                              transition
                              hover:bg-white/90
                              disabled:opacity-50
                            "
                          >
                            {opening
                              ? "..."
                              : "مشاهده"}
                          </button>

                        </div>
                      </div>
                    </div>
                  );
                }
              )}

            </div>
          )}
        </section>
      </div>

      {/* =================================================
          MESSAGE MODAL
      ================================================= */}

      {selectedMessage && (
        <div
          className="
            fixed
            inset-0
            z-50
            flex
            items-center
            justify-center
            bg-black/80
            px-4
            backdrop-blur-sm
          "
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setSelectedMessage(
                null
              );
            }
          }}
        >
          <div
            className="
              max-h-[85vh]
              w-full
              max-w-2xl
              overflow-y-auto
              rounded-3xl
              border
              border-white/10
              bg-[#111]
              p-6
              shadow-2xl
              md:p-8
            "
          >
            <div className="flex items-start justify-between gap-5">

              <div>
                <span
                  className={`
                    rounded-full
                    px-2.5
                    py-1
                    text-[10px]

                    ${
                      selectedMessage.isBroadcast
                        ? "bg-blue-500/10 text-blue-300"
                        : "bg-purple-500/10 text-purple-300"
                    }
                  `}
                >
                  {selectedMessage.isBroadcast
                    ? "اطلاعیه عمومی"
                    : "پیام خصوصی"}
                </span>

                <h2 className="mt-4 text-xl font-bold">
                  {selectedMessage.title}
                </h2>

                <p className="mt-2 text-xs text-white/25">
                  {new Date(
                    selectedMessage.createdAt
                  ).toLocaleString(
                    "fa-IR"
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedMessage(
                    null
                  )
                }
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
                  bg-white/[0.04]
                  text-xl
                  text-white/60
                  transition
                  hover:bg-white/10
                  hover:text-white
                "
              >
                ×
              </button>
            </div>

            <div
              className="
                mt-7
                whitespace-pre-wrap
                border-t
                border-white/10
                pt-7
                text-sm
                leading-8
                text-white/70
              "
            >
              {selectedMessage.body}
            </div>

            {selectedMessage.readAt && (
              <p className="mt-7 text-xs text-white/20">
                خوانده شده در:{" "}
                {new Date(
                  selectedMessage.readAt
                ).toLocaleString(
                  "fa-IR"
                )}
              </p>
            )}
          </div>
        </div>
      )}
    </main>
  );
};

// =====================================================
// Components
// =====================================================

const StatCard = ({
  title,
  value,
}) => {
  return (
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
};

export default UserMessages;