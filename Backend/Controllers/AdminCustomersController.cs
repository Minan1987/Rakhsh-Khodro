using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/admin/customers")]
    [Authorize(Roles = "Admin")]
    public class AdminCustomersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AdminCustomersController(
            AppDbContext context
        )
        {
            _context = context;
        }

        // =====================================================
        // GET: api/admin/customers
        //
        // لیست تمام کاربران عادی
        // چه پروفایل داشته باشند چه نداشته باشند
        // =====================================================

        [HttpGet]
        public async Task<IActionResult> GetCustomers(
            [FromQuery] string? search = null
        )
        {
            // =================================================
            // Users LEFT JOIN CustomerProfiles
            // =================================================

            var query =
                from user in _context.Users
                    .AsNoTracking()

                where user.Role == "User"

                join profile in
                    _context.CustomerProfiles
                        .AsNoTracking()

                    on user.Id equals profile.UserId
                    into profileGroup

                from profile in
                    profileGroup.DefaultIfEmpty()

                select new
                {
                    User = user,
                    Profile = profile
                };

            // =================================================
            // Search
            // =================================================

            if (!string.IsNullOrWhiteSpace(search))
            {
                var cleanSearch =
                    search.Trim();

                query =
                    query.Where(x =>
                        x.User.Username.Contains(cleanSearch) ||

                        (
                            x.Profile != null &&
                            (
                                x.Profile.FirstName.Contains(cleanSearch) ||
                                x.Profile.LastName.Contains(cleanSearch) ||
                                x.Profile.NationalCode.Contains(cleanSearch) ||
                                x.Profile.Mobile.Contains(cleanSearch) ||
                                x.Profile.Phone.Contains(cleanSearch) ||
                                x.Profile.City.Contains(cleanSearch) ||
                                x.Profile.Province.Contains(cleanSearch) ||
                                x.Profile.PostalCode.Contains(cleanSearch) ||
                                x.Profile.Address.Contains(cleanSearch)
                            )
                        )
                    );
            }

            // =================================================
            // Result
            //
            // نکته:
            // id = UserId
            // از این به بعد endpoint جزئیات هم UserId می‌گیرد.
            // =================================================

            var customers =
                await query
                    .OrderByDescending(x =>
                        x.Profile != null
                    )
                    .ThenByDescending(x =>
                        x.Profile != null
                            ? x.Profile.UpdatedAt
                            : x.User.CreatedAt
                    )
                    .Select(x => new
                    {
                        // برای Frontend
                        // id را UserId قرار می‌دهیم
                        id = x.User.Id,

                        userId = x.User.Id,

                        profileId =
                            x.Profile != null
                                ? (int?)x.Profile.Id
                                : null,

                        username =
                            x.User.Username,

                        isActive =
                            x.User.IsActive,

                        role =
                            x.User.Role,

                        // آیا پروفایل دارد؟
                        profileCompleted =
                            x.Profile != null,

                        profileStatus =
                            x.Profile != null
                                ? "Completed"
                                : "Incomplete",

                        firstName =
                            x.Profile != null
                                ? x.Profile.FirstName
                                : "",

                        lastName =
                            x.Profile != null
                                ? x.Profile.LastName
                                : "",

                        nationalCode =
                            x.Profile != null
                                ? x.Profile.NationalCode
                                : "",

                        mobile =
                            x.Profile != null
                                ? x.Profile.Mobile
                                : "",

                        phone =
                            x.Profile != null
                                ? x.Profile.Phone
                                : "",

                        birthDate =
                            x.Profile != null
                                ? x.Profile.BirthDate
                                : null,

                        province =
                            x.Profile != null
                                ? x.Profile.Province
                                : "",

                        city =
                            x.Profile != null
                                ? x.Profile.City
                                : "",

                        postalCode =
                            x.Profile != null
                                ? x.Profile.PostalCode
                                : "",

                        address =
                            x.Profile != null
                                ? x.Profile.Address
                                : "",

                        profileCreatedAt =
                            x.Profile != null
                                ? (DateTime?)x.Profile.CreatedAt
                                : null,

                        profileUpdatedAt =
                            x.Profile != null
                                ? (DateTime?)x.Profile.UpdatedAt
                                : null,

                        // برای سازگاری با Frontend فعلی
                        createdAt =
                            x.Profile != null
                                ? x.Profile.CreatedAt
                                : x.User.CreatedAt,

                        updatedAt =
                            x.Profile != null
                                ? x.Profile.UpdatedAt
                                : x.User.CreatedAt,

                        userCreatedAt =
                            x.User.CreatedAt
                    })
                    .ToListAsync();

            // =================================================
            // Response
            // =================================================

            return Ok(new
            {
                count = customers.Count,

                completedCount =
                    customers.Count(x =>
                        x.profileCompleted
                    ),

                incompleteCount =
                    customers.Count(x =>
                        !x.profileCompleted
                    ),

                customers
            });
        }

        // =====================================================
        // GET: api/admin/customers/5
        //
        // دریافت جزئیات بر اساس UserId
        //
        // حتی اگر CustomerProfile نداشته باشد
        // باز هم اطلاعات User برگردانده می‌شود.
        // =====================================================

        [HttpGet("{userId:int}")]
        public async Task<IActionResult> GetCustomer(
            int userId
        )
        {
            // =================================================
            // User
            // =================================================

            var user =
                await _context.Users
                    .AsNoTracking()
                    .FirstOrDefaultAsync(x =>
                        x.Id == userId &&
                        x.Role == "User"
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
            // Profile
            // =================================================

            var profile =
                await _context.CustomerProfiles
                    .AsNoTracking()
                    .FirstOrDefaultAsync(x =>
                        x.UserId == user.Id
                    );

            // =================================================
            // User بدون Profile
            // =================================================

            if (profile == null)
            {
                return Ok(new
                {
                    id =
                        user.Id,

                    userId =
                        user.Id,

                    profileId =
                        (int?)null,

                    username =
                        user.Username,

                    isActive =
                        user.IsActive,

                    role =
                        user.Role,

                    profileCompleted =
                        false,

                    profileStatus =
                        "Incomplete",

                    firstName =
                        "",

                    lastName =
                        "",

                    nationalCode =
                        "",

                    mobile =
                        "",

                    phone =
                        "",

                    birthDate =
                        (DateTime?)null,

                    province =
                        "",

                    city =
                        "",

                    postalCode =
                        "",

                    address =
                        "",

                    profileCreatedAt =
                        (DateTime?)null,

                    profileUpdatedAt =
                        (DateTime?)null,

                    createdAt =
                        user.CreatedAt,

                    updatedAt =
                        user.CreatedAt,

                    userCreatedAt =
                        user.CreatedAt
                });
            }

            // =================================================
            // User دارای Profile
            // =================================================

            return Ok(new
            {
                id =
                    user.Id,

                userId =
                    user.Id,

                profileId =
                    profile.Id,

                username =
                    user.Username,

                isActive =
                    user.IsActive,

                role =
                    user.Role,

                profileCompleted =
                    true,

                profileStatus =
                    "Completed",

                profile.FirstName,
                profile.LastName,
                profile.NationalCode,
                profile.Mobile,
                profile.Phone,
                profile.BirthDate,
                profile.Province,
                profile.City,
                profile.PostalCode,
                profile.Address,

                profileCreatedAt =
                    profile.CreatedAt,

                profileUpdatedAt =
                    profile.UpdatedAt,

                // برای سازگاری با Frontend
                createdAt =
                    profile.CreatedAt,

                updatedAt =
                    profile.UpdatedAt,

                userCreatedAt =
                    user.CreatedAt
            });
        }

        // =====================================================
        // GET: api/admin/customers/stats
        //
        // آمار کاربران و تکمیل پروفایل
        // =====================================================

        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            // =================================================
            // Total Users
            // =================================================

            var totalUsers =
                await _context.Users
                    .AsNoTracking()
                    .CountAsync(x =>
                        x.Role == "User"
                    );

            // =================================================
            // Active Users
            // =================================================

            var activeUsers =
                await _context.Users
                    .AsNoTracking()
                    .CountAsync(x =>
                        x.Role == "User" &&
                        x.IsActive
                    );

            // =================================================
            // Inactive Users
            // =================================================

            var inactiveUsers =
                await _context.Users
                    .AsNoTracking()
                    .CountAsync(x =>
                        x.Role == "User" &&
                        !x.IsActive
                    );

            // =================================================
            // Completed Profiles
            //
            // فقط پروفایل کاربران Role = User
            // =================================================

            var completedProfiles =
                await (
                    from profile in
                        _context.CustomerProfiles
                            .AsNoTracking()

                    join user in
                        _context.Users
                            .AsNoTracking()

                        on profile.UserId equals user.Id

                    where user.Role == "User"

                    select profile.Id
                )
                .CountAsync();

            // =================================================
            // Incomplete
            // =================================================

            var incompleteProfiles =
                Math.Max(
                    0,
                    totalUsers -
                    completedProfiles
                );

            // =================================================
            // Percentage
            // =================================================

            var completionPercentage =
                totalUsers == 0
                    ? 0
                    : Math.Round(
                        (
                            completedProfiles /
                            (double)totalUsers
                        ) * 100,
                        1
                    );

            // =================================================
            // Response
            // =================================================

            return Ok(new
            {
                totalUsers,
                activeUsers,
                inactiveUsers,

                completedProfiles,
                incompleteProfiles,

                completionPercentage
            });
        }
    }
}