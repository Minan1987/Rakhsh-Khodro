using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;
using System.Security.Claims;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "User")]
    public class MyMessagesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public MyMessagesController(
            AppDbContext context)
        {
            _context = context;
        }

        // =====================================================
        // Helper
        // =====================================================

        private int? GetCurrentUserId()
        {
            var value =
                User.FindFirstValue(
                    ClaimTypes.NameIdentifier
                );

            if (string.IsNullOrWhiteSpace(value))
                return null;

            if (!int.TryParse(
                    value,
                    out var userId))
            {
                return null;
            }

            return userId;
        }

        // =====================================================
        // GET: api/MyMessages
        // Inbox کاربر
        // =====================================================

        [HttpGet]
        public async Task<IActionResult> GetMyMessages()
        {
            var userId =
                GetCurrentUserId();

            if (userId == null)
            {
                return Unauthorized(new
                {
                    message =
                        "اطلاعات کاربر معتبر نیست."
                });
            }

            var messages =
                await _context.MessageRecipients
                    .AsNoTracking()
                    .Where(x =>
                        x.UserId ==
                        userId.Value
                    )
                    .OrderByDescending(x =>
                        x.Message != null
                            ? x.Message.CreatedAt
                            : DateTime.MinValue
                    )
                    .Select(x => new
                    {
                        recipientId =
                            x.Id,

                        messageId =
                            x.MessageId,

                        title =
                            x.Message != null
                                ? x.Message.Title
                                : "",

                        body =
                            x.Message != null
                                ? x.Message.Body
                                : "",

                        isBroadcast =
                            x.Message != null &&
                            x.Message.IsBroadcast,

                        createdAt =
                            x.Message != null
                                ? x.Message.CreatedAt
                                : DateTime.MinValue,

                        x.IsRead,
                        x.ReadAt
                    })
                    .ToListAsync();

            return Ok(messages);
        }

        // =====================================================
        // GET: api/MyMessages/5
        // مشاهده یک پیام
        // =====================================================

        [HttpGet("{messageId:int}")]
        public async Task<IActionResult> GetMyMessage(
            int messageId)
        {
            var userId =
                GetCurrentUserId();

            if (userId == null)
            {
                return Unauthorized(new
                {
                    message =
                        "اطلاعات کاربر معتبر نیست."
                });
            }

            var recipient =
                await _context.MessageRecipients
                    .Include(x =>
                        x.Message
                    )
                    .FirstOrDefaultAsync(x =>
                        x.MessageId ==
                            messageId &&
                        x.UserId ==
                            userId.Value
                    );

            if (recipient == null ||
                recipient.Message == null)
            {
                return NotFound(new
                {
                    message =
                        "پیام مورد نظر پیدا نشد."
                });
            }

            // با باز شدن پیام، خوانده شود
            if (!recipient.IsRead)
            {
                recipient.IsRead =
                    true;

                recipient.ReadAt =
                    DateTime.UtcNow;

                await _context.SaveChangesAsync();
            }

            return Ok(new
            {
                recipient.Message.Id,

                recipient.Message.Title,

                recipient.Message.Body,

                recipient.Message.IsBroadcast,

                recipient.Message.CreatedAt,

                recipient.IsRead,

                recipient.ReadAt
            });
        }

        // =====================================================
        // PATCH: api/MyMessages/5/read
        // خوانده‌شده کردن دستی
        // =====================================================

        [HttpPatch("{messageId:int}/read")]
        public async Task<IActionResult> MarkAsRead(
            int messageId)
        {
            var userId =
                GetCurrentUserId();

            if (userId == null)
            {
                return Unauthorized(new
                {
                    message =
                        "اطلاعات کاربر معتبر نیست."
                });
            }

            var recipient =
                await _context.MessageRecipients
                    .FirstOrDefaultAsync(x =>
                        x.MessageId ==
                            messageId &&
                        x.UserId ==
                            userId.Value
                    );

            if (recipient == null)
            {
                return NotFound(new
                {
                    message =
                        "پیام مورد نظر پیدا نشد."
                });
            }

            if (!recipient.IsRead)
            {
                recipient.IsRead =
                    true;

                recipient.ReadAt =
                    DateTime.UtcNow;

                await _context.SaveChangesAsync();
            }

            return Ok(new
            {
                message =
                    "پیام به عنوان خوانده‌شده ثبت شد."
            });
        }

        // =====================================================
        // GET: api/MyMessages/unread-count
        // تعداد پیام خوانده‌نشده
        // =====================================================

        [HttpGet("unread-count")]
        public async Task<IActionResult> GetUnreadCount()
        {
            var userId =
                GetCurrentUserId();

            if (userId == null)
            {
                return Unauthorized(new
                {
                    message =
                        "اطلاعات کاربر معتبر نیست."
                });
            }

            var count =
                await _context.MessageRecipients
                    .CountAsync(x =>
                        x.UserId ==
                            userId.Value &&
                        !x.IsRead
                    );

            return Ok(new
            {
                count
            });
        }
    }
}