using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;
using RakhshKhodroAPI.Models;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CustomerProfileController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CustomerProfileController(
            AppDbContext context
        )
        {
            _context = context;
        }

        // =====================================================
        // Helper - Get Current User Id From JWT
        // =====================================================

        private int? GetCurrentUserId()
        {
            var userIdValue =
                User.FindFirstValue(
                    ClaimTypes.NameIdentifier
                );

            if (string.IsNullOrWhiteSpace(userIdValue))
            {
                return null;
            }

            if (!int.TryParse(
                    userIdValue,
                    out var userId))
            {
                return null;
            }

            return userId;
        }

        // =====================================================
        // Validation Helpers
        // =====================================================

        private static bool IsDigitsOnly(
            string value
        )
        {
            return
                !string.IsNullOrWhiteSpace(value) &&
                value.All(char.IsDigit);
        }

        // =====================================================
        // Iranian National Code Validation
        // =====================================================

        private static bool IsValidIranianNationalCode(
            string nationalCode
        )
        {
            if (string.IsNullOrWhiteSpace(nationalCode))
            {
                return false;
            }

            nationalCode =
                nationalCode.Trim();

            if (nationalCode.Length != 10)
            {
                return false;
            }

            if (!nationalCode.All(char.IsDigit))
            {
                return false;
            }

            // کدهای تکراری مثل:
            // 0000000000
            // 1111111111
            // ...
            if (nationalCode.Distinct().Count() == 1)
            {
                return false;
            }

            var sum = 0;

            for (var i = 0; i < 9; i++)
            {
                sum +=
                    (nationalCode[i] - '0') *
                    (10 - i);
            }

            var remainder =
                sum % 11;

            var expectedCheckDigit =
                remainder < 2
                    ? remainder
                    : 11 - remainder;

            var actualCheckDigit =
                nationalCode[9] - '0';

            return
                actualCheckDigit ==
                expectedCheckDigit;
        }

        // =====================================================
        // Iranian Mobile Validation
        // =====================================================

        private static bool IsValidIranianMobile(
            string mobile
        )
        {
            if (string.IsNullOrWhiteSpace(mobile))
            {
                return false;
            }

            mobile =
                mobile.Trim();

            return
                mobile.Length == 11 &&
                mobile.StartsWith("09") &&
                mobile.All(char.IsDigit);
        }

        // =====================================================
        // Postal Code Validation
        // =====================================================

        private static bool IsValidPostalCode(
            string postalCode
        )
        {
            if (string.IsNullOrWhiteSpace(postalCode))
            {
                return false;
            }

            postalCode =
                postalCode.Trim();

            return
                postalCode.Length == 10 &&
                postalCode.All(char.IsDigit);
        }

        // =====================================================
        // Phone Validation
        // =====================================================

        private static bool IsValidPhone(
            string phone
        )
        {
            // تلفن ثابت اختیاری است
            if (string.IsNullOrWhiteSpace(phone))
            {
                return true;
            }

            phone =
                phone.Trim();

            return
                phone.Length >= 8 &&
                phone.Length <= 11 &&
                phone.All(char.IsDigit);
        }

        // =====================================================
        // GET: api/CustomerProfile/me
        // دریافت پروفایل کاربر لاگین‌شده
        // =====================================================

        [HttpGet("me")]
        public async Task<IActionResult> GetMyProfile()
        {
            var userId =
                GetCurrentUserId();

            if (userId == null)
            {
                return Unauthorized(new
                {
                    message =
                        "اطلاعات کاربر از توکن قابل دریافت نیست."
                });
            }

            var user =
                await _context.Users
                    .AsNoTracking()
                    .FirstOrDefaultAsync(
                        u => u.Id == userId.Value
                    );

            if (user == null)
            {
                return NotFound(new
                {
                    message =
                        "کاربر پیدا نشد."
                });
            }

            var profile =
                await _context.CustomerProfiles
                    .AsNoTracking()
                    .FirstOrDefaultAsync(
                        p => p.UserId == userId.Value
                    );

            // اگر هنوز پروفایل نساخته
            if (profile == null)
            {
                return Ok(new
                {
                    exists = false,

                    userId = user.Id,
                    username = user.Username,

                    firstName = "",
                    lastName = "",
                    nationalCode = "",
                    mobile = "",
                    phone = "",
                    province = "",
                    city = "",
                    address = "",
                    postalCode = "",
                    birthDate =
                        (DateTime?)null,

                    createdAt =
                        (DateTime?)null,

                    updatedAt =
                        (DateTime?)null
                });
            }

            return Ok(new
            {
                exists = true,

                profile.Id,
                profile.UserId,

                username =
                    user.Username,

                profile.FirstName,
                profile.LastName,
                profile.NationalCode,
                profile.Mobile,
                profile.Phone,
                profile.Province,
                profile.City,
                profile.Address,
                profile.PostalCode,
                profile.BirthDate,
                profile.CreatedAt,
                profile.UpdatedAt
            });
        }

        // =====================================================
        // PUT: api/CustomerProfile/me
        // ساخت یا ویرایش پروفایل
        // =====================================================

        [HttpPut("me")]
        public async Task<IActionResult> SaveMyProfile(
            [FromBody] SaveCustomerProfileRequest request
        )
        {
            if (request == null)
            {
                return BadRequest(new
                {
                    message =
                        "اطلاعات پروفایل ارسال نشده است."
                });
            }

            var userId =
                GetCurrentUserId();

            if (userId == null)
            {
                return Unauthorized(new
                {
                    message =
                        "اطلاعات کاربر از توکن قابل دریافت نیست."
                });
            }

            var user =
                await _context.Users
                    .FirstOrDefaultAsync(
                        u => u.Id == userId.Value
                    );

            if (user == null)
            {
                return NotFound(new
                {
                    message =
                        "کاربر پیدا نشد."
                });
            }

            // =================================================
            // Normalize
            // =================================================

            var firstName =
                request.FirstName?.Trim() ?? "";

            var lastName =
                request.LastName?.Trim() ?? "";

            var nationalCode =
                request.NationalCode?.Trim() ?? "";

            var mobile =
                request.Mobile?.Trim() ?? "";

            var phone =
                request.Phone?.Trim() ?? "";

            var province =
                request.Province?.Trim() ?? "";

            var city =
                request.City?.Trim() ?? "";

            var address =
                request.Address?.Trim() ?? "";

            var postalCode =
                request.PostalCode?.Trim() ?? "";

            // =================================================
            // First Name
            // =================================================

            if (string.IsNullOrWhiteSpace(firstName))
            {
                return BadRequest(new
                {
                    message =
                        "نام الزامی است."
                });
            }

            if (firstName.Length > 100)
            {
                return BadRequest(new
                {
                    message =
                        "نام بیش از حد طولانی است."
                });
            }

            // =================================================
            // Last Name
            // =================================================

            if (string.IsNullOrWhiteSpace(lastName))
            {
                return BadRequest(new
                {
                    message =
                        "نام خانوادگی الزامی است."
                });
            }

            if (lastName.Length > 100)
            {
                return BadRequest(new
                {
                    message =
                        "نام خانوادگی بیش از حد طولانی است."
                });
            }

            // =================================================
            // National Code
            // =================================================

            if (string.IsNullOrWhiteSpace(nationalCode))
            {
                return BadRequest(new
                {
                    message =
                        "کد ملی الزامی است."
                });
            }

            if (!IsValidIranianNationalCode(nationalCode))
            {
                return BadRequest(new
                {
                    message =
                        "کد ملی واردشده معتبر نیست."
                });
            }

            // جلوگیری از ثبت کد ملی تکراری
            var duplicateNationalCode =
                await _context.CustomerProfiles
                    .AnyAsync(p =>
                        p.NationalCode == nationalCode &&
                        p.UserId != userId.Value
                    );

            if (duplicateNationalCode)
            {
                return Conflict(new
                {
                    message =
                        "این کد ملی قبلاً برای کاربر دیگری ثبت شده است."
                });
            }

            // =================================================
            // Mobile
            // =================================================

            if (string.IsNullOrWhiteSpace(mobile))
            {
                return BadRequest(new
                {
                    message =
                        "شماره موبایل الزامی است."
                });
            }

            if (!IsValidIranianMobile(mobile))
            {
                return BadRequest(new
                {
                    message =
                        "شماره موبایل باید ۱۱ رقم و با 09 شروع شود."
                });
            }

            // =================================================
            // Phone
            // =================================================

            if (!IsValidPhone(phone))
            {
                return BadRequest(new
                {
                    message =
                        "شماره تلفن ثابت واردشده معتبر نیست."
                });
            }

            // =================================================
            // Province
            // =================================================

            if (string.IsNullOrWhiteSpace(province))
            {
                return BadRequest(new
                {
                    message =
                        "استان الزامی است."
                });
            }

            if (province.Length > 100)
            {
                return BadRequest(new
                {
                    message =
                        "نام استان بیش از حد طولانی است."
                });
            }

            // =================================================
            // City
            // =================================================

            if (string.IsNullOrWhiteSpace(city))
            {
                return BadRequest(new
                {
                    message =
                        "شهر الزامی است."
                });
            }

            if (city.Length > 100)
            {
                return BadRequest(new
                {
                    message =
                        "نام شهر بیش از حد طولانی است."
                });
            }

            // =================================================
            // Address
            // =================================================

            if (string.IsNullOrWhiteSpace(address))
            {
                return BadRequest(new
                {
                    message =
                        "آدرس کامل الزامی است."
                });
            }

            if (address.Length > 1000)
            {
                return BadRequest(new
                {
                    message =
                        "آدرس بیش از حد طولانی است."
                });
            }

            // =================================================
            // Postal Code
            // =================================================

            if (string.IsNullOrWhiteSpace(postalCode))
            {
                return BadRequest(new
                {
                    message =
                        "کد پستی الزامی است."
                });
            }

            if (!IsValidPostalCode(postalCode))
            {
                return BadRequest(new
                {
                    message =
                        "کد پستی باید دقیقاً ۱۰ رقم باشد."
                });
            }

            // =================================================
            // Birth Date
            // =================================================

            if (request.BirthDate == null)
            {
                return BadRequest(new
                {
                    message =
                        "تاریخ تولد الزامی است."
                });
            }

            var birthDate =
                request.BirthDate.Value.Date;

            var today =
                DateTime.UtcNow.Date;

            if (birthDate > today)
            {
                return BadRequest(new
                {
                    message =
                        "تاریخ تولد نمی‌تواند در آینده باشد."
                });
            }

            // جلوگیری از تاریخ‌های غیرمنطقی
            if (birthDate.Year < 1900)
            {
                return BadRequest(new
                {
                    message =
                        "تاریخ تولد واردشده معتبر نیست."
                });
            }

            // =================================================
            // Find Existing Profile
            // =================================================

            var profile =
                await _context.CustomerProfiles
                    .FirstOrDefaultAsync(
                        p => p.UserId == userId.Value
                    );

            var isNew =
                profile == null;

            // =================================================
            // Create
            // =================================================

            if (profile == null)
            {
                profile =
                    new CustomerProfile
                    {
                        UserId =
                            userId.Value,

                        CreatedAt =
                            DateTime.UtcNow
                    };

                _context.CustomerProfiles
                    .Add(profile);
            }

            // =================================================
            // Update
            // =================================================

            profile.FirstName =
                firstName;

            profile.LastName =
                lastName;

            profile.NationalCode =
                nationalCode;

            profile.Mobile =
                mobile;

            profile.Phone =
                phone;

            profile.Province =
                province;

            profile.City =
                city;

            profile.Address =
                address;

            profile.PostalCode =
                postalCode;

            profile.BirthDate =
                birthDate;

            profile.UpdatedAt =
                DateTime.UtcNow;

            await _context
                .SaveChangesAsync();

            // =================================================
            // Response
            // =================================================

            return Ok(new
            {
                message =
                    isNew
                        ? "اطلاعات پروفایل با موفقیت ثبت شد."
                        : "اطلاعات پروفایل با موفقیت بروزرسانی شد.",

                exists = true,

                profile.Id,
                profile.UserId,

                username =
                    user.Username,

                profile.FirstName,
                profile.LastName,
                profile.NationalCode,
                profile.Mobile,
                profile.Phone,
                profile.Province,
                profile.City,
                profile.Address,
                profile.PostalCode,
                profile.BirthDate,
                profile.CreatedAt,
                profile.UpdatedAt
            });
        }
    }

    // =========================================================
    // Request DTO
    // =========================================================

    public class SaveCustomerProfileRequest
    {
        public string FirstName { get; set; } =
            string.Empty;

        public string LastName { get; set; } =
            string.Empty;

        public string NationalCode { get; set; } =
            string.Empty;

        public string Mobile { get; set; } =
            string.Empty;

        public string Phone { get; set; } =
            string.Empty;

        public string Province { get; set; } =
            string.Empty;

        public string City { get; set; } =
            string.Empty;

        public string Address { get; set; } =
            string.Empty;

        public string PostalCode { get; set; } =
            string.Empty;

        public DateTime? BirthDate { get; set; }
    }
}