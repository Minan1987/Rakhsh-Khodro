using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;
using RakhshKhodroAPI.Models;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DealershipsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DealershipsController(
            AppDbContext context
        )
        {
            _context = context;
        }

        // =====================================================
        // Public List
        // GET: /api/Dealerships
        // =====================================================

        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetDealerships()
        {
            var dealerships =
                await _context.Dealerships
                    .AsNoTracking()
                    .Where(x => x.IsActive)
                    .OrderBy(x => x.SortOrder)
                    .ThenBy(x => x.Id)
                    .ToListAsync();

            return Ok(dealerships);
        }

        // =====================================================
        // Admin List
        // GET: /api/Dealerships/all
        // =====================================================

        [HttpGet("all")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllDealerships()
        {
            var dealerships =
                await _context.Dealerships
                    .AsNoTracking()
                    .OrderBy(x => x.SortOrder)
                    .ThenBy(x => x.Id)
                    .ToListAsync();

            return Ok(dealerships);
        }

        // =====================================================
        // Cities
        // GET: /api/Dealerships/cities
        // =====================================================

        [HttpGet("cities")]
        [AllowAnonymous]
        public async Task<IActionResult> GetCities()
        {
            var cities =
                await _context.Dealerships
                    .AsNoTracking()
                    .Where(x =>
                        x.IsActive &&
                        x.City != ""
                    )
                    .Select(x => x.City)
                    .Distinct()
                    .OrderBy(x => x)
                    .ToListAsync();

            return Ok(cities);
        }

        // =====================================================
        // Get One
        // GET: /api/Dealerships/{id}
        // =====================================================

        [HttpGet("{id:int}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetDealership(
            int id
        )
        {
            var dealership =
                await _context.Dealerships
                    .AsNoTracking()
                    .FirstOrDefaultAsync(
                        x =>
                            x.Id == id &&
                            x.IsActive
                    );

            if (dealership == null)
            {
                return NotFound(new
                {
                    message =
                        "نمایندگی مورد نظر پیدا نشد."
                });
            }

            return Ok(dealership);
        }

        // =====================================================
        // Create
        // POST: /api/Dealerships
        // =====================================================

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateDealership(
            [FromBody] Dealership dealership
        )
        {
            try
            {
                if (dealership == null)
                {
                    return BadRequest(new
                    {
                        message =
                            "اطلاعات نمایندگی ارسال نشده است."
                    });
                }

                PrepareDealership(
                    dealership
                );

                if (
                    string.IsNullOrWhiteSpace(
                        dealership.Name
                    )
                )
                {
                    return BadRequest(new
                    {
                        message =
                            "نام نمایندگی الزامی است."
                    });
                }

                if (
                    string.IsNullOrWhiteSpace(
                        dealership.City
                    )
                )
                {
                    return BadRequest(new
                    {
                        message =
                            "نام شهر الزامی است."
                    });
                }

                dealership.Id = 0;

                _context.Dealerships.Add(
                    dealership
                );

                await _context.SaveChangesAsync();

                return CreatedAtAction(
                    nameof(GetDealership),
                    new
                    {
                        id = dealership.Id
                    },
                    dealership
                );
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }

        // =====================================================
        // Bulk Create
        // POST: /api/Dealerships/bulk
        // =====================================================

        [HttpPost("bulk")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateDealershipsBulk(
            [FromBody] List<Dealership> dealerships
        )
        {
            try
            {
                if (
                    dealerships == null ||
                    dealerships.Count == 0
                )
                {
                    return BadRequest(new
                    {
                        message =
                            "لیست نمایندگی‌ها خالی است."
                    });
                }

                foreach (
                    var dealership
                    in dealerships
                )
                {
                    PrepareDealership(
                        dealership
                    );

                    dealership.Id = 0;

                    if (
                        string.IsNullOrWhiteSpace(
                            dealership.Name
                        )
                    )
                    {
                        return BadRequest(new
                        {
                            message =
                                "نام تمام نمایندگی‌ها الزامی است."
                        });
                    }

                    if (
                        string.IsNullOrWhiteSpace(
                            dealership.City
                        )
                    )
                    {
                        return BadRequest(new
                        {
                            message =
                                $"شهر نمایندگی «{dealership.Name}» مشخص نشده است."
                        });
                    }
                }

                _context.Dealerships.AddRange(
                    dealerships
                );

                await _context.SaveChangesAsync();

                return Ok(new
                {
                    message =
                        $"{dealerships.Count} نمایندگی با موفقیت اضافه شد.",

                    count =
                        dealerships.Count
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }

        // =====================================================
        // Update
        // PUT: /api/Dealerships/{id}
        // =====================================================

        [HttpPut("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateDealership(
            int id,
            [FromBody] Dealership request
        )
        {
            try
            {
                var dealership =
                    await _context.Dealerships
                        .FirstOrDefaultAsync(
                            x => x.Id == id
                        );

                if (dealership == null)
                {
                    return NotFound(new
                    {
                        message =
                            "نمایندگی مورد نظر پیدا نشد."
                    });
                }

                if (
                    string.IsNullOrWhiteSpace(
                        request.Name
                    )
                )
                {
                    return BadRequest(new
                    {
                        message =
                            "نام نمایندگی الزامی است."
                    });
                }

                if (
                    string.IsNullOrWhiteSpace(
                        request.City
                    )
                )
                {
                    return BadRequest(new
                    {
                        message =
                            "نام شهر الزامی است."
                    });
                }

                // =============================================
                // Basic
                // =============================================

                dealership.SortOrder =
                    request.SortOrder;

                dealership.ContactName =
                    request.ContactName?
                        .Trim()
                    ?? string.Empty;

                dealership.Name =
                    request.Name.Trim();

                dealership.City =
                    request.City.Trim();

                // =============================================
                // Phones
                // =============================================

                dealership.SalesPhone =
                    CleanNullableString(
                        request.SalesPhone
                    );

                dealership.ServicePhone =
                    CleanNullableString(
                        request.ServicePhone
                    );

                dealership.Mobile =
                    CleanNullableString(
                        request.Mobile
                    );

                // =============================================
                // Addresses
                // =============================================

                dealership.SalesAddress =
                    CleanNullableString(
                        request.SalesAddress
                    );

                dealership.ServiceAddress =
                    CleanNullableString(
                        request.ServiceAddress
                    );

                // =============================================
                // Google Maps
                // =============================================

                dealership.SalesMapUrl =
                    NormalizeGoogleMapsUrl(
                        request.SalesMapUrl,
                        "فروش"
                    );

                dealership.ServiceMapUrl =
                    NormalizeGoogleMapsUrl(
                        request.ServiceMapUrl,
                        "خدمات پس از فروش"
                    );

                // =============================================
                // Keep legacy coordinates if sent
                // =============================================

                dealership.SalesLatitude =
                    request.SalesLatitude;

                dealership.SalesLongitude =
                    request.SalesLongitude;

                dealership.ServiceLatitude =
                    request.ServiceLatitude;

                dealership.ServiceLongitude =
                    request.ServiceLongitude;

                // =============================================
                // Status
                // =============================================

                dealership.IsActive =
                    request.IsActive;

                await _context.SaveChangesAsync();

                return Ok(new
                {
                    message =
                        "اطلاعات نمایندگی با موفقیت ویرایش شد.",

                    dealership
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }

        // =====================================================
        // Toggle Status
        // PATCH: /api/Dealerships/{id}/status
        // =====================================================

        [HttpPatch("{id:int}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateStatus(
            int id,
            [FromBody] DealershipStatusRequest request
        )
        {
            var dealership =
                await _context.Dealerships
                    .FirstOrDefaultAsync(
                        x => x.Id == id
                    );

            if (dealership == null)
            {
                return NotFound(new
                {
                    message =
                        "نمایندگی مورد نظر پیدا نشد."
                });
            }

            dealership.IsActive =
                request.IsActive;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message =
                    dealership.IsActive
                        ? "نمایندگی فعال شد."
                        : "نمایندگی غیرفعال شد.",

                dealership.Id,

                dealership.IsActive
            });
        }

        // =====================================================
        // Delete
        // DELETE: /api/Dealerships/{id}
        // =====================================================

        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteDealership(
            int id
        )
        {
            var dealership =
                await _context.Dealerships
                    .FirstOrDefaultAsync(
                        x => x.Id == id
                    );

            if (dealership == null)
            {
                return NotFound(new
                {
                    message =
                        "نمایندگی مورد نظر پیدا نشد."
                });
            }

            _context.Dealerships.Remove(
                dealership
            );

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message =
                    "نمایندگی با موفقیت حذف شد."
            });
        }

        // =====================================================
        // Prepare
        // =====================================================

        private static void PrepareDealership(
            Dealership dealership
        )
        {
            dealership.ContactName =
                dealership.ContactName?
                    .Trim()
                ?? string.Empty;

            dealership.Name =
                dealership.Name?
                    .Trim()
                ?? string.Empty;

            dealership.City =
                dealership.City?
                    .Trim()
                ?? string.Empty;

            dealership.SalesPhone =
                CleanNullableString(
                    dealership.SalesPhone
                );

            dealership.ServicePhone =
                CleanNullableString(
                    dealership.ServicePhone
                );

            dealership.Mobile =
                CleanNullableString(
                    dealership.Mobile
                );

            dealership.SalesAddress =
                CleanNullableString(
                    dealership.SalesAddress
                );

            dealership.ServiceAddress =
                CleanNullableString(
                    dealership.ServiceAddress
                );

            dealership.SalesMapUrl =
                NormalizeGoogleMapsUrl(
                    dealership.SalesMapUrl,
                    "فروش"
                );

            dealership.ServiceMapUrl =
                NormalizeGoogleMapsUrl(
                    dealership.ServiceMapUrl,
                    "خدمات پس از فروش"
                );
        }

        // =====================================================
        // Clean Nullable String
        // =====================================================

        private static string? CleanNullableString(
            string? value
        )
        {
            if (
                string.IsNullOrWhiteSpace(
                    value
                )
            )
            {
                return null;
            }

            return value.Trim();
        }

        // =====================================================
        // Google Maps URL Validation
        // =====================================================

        private static string? NormalizeGoogleMapsUrl(
            string? value,
            string title
        )
        {
            if (
                string.IsNullOrWhiteSpace(
                    value
                )
            )
            {
                return null;
            }

            var clean =
                value.Trim();

            if (
                !Uri.TryCreate(
                    clean,
                    UriKind.Absolute,
                    out var uri
                )
            )
            {
                throw new ArgumentException(
                    $"لینک Google Maps {title} معتبر نیست."
                );
            }

            if (
                uri.Scheme !=
                Uri.UriSchemeHttps
            )
            {
                throw new ArgumentException(
                    $"لینک Google Maps {title} باید با https:// شروع شود."
                );
            }

            var host =
                uri.Host
                    .ToLowerInvariant();

            var isGoogleMap =
                host.Contains(
                    "google."
                ) ||
                host.EndsWith(
                    "goo.gl"
                );

            if (!isGoogleMap)
            {
                throw new ArgumentException(
                    $"لینک {title} باید لینک Google Maps باشد."
                );
            }

            return clean;
        }
    }

    // =========================================================
    // Status DTO
    // =========================================================

    public class DealershipStatusRequest
    {
        public bool IsActive { get; set; }
    }
}