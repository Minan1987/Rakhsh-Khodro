using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;
using RakhshKhodroAPI.Models;
using System.Security.Claims;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class MessageController : ControllerBase
    {
        private readonly AppDbContext _context;

        public MessageController(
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
        // GET: api/Message
        // لیست پیام‌های ارسال‌شده توسط Admin
        // =====================================================

        [HttpGet]
        public async Task<IActionResult> GetMessages()
        {
            var messages =
                await _context.Messages
                    .AsNoTracking()
                    .Include(x => x.CreatedByUser)
                    .Include(x => x.Recipients)
                    .OrderByDescending(
                        x => x.CreatedAt
                    )
                    .Select(x => new
                    {
                        x.Id,
                        x.Title,
                        x.Body,
                        x.IsBroadcast,
                        x.CreatedAt,

                        CreatedBy = x.CreatedByUser != null
                            ? x.CreatedByUser.Username
                            : "",

                        RecipientCount =
                            x.Recipients.Count,

                        ReadCount =
                            x.Recipients.Count(r =>
                                r.IsRead
                            ),

                        UnreadCount =
                            x.Recipients.Count(r =>
                                !r.IsRead
                            )
                    })
                    .ToListAsync();

            return Ok(messages);
        }

        // =====================================================
        // GET: api/Message/5
        // جزئیات پیام
        // =====================================================

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetMessage(
            int id)
        {
            var message =
                await _context.Messages
                    .AsNoTracking()
                    .Where(x =>
                        x.Id == id
                    )
                    .Select(x => new
                    {
                        x.Id,
                        x.Title,
                        x.Body,
                        x.IsBroadcast,
                        x.CreatedAt,

                        CreatedBy =
                            x.CreatedByUser != null
                                ? x.CreatedByUser.Username
                                : "",

                        Recipients =
                            x.Recipients
                                .OrderBy(r =>
                                    r.User != null
                                        ? r.User.Username
                                        : ""
                                )
                                .Select(r => new
                                {
                                    r.UserId,

                                    Username =
                                        r.User != null
                                            ? r.User.Username
                                            : "",

                                    Role =
                                        r.User != null
                                            ? r.User.Role
                                            : "",

                                    r.IsRead,
                                    r.ReadAt
                                })
                                .ToList()
                    })
                    .FirstOrDefaultAsync();

            if (message == null)
            {
                return NotFound(new
                {
                    message =
                        "پیام مورد نظر پیدا نشد."
                });
            }

            return Ok(message);
        }

        // =====================================================
        // POST: api/Message/send-user
        // ارسال پیام به یک User
        // =====================================================

        [HttpPost("send-user")]
        public async Task<IActionResult> SendToUser(
            [FromBody] SendUserMessageRequest request)
        {
            var adminId =
                GetCurrentUserId();

            if (adminId == null)
            {
                return Unauthorized(new
                {
                    message =
                        "اطلاعات Admin معتبر نیست."
                });
            }

            if (request == null)
            {
                return BadRequest(new
                {
                    message =
                        "اطلاعات پیام ارسال نشده است."
                });
            }

            if (string.IsNullOrWhiteSpace(
                    request.Title))
            {
                return BadRequest(new
                {
                    message =
                        "عنوان پیام الزامی است."
                });
            }

            if (string.IsNullOrWhiteSpace(
                    request.Body))
            {
                return BadRequest(new
                {
                    message =
                        "متن پیام الزامی است."
                });
            }

            var user =
                await _context.Users
                    .FirstOrDefaultAsync(x =>
                        x.Id == request.UserId
                    );

            if (user == null)
            {
                return NotFound(new
                {
                    message =
                        "کاربر مورد نظر پیدا نشد."
                });
            }

            if (!user.IsActive)
            {
                return BadRequest(new
                {
                    message =
                        "کاربر مورد نظر غیرفعال است."
                });
            }

            if (!user.Role.Equals(
                    "User",
                    StringComparison.OrdinalIgnoreCase))
            {
                return BadRequest(new
                {
                    message =
                        "پیام خصوصی این بخش فقط برای کاربران با Role = User قابل ارسال است."
                });
            }

            var message = new Message
            {
                Title =
                    request.Title.Trim(),

                Body =
                    request.Body.Trim(),

                IsBroadcast = false,

                CreatedByUserId =
                    adminId.Value,

                CreatedAt =
                    DateTime.UtcNow,

                Recipients =
                {
                    new MessageRecipient
                    {
                        UserId =
                            user.Id,

                        IsRead =
                            false
                    }
                }
            };

            _context.Messages.Add(message);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message =
                    "پیام با موفقیت برای کاربر ارسال شد.",

                id =
                    message.Id
            });
        }

        // =====================================================
        // POST: api/Message/send-all
        // ارسال پیام به همه Userهای فعال
        // =====================================================

        [HttpPost("send-all")]
        public async Task<IActionResult> SendToAll(
            [FromBody] SendBroadcastMessageRequest request)
        {
            var adminId =
                GetCurrentUserId();

            if (adminId == null)
            {
                return Unauthorized(new
                {
                    message =
                        "اطلاعات Admin معتبر نیست."
                });
            }

            if (request == null)
            {
                return BadRequest(new
                {
                    message =
                        "اطلاعات پیام ارسال نشده است."
                });
            }

            if (string.IsNullOrWhiteSpace(
                    request.Title))
            {
                return BadRequest(new
                {
                    message =
                        "عنوان پیام الزامی است."
                });
            }

            if (string.IsNullOrWhiteSpace(
                    request.Body))
            {
                return BadRequest(new
                {
                    message =
                        "متن پیام الزامی است."
                });
            }

            var userIds =
                await _context.Users
                    .Where(x =>
                        x.IsActive &&
                        x.Role == "User"
                    )
                    .Select(x =>
                        x.Id
                    )
                    .ToListAsync();

            if (userIds.Count == 0)
            {
                return BadRequest(new
                {
                    message =
                        "هیچ User فعالی برای دریافت پیام وجود ندارد."
                });
            }

            var message = new Message
            {
                Title =
                    request.Title.Trim(),

                Body =
                    request.Body.Trim(),

                IsBroadcast = true,

                CreatedByUserId =
                    adminId.Value,

                CreatedAt =
                    DateTime.UtcNow
            };

            foreach (var userId in userIds)
            {
                message.Recipients.Add(
                    new MessageRecipient
                    {
                        UserId =
                            userId,

                        IsRead =
                            false
                    }
                );
            }

            _context.Messages.Add(message);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message =
                    "پیام با موفقیت برای همه کاربران ارسال شد.",

                id =
                    message.Id,

                recipientCount =
                    userIds.Count
            });
        }

        // =====================================================
        // DELETE: api/Message/5
        // حذف پیام
        // =====================================================

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteMessage(
            int id)
        {
            var message =
                await _context.Messages
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (message == null)
            {
                return NotFound(new
                {
                    message =
                        "پیام مورد نظر پیدا نشد."
                });
            }

            _context.Messages.Remove(
                message
            );

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message =
                    "پیام با موفقیت حذف شد."
            });
        }
    }

    // =========================================================
    // Request Models
    // =========================================================

    public class SendUserMessageRequest
    {
        public int UserId { get; set; }

        public string Title { get; set; } =
            string.Empty;

        public string Body { get; set; } =
            string.Empty;
    }

    public class SendBroadcastMessageRequest
    {
        public string Title { get; set; } =
            string.Empty;

        public string Body { get; set; } =
            string.Empty;
    }
}