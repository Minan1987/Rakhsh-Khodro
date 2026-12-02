using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/admin/customers")]
    [Authorize(Roles = "Admin")]
    public class AdminCustomersQueryController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AdminCustomersQueryController(
            AppDbContext context
        )
        {
            _context = context;
        }

        // =====================================================
        // GET: /api/admin/customers/query
        //
        // Server-side search + profile filter + pagination
        //
        // profile:
        // all | completed | incomplete
        //
        // Example:
        // /api/admin/customers/query?search=nima&profile=completed&page=1&pageSize=25
        // =====================================================

        [HttpGet("query")]
        public async Task<IActionResult> QueryCustomers(
            [FromQuery] string? search = null,
            [FromQuery] string profile = "all",
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 25
        )
        {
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

            profile =
                profile?
                    .Trim()
                    .ToLowerInvariant()
                ?? "all";

            if (
                profile != "all" &&
                profile != "completed" &&
                profile != "incomplete"
            )
            {
                return BadRequest(new
                {
                    message =
                        "فیلتر وضعیت پروفایل معتبر نیست."
                });
            }

            var baseQuery =
                from user in _context.Users.AsNoTracking()
                where user.Role == "User"
                join profileRow in _context.CustomerProfiles.AsNoTracking()
                    on user.Id equals profileRow.UserId
                    into profileGroup
                from profileRow in profileGroup.DefaultIfEmpty()
                select new
                {
                    User = user,
                    Profile = profileRow
                };

            // =============================================
            // Search
            // =============================================

            if (!string.IsNullOrWhiteSpace(search))
            {
                var cleanSearch =
                    search.Trim();

                if (int.TryParse(
                        cleanSearch,
                        out var numericId))
                {
                    baseQuery =
                        baseQuery.Where(x =>
                            x.User.Id == numericId ||
                            x.User.Username.Contains(cleanSearch) ||
                            (
                                x.Profile != null &&
                                (
                                    x.Profile.FirstName.Contains(cleanSearch) ||
                                    x.Profile.LastName.Contains(cleanSearch) ||
                                    x.Profile.NationalCode.Contains(cleanSearch) ||
                                    x.Profile.Mobile.Contains(cleanSearch) ||
                                    x.Profile.Phone.Contains(cleanSearch) ||
                                    x.Profile.Province.Contains(cleanSearch) ||
                                    x.Profile.City.Contains(cleanSearch) ||
                                    x.Profile.PostalCode.Contains(cleanSearch) ||
                                    x.Profile.Address.Contains(cleanSearch)
                                )
                            )
                        );
                }
                else
                {
                    baseQuery =
                        baseQuery.Where(x =>
                            x.User.Username.Contains(cleanSearch) ||
                            (
                                x.Profile != null &&
                                (
                                    x.Profile.FirstName.Contains(cleanSearch) ||
                                    x.Profile.LastName.Contains(cleanSearch) ||
                                    x.Profile.NationalCode.Contains(cleanSearch) ||
                                    x.Profile.Mobile.Contains(cleanSearch) ||
                                    x.Profile.Phone.Contains(cleanSearch) ||
                                    x.Profile.Province.Contains(cleanSearch) ||
                                    x.Profile.City.Contains(cleanSearch) ||
                                    x.Profile.PostalCode.Contains(cleanSearch) ||
                                    x.Profile.Address.Contains(cleanSearch)
                                )
                            )
                        );
                }
            }

            // =============================================
            // Counts for current search before profile filter
            // =============================================

            var searchTotalCount =
                await baseQuery.CountAsync();

            var completedCount =
                await baseQuery.CountAsync(x =>
                    x.Profile != null
                );

            var incompleteCount =
                searchTotalCount -
                completedCount;

            // =============================================
            // Profile filter
            // =============================================

            if (profile == "completed")
            {
                baseQuery =
                    baseQuery.Where(x =>
                        x.Profile != null
                    );
            }
            else if (profile == "incomplete")
            {
                baseQuery =
                    baseQuery.Where(x =>
                        x.Profile == null
                    );
            }

            // =============================================
            // Count after profile filter
            // =============================================

            var totalCount =
                await baseQuery.CountAsync();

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
            // Page data
            // =============================================

            var items =
                await baseQuery
                    .OrderByDescending(x =>
                        x.User.CreatedAt
                    )
                    .ThenByDescending(x =>
                        x.User.Id
                    )
                    .Skip(
                        (page - 1) *
                        pageSize
                    )
                    .Take(pageSize)
                    .Select(x => new
                    {
                        id = x.User.Id,
                        userId = x.User.Id,
                        profileId =
                            x.Profile != null
                                ? (int?)x.Profile.Id
                                : null,

                        username =
                            x.User.Username,

                        role =
                            x.User.Role,

                        isActive =
                            x.User.IsActive,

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

                        province =
                            x.Profile != null
                                ? x.Profile.Province
                                : "",

                        city =
                            x.Profile != null
                                ? x.Profile.City
                                : "",

                        address =
                            x.Profile != null
                                ? x.Profile.Address
                                : "",

                        postalCode =
                            x.Profile != null
                                ? x.Profile.PostalCode
                                : "",

                        birthDate =
                            x.Profile != null
                                ? x.Profile.BirthDate
                                : null,

                        profileCreatedAt =
                            x.Profile != null
                                ? (DateTime?)x.Profile.CreatedAt
                                : null,

                        profileUpdatedAt =
                            x.Profile != null
                                ? (DateTime?)x.Profile.UpdatedAt
                                : null,

                        createdAt =
                            x.Profile != null
                                ? (DateTime?)x.Profile.CreatedAt
                                : null,

                        updatedAt =
                            x.Profile != null
                                ? (DateTime?)x.Profile.UpdatedAt
                                : null,

                        userCreatedAt =
                            x.User.CreatedAt
                    })
                    .ToListAsync();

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

                counts = new
                {
                    completedCount,
                    incompleteCount
                }
            });
        }
    }
}