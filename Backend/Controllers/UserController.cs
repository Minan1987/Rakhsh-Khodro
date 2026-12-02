using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;
using RakhshKhodroAPI.Models;
using RakhshKhodroAPI.Services;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class UserController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly PasswordHasher _passwordHasher;

        public UserController(
            AppDbContext context,
            PasswordHasher passwordHasher)
        {
            _context = context;
            _passwordHasher = passwordHasher;
        }

        // =====================================================
        // Helper - Current Admin Id
        // =====================================================

        private int? GetCurrentUserId()
        {
            var value =
                User.FindFirstValue(
                    ClaimTypes.NameIdentifier
                );

            if (int.TryParse(
                    value,
                    out var userId))
            {
                return userId;
            }

            return null;
        }

        // =====================================================
        // Helper - Normalize Role
        // =====================================================

        private static string? NormalizeRole(
            string? role
        )
        {
            if (string.IsNullOrWhiteSpace(role))
            {
                return null;
            }

            role =
                role.Trim();

            if (role.Equals(
                    "Admin",
                    StringComparison.OrdinalIgnoreCase))
            {
                return "Admin";
            }

            if (role.Equals(
                    "User",
                    StringComparison.OrdinalIgnoreCase))
            {
                return "User";
            }

            if (role.Equals(
                    "BlogEditor",
                    StringComparison.OrdinalIgnoreCase))
            {
                return "BlogEditor";
            }

            return null;
        }

        // =====================================================
        // Helper - Active Admin Count
        // =====================================================

        private async Task<int> GetActiveAdminCount()
        {
            return await _context.Users
                .CountAsync(x =>
                    x.IsActive &&
                    x.Role == "Admin"
                );
        }

        // =====================================================
        // GET: api/User
        // Backward-compatible list
        // =====================================================

        [HttpGet]
        public async Task<IActionResult> GetUsers()
        {
            var currentUserId =
                GetCurrentUserId();

            var users =
                await _context.Users
                    .AsNoTracking()
                    .OrderByDescending(x =>
                        x.CreatedAt
                    )
                    .ThenByDescending(x =>
                        x.Id
                    )
                    .Select(x => new
                    {
                        x.Id,
                        x.Username,
                        x.Role,
                        x.IsActive,
                        x.CreatedAt,

                        IsCurrentUser =
                            currentUserId.HasValue &&
                            x.Id ==
                            currentUserId.Value
                    })
                    .ToListAsync();

            return Ok(users);
        }

        // =====================================================
        // GET: api/User/query
        //
        // Server-side Search + Filter + Pagination
        //
        // Example:
        // /api/User/query?search=nima&role=User&status=active&page=1&pageSize=25
        // =====================================================

        [HttpGet("query")]
        public async Task<IActionResult> QueryUsers(
            [FromQuery] string? search = null,
            [FromQuery] string role = "all",
            [FromQuery] string status = "all",
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 25)
        {
            // =============================================
            // Pagination Validation
            // =============================================

            if (page < 1)
            {
                page = 1;
            }

            var allowedPageSizes =
                new[] { 25, 50, 100 };

            if (!allowedPageSizes.Contains(
                    pageSize))
            {
                pageSize = 25;
            }

            var currentUserId =
                GetCurrentUserId();

            var query =
                _context.Users
                    .AsNoTracking()
                    .AsQueryable();

            // =============================================
            // Search
            // Username or exact numeric ID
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
                        query.Where(x =>
                            x.Id == searchId ||
                            x.Username.Contains(
                                cleanSearch
                            )
                        );
                }
                else
                {
                    query =
                        query.Where(x =>
                            x.Username.Contains(
                                cleanSearch
                            )
                        );
                }
            }

            // =============================================
            // Role Filter
            // all | User | Admin | BlogEditor
            // =============================================

            role =
                role?.Trim() ??
                "all";

            if (!role.Equals(
                    "all",
                    StringComparison.OrdinalIgnoreCase))
            {
                var normalizedRole =
                    NormalizeRole(role);

                if (normalizedRole == null)
                {
                    return BadRequest(new
                    {
                        message =
                            "فیلتر نقش معتبر نیست."
                    });
                }

                query =
                    query.Where(x =>
                        x.Role ==
                        normalizedRole
                    );
            }

            // =============================================
            // Status Filter
            // all | active | inactive
            // =============================================

            status =
                status?
                    .Trim()
                    .ToLowerInvariant()
                ?? "all";

            if (status == "active")
            {
                query =
                    query.Where(x =>
                        x.IsActive
                    );
            }
            else if (status == "inactive")
            {
                query =
                    query.Where(x =>
                        !x.IsActive
                    );
            }
            else if (status != "all")
            {
                return BadRequest(new
                {
                    message =
                        "فیلتر وضعیت معتبر نیست."
                });
            }

            // =============================================
            // Count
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
                page =
                    totalPages;
            }

            // =============================================
            // Page Data
            // =============================================

            var items =
                await query
                    .OrderByDescending(x =>
                        x.CreatedAt
                    )
                    .ThenByDescending(x =>
                        x.Id
                    )
                    .Skip(
                        (page - 1) *
                        pageSize
                    )
                    .Take(
                        pageSize
                    )
                    .Select(x => new
                    {
                        x.Id,
                        x.Username,
                        x.Role,
                        x.IsActive,
                        x.CreatedAt,

                        IsCurrentUser =
                            currentUserId.HasValue &&
                            x.Id ==
                            currentUserId.Value
                    })
                    .ToListAsync();

            // =============================================
            // Overall Stats
            // =============================================

            var totalUsers =
                await _context.Users
                    .AsNoTracking()
                    .CountAsync();

            var activeUsers =
                await _context.Users
                    .AsNoTracking()
                    .CountAsync(x =>
                        x.IsActive
                    );

            var inactiveUsers =
                totalUsers -
                activeUsers;

            var admins =
                await _context.Users
                    .AsNoTracking()
                    .CountAsync(x =>
                        x.Role == "Admin"
                    );

            var normalUsers =
                await _context.Users
                    .AsNoTracking()
                    .CountAsync(x =>
                        x.Role == "User"
                    );

            var blogEditors =
                await _context.Users
                    .AsNoTracking()
                    .CountAsync(x =>
                        x.Role == "BlogEditor"
                    );

            // =============================================
            // Response
            // =============================================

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
                    totalUsers,
                    activeUsers,
                    inactiveUsers,
                    admins,
                    normalUsers,
                    blogEditors
                }
            });
        }

        // =====================================================
        // GET: api/User/5
        // =====================================================

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetUser(
            int id)
        {
            var currentUserId =
                GetCurrentUserId();

            var user =
                await _context.Users
                    .AsNoTracking()
                    .Where(x =>
                        x.Id == id
                    )
                    .Select(x => new
                    {
                        x.Id,
                        x.Username,
                        x.Role,
                        x.IsActive,
                        x.CreatedAt,

                        IsCurrentUser =
                            currentUserId.HasValue &&
                            x.Id ==
                            currentUserId.Value
                    })
                    .FirstOrDefaultAsync();

            if (user == null)
            {
                return NotFound(new
                {
                    message =
                        "کاربر مورد نظر پیدا نشد."
                });
            }

            return Ok(user);
        }

        // =====================================================
        // POST: api/User
        // =====================================================

        [HttpPost]
        public async Task<IActionResult> CreateUser(
            [FromBody] CreateUserRequest request)
        {
            if (request == null)
            {
                return BadRequest(new
                {
                    message =
                        "اطلاعات کاربر ارسال نشده است."
                });
            }

            if (string.IsNullOrWhiteSpace(
                    request.Username))
            {
                return BadRequest(new
                {
                    message =
                        "نام کاربری الزامی است."
                });
            }

            if (string.IsNullOrWhiteSpace(
                    request.Password))
            {
                return BadRequest(new
                {
                    message =
                        "رمز عبور الزامی است."
                });
            }

            if (request.Password.Length < 6)
            {
                return BadRequest(new
                {
                    message =
                        "رمز عبور باید حداقل ۶ کاراکتر باشد."
                });
            }

            var username =
                request.Username.Trim();

            var usernameExists =
                await _context.Users
                    .AnyAsync(x =>
                        x.Username ==
                        username
                    );

            if (usernameExists)
            {
                return Conflict(new
                {
                    message =
                        "این نام کاربری قبلاً استفاده شده است."
                });
            }

            var role =
                NormalizeRole(
                    request.Role
                );

            if (role == null)
            {
                return BadRequest(new
                {
                    message =
                        "نقش کاربر باید User، Admin یا BlogEditor باشد."
                });
            }

            var user =
                new User
                {
                    Username =
                        username,

                    PasswordHash =
                        _passwordHasher
                            .HashPassword(
                                request.Password
                            ),

                    Role =
                        role,

                    IsActive =
                        request.IsActive,

                    CreatedAt =
                        DateTime.UtcNow
                };

            _context.Users.Add(
                user
            );

            await _context
                .SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetUser),
                new
                {
                    id =
                        user.Id
                },
                new
                {
                    user.Id,
                    user.Username,
                    user.Role,
                    user.IsActive,
                    user.CreatedAt
                }
            );
        }

        // =====================================================
        // PUT: api/User/5
        // =====================================================

        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateUser(
            int id,
            [FromBody] UpdateUserRequest request)
        {
            if (request == null)
            {
                return BadRequest(new
                {
                    message =
                        "اطلاعات ویرایش ارسال نشده است."
                });
            }

            var user =
                await _context.Users
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (user == null)
            {
                return NotFound(new
                {
                    message =
                        "کاربر مورد نظر پیدا نشد."
                });
            }

            var currentUserId =
                GetCurrentUserId();

            if (string.IsNullOrWhiteSpace(
                    request.Username))
            {
                return BadRequest(new
                {
                    message =
                        "نام کاربری الزامی است."
                });
            }

            var username =
                request.Username.Trim();

            var usernameExists =
                await _context.Users
                    .AnyAsync(x =>
                        x.Id != id &&
                        x.Username ==
                        username
                    );

            if (usernameExists)
            {
                return Conflict(new
                {
                    message =
                        "این نام کاربری قبلاً استفاده شده است."
                });
            }

            var newRole =
                NormalizeRole(
                    request.Role
                );

            if (newRole == null)
            {
                return BadRequest(new
                {
                    message =
                        "نقش کاربر باید User، Admin یا BlogEditor باشد."
                });
            }

            // Current admin cannot demote or deactivate self
            if (
                currentUserId.HasValue &&
                currentUserId.Value == id
            )
            {
                if (newRole != user.Role)
                {
                    return BadRequest(new
                    {
                        message =
                            "امکان تغییر نقش حساب خودتان وجود ندارد."
                    });
                }

                if (!request.IsActive)
                {
                    return BadRequest(new
                    {
                        message =
                            "امکان غیرفعال کردن حساب خودتان وجود ندارد."
                    });
                }
            }

            // Last active Admin protection
            var removingActiveAdmin =
                user.IsActive &&
                user.Role == "Admin" &&
                (
                    newRole != "Admin" ||
                    !request.IsActive
                );

            if (removingActiveAdmin)
            {
                var activeAdminCount =
                    await GetActiveAdminCount();

                if (activeAdminCount <= 1)
                {
                    return BadRequest(new
                    {
                        message =
                            "امکان تغییر آخرین Admin فعال وجود ندارد."
                    });
                }
            }

            user.Username =
                username;

            user.Role =
                newRole;

            user.IsActive =
                request.IsActive;

            await _context
                .SaveChangesAsync();

            return Ok(new
            {
                message =
                    "اطلاعات کاربر با موفقیت ویرایش شد.",

                user = new
                {
                    user.Id,
                    user.Username,
                    user.Role,
                    user.IsActive,
                    user.CreatedAt
                }
            });
        }

        // =====================================================
        // PUT: api/User/5/password
        // =====================================================

        [HttpPut("{id:int}/password")]
        public async Task<IActionResult> ChangePassword(
            int id,
            [FromBody] ChangePasswordRequest request)
        {
            if (
                request == null ||
                string.IsNullOrWhiteSpace(
                    request.NewPassword)
            )
            {
                return BadRequest(new
                {
                    message =
                        "رمز عبور جدید الزامی است."
                });
            }

            if (
                request.NewPassword.Length < 6
            )
            {
                return BadRequest(new
                {
                    message =
                        "رمز عبور باید حداقل ۶ کاراکتر باشد."
                });
            }

            var user =
                await _context.Users
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (user == null)
            {
                return NotFound(new
                {
                    message =
                        "کاربر مورد نظر پیدا نشد."
                });
            }

            user.PasswordHash =
                _passwordHasher
                    .HashPassword(
                        request.NewPassword
                    );

            await _context
                .SaveChangesAsync();

            return Ok(new
            {
                message =
                    "رمز عبور با موفقیت تغییر کرد."
            });
        }

        // =====================================================
        // PATCH: api/User/5/role
        // =====================================================

        [HttpPatch("{id:int}/role")]
        public async Task<IActionResult> ChangeRole(
            int id,
            [FromBody] ChangeUserRoleRequest request)
        {
            var user =
                await _context.Users
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (user == null)
            {
                return NotFound(new
                {
                    message =
                        "کاربر مورد نظر پیدا نشد."
                });
            }

            var currentUserId =
                GetCurrentUserId();

            if (
                currentUserId.HasValue &&
                currentUserId.Value == id
            )
            {
                return BadRequest(new
                {
                    message =
                        "امکان تغییر نقش حساب خودتان وجود ندارد."
                });
            }

            var newRole =
                NormalizeRole(
                    request?.Role
                );

            if (newRole == null)
            {
                return BadRequest(new
                {
                    message =
                        "نقش کاربر باید User، Admin یا BlogEditor باشد."
                });
            }

            if (
                user.Role == newRole
            )
            {
                return Ok(new
                {
                    message =
                        "نقش کاربر تغییری نکرده است.",

                    user.Id,
                    user.Username,
                    user.Role,
                    user.IsActive
                });
            }

            if (
                user.IsActive &&
                user.Role == "Admin" &&
                newRole != "Admin"
            )
            {
                var activeAdminCount =
                    await GetActiveAdminCount();

                if (activeAdminCount <= 1)
                {
                    return BadRequest(new
                    {
                        message =
                            "امکان تغییر نقش آخرین Admin فعال وجود ندارد."
                    });
                }
            }

            user.Role =
                newRole;

            await _context
                .SaveChangesAsync();

            return Ok(new
            {
                message =
                    "نقش کاربر با موفقیت تغییر کرد.",

                user.Id,
                user.Username,
                user.Role,
                user.IsActive
            });
        }

        // =====================================================
        // PATCH: api/User/5/status
        // =====================================================

        [HttpPatch("{id:int}/status")]
        public async Task<IActionResult> ChangeStatus(
            int id,
            [FromBody] ChangeUserStatusRequest request)
        {
            var user =
                await _context.Users
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (user == null)
            {
                return NotFound(new
                {
                    message =
                        "کاربر مورد نظر پیدا نشد."
                });
            }

            var currentUserId =
                GetCurrentUserId();

            if (
                currentUserId.HasValue &&
                currentUserId.Value == id &&
                !request.IsActive
            )
            {
                return BadRequest(new
                {
                    message =
                        "امکان غیرفعال کردن حساب خودتان وجود ندارد."
                });
            }

            if (
                user.IsActive &&
                user.Role == "Admin" &&
                !request.IsActive
            )
            {
                var activeAdminCount =
                    await GetActiveAdminCount();

                if (activeAdminCount <= 1)
                {
                    return BadRequest(new
                    {
                        message =
                            "امکان غیرفعال کردن آخرین Admin فعال وجود ندارد."
                    });
                }
            }

            user.IsActive =
                request.IsActive;

            await _context
                .SaveChangesAsync();

            return Ok(new
            {
                message =
                    request.IsActive
                        ? "کاربر فعال شد."
                        : "کاربر غیرفعال شد.",

                user = new
                {
                    user.Id,
                    user.Username,
                    user.Role,
                    user.IsActive
                }
            });
        }

        // =====================================================
        // DELETE: api/User/5
        // =====================================================

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteUser(
            int id)
        {
            var currentUserId =
                GetCurrentUserId();

            if (
                currentUserId.HasValue &&
                currentUserId.Value == id
            )
            {
                return BadRequest(new
                {
                    message =
                        "امکان حذف حساب خودتان وجود ندارد."
                });
            }

            var user =
                await _context.Users
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (user == null)
            {
                return NotFound(new
                {
                    message =
                        "کاربر مورد نظر پیدا نشد."
                });
            }

            if (
                user.IsActive &&
                user.Role == "Admin"
            )
            {
                var activeAdminCount =
                    await GetActiveAdminCount();

                if (activeAdminCount <= 1)
                {
                    return BadRequest(new
                    {
                        message =
                            "امکان حذف آخرین Admin فعال وجود ندارد."
                    });
                }
            }

            _context.Users.Remove(
                user
            );

            await _context
                .SaveChangesAsync();

            return Ok(new
            {
                message =
                    "کاربر با موفقیت حذف شد."
            });
        }
    }

    // =========================================================
    // Request Models
    // =========================================================

    public class CreateUserRequest
    {
        public string Username { get; set; } =
            string.Empty;

        public string Password { get; set; } =
            string.Empty;

        public string Role { get; set; } =
            "User";

        public bool IsActive { get; set; } =
            true;
    }

    public class UpdateUserRequest
    {
        public string Username { get; set; } =
            string.Empty;

        public string Role { get; set; } =
            "User";

        public bool IsActive { get; set; } =
            true;
    }

    public class ChangePasswordRequest
    {
        public string NewPassword { get; set; } =
            string.Empty;
    }

    public class ChangeUserStatusRequest
    {
        public bool IsActive { get; set; }
    }

    public class ChangeUserRoleRequest
    {
        public string Role { get; set; } =
            string.Empty;
    }
}