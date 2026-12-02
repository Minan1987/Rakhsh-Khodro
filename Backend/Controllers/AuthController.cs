using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;
using RakhshKhodroAPI.Models;
using RakhshKhodroAPI.Services;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly JwtService _jwtService;
        private readonly PasswordHasher _passwordHasher;
        private readonly CaptchaService _captchaService;

        public AuthController(
            AppDbContext context,
            JwtService jwtService,
            PasswordHasher passwordHasher,
            CaptchaService captchaService)
        {
            _context = context;
            _jwtService = jwtService;
            _passwordHasher = passwordHasher;
            _captchaService = captchaService;
        }

        // =====================================================
        // GET: api/Auth/captcha
        // ساخت Captcha جدید
        // =====================================================

        [HttpGet("captcha")]
        public IActionResult GetCaptcha()
        {
            Response.Headers.CacheControl =
                "no-store, no-cache, max-age=0";

            Response.Headers.Pragma =
                "no-cache";

            return Ok(
                _captchaService.Create()
            );
        }

        // =====================================================
        // POST: api/Auth/login
        // ورود پنل اصلی: Admin / User
        // =====================================================

        [HttpPost("login")]
        [EnableRateLimiting("LoginRateLimit")]
        public async Task<IActionResult> Login(
            [FromBody] LoginRequest request)
        {
            var validationResult =
                ValidateLoginRequest(
                    request
                );

            if (validationResult != null)
            {
                return validationResult;
            }

            if (
                !_captchaService.Validate(
                    request.CaptchaId,
                    request.CaptchaCode
                )
            )
            {
                return BadRequest(new
                {
                    message =
                        "کد امنیتی اشتباه است یا منقضی شده است."
                });
            }

            var user =
                await AuthenticateUser(
                    request.Username,
                    request.Password
                );

            if (user == null)
            {
                return Unauthorized(new
                {
                    message =
                        "نام کاربری یا رمز عبور اشتباه است."
                });
            }

            // BlogEditor از Login اصلی وارد نمی‌شود.
            if (
                user.Role != "Admin"
                &&
                user.Role != "User"
            )
            {
                return Unauthorized(new
                {
                    message =
                        "دسترسی به این پنل برای این حساب مجاز نیست."
                });
            }

            return CreateLoginResponse(
                user
            );
        }

        // =====================================================
        // POST: api/Auth/blog-login
        // ورود پنل اختصاصی Blog Admin
        // Admin + BlogEditor
        // =====================================================

        [HttpPost("blog-login")]
        [EnableRateLimiting("LoginRateLimit")]
        public async Task<IActionResult> BlogLogin(
            [FromBody] LoginRequest request)
        {
            var validationResult =
                ValidateLoginRequest(
                    request
                );

            if (validationResult != null)
            {
                return validationResult;
            }

            if (
                !_captchaService.Validate(
                    request.CaptchaId,
                    request.CaptchaCode
                )
            )
            {
                return BadRequest(new
                {
                    message =
                        "کد امنیتی اشتباه است یا منقضی شده است."
                });
            }

            var user =
                await AuthenticateUser(
                    request.Username,
                    request.Password
                );

            if (user == null)
            {
                return Unauthorized(new
                {
                    message =
                        "نام کاربری یا رمز عبور اشتباه است."
                });
            }

            if (
                user.Role != "Admin"
                &&
                user.Role != "BlogEditor"
            )
            {
                return Unauthorized(new
                {
                    message =
                        "این حساب اجازه ورود به پنل وبلاگ را ندارد."
                });
            }

            return CreateLoginResponse(
                user
            );
        }

        // =====================================================
        // Helpers
        // =====================================================

        private IActionResult? ValidateLoginRequest(
            LoginRequest? request
        )
        {
            if (
                request == null
                ||
                string.IsNullOrWhiteSpace(
                    request.Username
                )
                ||
                string.IsNullOrWhiteSpace(
                    request.Password
                )
                ||
                string.IsNullOrWhiteSpace(
                    request.CaptchaId
                )
                ||
                string.IsNullOrWhiteSpace(
                    request.CaptchaCode
                )
            )
            {
                return BadRequest(new
                {
                    message =
                        "نام کاربری، رمز عبور و کد امنیتی الزامی است."
                });
            }

            return null;
        }

        private async Task<User?> AuthenticateUser(
            string username,
            string password
        )
        {
            var normalizedUsername =
                username.Trim();

            var user =
                await _context.Users
                    .FirstOrDefaultAsync(
                        x =>
                            x.Username
                                == normalizedUsername
                            &&
                            x.IsActive
                    );

            if (user == null)
            {
                return null;
            }

            if (
                !_passwordHasher.VerifyPassword(
                    password,
                    user.PasswordHash
                )
            )
            {
                return null;
            }

            return user;
        }

        private IActionResult CreateLoginResponse(
            User user
        )
        {
            var token =
                _jwtService.GenerateToken(
                    user
                );

            return Ok(new
            {
                token,
                username = user.Username,
                role = user.Role
            });
        }
    }

    // =====================================================
    // Login Request
    // =====================================================

    public class LoginRequest
    {
        public string Username { get; set; } =
            string.Empty;

        public string Password { get; set; } =
            string.Empty;

        public string CaptchaId { get; set; } =
            string.Empty;

        public string CaptchaCode { get; set; } =
            string.Empty;
    }
}
