using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;
using RakhshKhodroAPI.Services;
using System.Security.Claims;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class MyAccountController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly PasswordHasher _passwordHasher;

        public MyAccountController(
            AppDbContext context,
            PasswordHasher passwordHasher)
        {
            _context = context;
            _passwordHasher = passwordHasher;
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
        // GET: api/MyAccount
        // اطلاعات حساب فعلی
        // =====================================================

        [HttpGet]
        public async Task<IActionResult> GetMyAccount()
        {
            var userId =
                GetCurrentUserId();

            if (userId == null)
            {
                return Unauthorized(new
                {
                    message =
                        "اطلاعات حساب معتبر نیست."
                });
            }

            var user =
                await _context.Users
                    .AsNoTracking()
                    .Where(x =>
                        x.Id == userId.Value
                    )
                    .Select(x => new
                    {
                        x.Id,
                        x.Username,
                        x.Role,
                        x.IsActive,
                        x.CreatedAt
                    })
                    .FirstOrDefaultAsync();

            if (user == null)
            {
                return NotFound(new
                {
                    message =
                        "حساب کاربری پیدا نشد."
                });
            }

            return Ok(user);
        }

        // =====================================================
        // PUT: api/MyAccount/password
        // تغییر رمز حساب فعلی
        // =====================================================

        [HttpPut("password")]
        public async Task<IActionResult> ChangeMyPassword(
            [FromBody] ChangeMyPasswordRequest request)
        {
            var userId =
                GetCurrentUserId();

            if (userId == null)
            {
                return Unauthorized(new
                {
                    message =
                        "اطلاعات حساب معتبر نیست."
                });
            }

            if (request == null)
            {
                return BadRequest(new
                {
                    message =
                        "اطلاعات رمز عبور ارسال نشده است."
                });
            }

            if (string.IsNullOrWhiteSpace(
                    request.CurrentPassword))
            {
                return BadRequest(new
                {
                    message =
                        "رمز عبور فعلی الزامی است."
                });
            }

            if (string.IsNullOrWhiteSpace(
                    request.NewPassword))
            {
                return BadRequest(new
                {
                    message =
                        "رمز عبور جدید الزامی است."
                });
            }

            if (request.NewPassword.Length < 6)
            {
                return BadRequest(new
                {
                    message =
                        "رمز عبور جدید باید حداقل ۶ کاراکتر باشد."
                });
            }

            if (request.CurrentPassword ==
                request.NewPassword)
            {
                return BadRequest(new
                {
                    message =
                        "رمز عبور جدید باید با رمز فعلی متفاوت باشد."
                });
            }

            var user =
                await _context.Users
                    .FirstOrDefaultAsync(x =>
                        x.Id == userId.Value
                    );

            if (user == null)
            {
                return NotFound(new
                {
                    message =
                        "حساب کاربری پیدا نشد."
                });
            }

            if (!_passwordHasher.VerifyPassword(
                    request.CurrentPassword,
                    user.PasswordHash))
            {
                return BadRequest(new
                {
                    message =
                        "رمز عبور فعلی صحیح نیست."
                });
            }

            user.PasswordHash =
                _passwordHasher.HashPassword(
                    request.NewPassword
                );

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message =
                    "رمز عبور با موفقیت تغییر کرد."
            });
        }
    }

    // =========================================================
    // Request Model
    // =========================================================

    public class ChangeMyPasswordRequest
    {
        public string CurrentPassword { get; set; } =
            string.Empty;

        public string NewPassword { get; set; } =
            string.Empty;
    }
}