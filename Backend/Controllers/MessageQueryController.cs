using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/Message")]
    [Authorize(Roles = "Admin")]
    public class MessageQueryController : ControllerBase
    {
        private readonly AppDbContext _context;

        public MessageQueryController(
            AppDbContext context
        )
        {
            _context = context;
        }

        // =====================================================
        // GET: api/Message/query
        //
        // Server-side Search + Filter + Pagination
        //
        // type:
        // all | private | broadcast
        //
        // Example:
        // /api/Message/query?search=تحویل&type=private&page=1&pageSize=25
        // =====================================================

        [HttpGet("query")]
        public async Task<IActionResult> QueryMessages(
            [FromQuery] string? search = null,
            [FromQuery] string type = "all",
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 25
        )
        {
            // =============================================
            // Pagination validation
            // =============================================

            if (page < 1)
            {
                page = 1;
            }

            var allowedPageSizes =
                new[] { 25, 50, 100 };

            if (!allowedPageSizes.Contains(pageSize))
            {
                pageSize = 25;
            }

            var query =
                _context.Messages
                    .AsNoTracking()
                    .AsQueryable();

            // =============================================
            // Search
            // Title + Body + Message ID + Creator username
            // =============================================

            if (!string.IsNullOrWhiteSpace(search))
            {
                var cleanSearch =
                    search.Trim();

                if (int.TryParse(
                        cleanSearch,
                        out var searchId))
                {
                    query =
                        query.Where(m =>
                            m.Id == searchId ||
                            m.Title.Contains(cleanSearch) ||
                            m.Body.Contains(cleanSearch) ||
                            (
                                m.CreatedByUser != null &&
                                m.CreatedByUser.Username.Contains(
                                    cleanSearch
                                )
                            )
                        );
                }
                else
                {
                    query =
                        query.Where(m =>
                            m.Title.Contains(cleanSearch) ||
                            m.Body.Contains(cleanSearch) ||
                            (
                                m.CreatedByUser != null &&
                                m.CreatedByUser.Username.Contains(
                                    cleanSearch
                                )
                            )
                        );
                }
            }

            // =============================================
            // Type filter
            // =============================================

            type =
                type?
                    .Trim()
                    .ToLowerInvariant()
                ?? "all";

            if (type == "broadcast")
            {
                query =
                    query.Where(m =>
                        m.IsBroadcast
                    );
            }
            else if (
                type == "private" ||
                type == "user"
            )
            {
                query =
                    query.Where(m =>
                        !m.IsBroadcast
                    );
            }
            else if (type != "all")
            {
                return BadRequest(new
                {
                    message =
                        "فیلتر نوع پیام معتبر نیست."
                });
            }

            // =============================================
            // Count after current filters
            // =============================================

            var totalCount =
                await query.CountAsync();

            var totalPages =
                totalCount == 0
                    ? 1
                    : (int)Math.Ceiling(
                        totalCount /
                        (double)pageSize
                    );

            if (page > totalPages)
            {
                page = totalPages;
            }

            // =============================================
            // Current page
            // =============================================

            var items =
                await query
                    .OrderByDescending(m =>
                        m.CreatedAt
                    )
                    .ThenByDescending(m =>
                        m.Id
                    )
                    .Skip(
                        (page - 1) *
                        pageSize
                    )
                    .Take(pageSize)
                    .Select(m => new
                    {
                        m.Id,
                        m.Title,
                        m.Body,
                        m.IsBroadcast,
                        m.CreatedAt,

                        CreatedBy =
                            m.CreatedByUser != null
                                ? m.CreatedByUser.Username
                                : "Admin",

                        RecipientCount =
                            m.Recipients.Count(),

                        ReadCount =
                            m.Recipients.Count(r =>
                                r.IsRead
                            ),

                        UnreadCount =
                            m.Recipients.Count(r =>
                                !r.IsRead
                            )
                    })
                    .ToListAsync();

            // =============================================
            // Global statistics
            // =============================================

            var totalMessages =
                await _context.Messages
                    .AsNoTracking()
                    .CountAsync();

            var broadcastMessages =
                await _context.Messages
                    .AsNoTracking()
                    .CountAsync(m =>
                        m.IsBroadcast
                    );

            var privateMessages =
                totalMessages -
                broadcastMessages;

            var totalRecipients =
                await _context.MessageRecipients
                    .AsNoTracking()
                    .CountAsync();

            var readRecipients =
                await _context.MessageRecipients
                    .AsNoTracking()
                    .CountAsync(r =>
                        r.IsRead
                    );

            var unreadRecipients =
                totalRecipients -
                readRecipients;

            return Ok(new
            {
                items,

                pagination = new
                {
                    page,
                    pageSize,
                    totalCount,
                    totalPages,

                    hasPreviousPage =
                        page > 1,

                    hasNextPage =
                        page < totalPages
                },

                stats = new
                {
                    totalMessages,
                    privateMessages,
                    broadcastMessages,
                    totalRecipients,
                    readRecipients,
                    unreadRecipients
                }
            });
        }

        // =====================================================
        // GET: api/Message/recipient-search
        //
        // Search active Role=User recipients
        //
        // Example:
        // /api/Message/recipient-search?search=nima&limit=10
        // =====================================================

        [HttpGet("recipient-search")]
        public async Task<IActionResult> SearchRecipients(
            [FromQuery] string? search = null,
            [FromQuery] int limit = 10
        )
        {
            if (limit < 1)
            {
                limit = 10;
            }

            if (limit > 20)
            {
                limit = 20;
            }

            var cleanSearch =
                search?.Trim() ?? "";

            if (cleanSearch.Length < 2)
            {
                return Ok(new
                {
                    items =
                        Array.Empty<object>()
                });
            }

            var query =
                _context.Users
                    .AsNoTracking()
                    .Where(u =>
                        u.Role == "User" &&
                        u.IsActive
                    );

            if (int.TryParse(
                    cleanSearch,
                    out var searchId))
            {
                query =
                    query.Where(u =>
                        u.Id == searchId ||
                        u.Username.Contains(
                            cleanSearch
                        )
                    );
            }
            else
            {
                query =
                    query.Where(u =>
                        u.Username.Contains(
                            cleanSearch
                        )
                    );
            }

            var items =
                await query
                    .OrderBy(u =>
                        u.Username
                    )
                    .ThenBy(u =>
                        u.Id
                    )
                    .Take(limit)
                    .Select(u => new
                    {
                        u.Id,
                        u.Username
                    })
                    .ToListAsync();

            return Ok(new
            {
                items
            });
        }
    }
}