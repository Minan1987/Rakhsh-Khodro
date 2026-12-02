using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;
using RakhshKhodroAPI.Models;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SalesCircularController : ControllerBase
    {
        private const long MaxPdfSize = 50L * 1024L * 1024L;

        private readonly AppDbContext _context;
        private readonly IWebHostEnvironment _environment;

        public SalesCircularController(
            AppDbContext context,
            IWebHostEnvironment environment
        )
        {
            _context = context;
            _environment = environment;
        }

        // =====================================================
        // PUBLIC
        // GET: api/SalesCircular
        // فقط بخشنامه‌های فعال
        // =====================================================

        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetPublicCirculars()
        {
            var circulars =
                await _context.SalesCirculars
                    .AsNoTracking()
                    .Where(x => x.IsActive)
                    .OrderByDescending(x => x.PublishDate)
                    .ThenByDescending(x => x.Id)
                    .Select(x => new
                    {
                        x.Id,
                        x.Title,
                        x.SaleType,
                        x.Description,
                        x.PdfUrl,
                        x.PublishDate,
                        x.SaleStartDate,
                        x.SaleEndDate
                    })
                    .ToListAsync();

            return Ok(circulars);
        }

        // =====================================================
        // PUBLIC
        // GET: api/SalesCircular/5
        // =====================================================

        [HttpGet("{id:int}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetPublicCircular(int id)
        {
            var circular =
                await _context.SalesCirculars
                    .AsNoTracking()
                    .Where(x =>
                        x.Id == id &&
                        x.IsActive
                    )
                    .Select(x => new
                    {
                        x.Id,
                        x.Title,
                        x.SaleType,
                        x.Description,
                        x.PdfUrl,
                        x.PublishDate,
                        x.SaleStartDate,
                        x.SaleEndDate
                    })
                    .FirstOrDefaultAsync();

            if (circular == null)
            {
                return NotFound(new
                {
                    message = "بخشنامه پیدا نشد."
                });
            }

            return Ok(circular);
        }

        // =====================================================
        // ADMIN
        // GET: api/SalesCircular/admin
        // تمام بخشنامه‌ها
        // =====================================================

        [HttpGet("admin")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAdminCirculars()
        {
            var circulars =
                await _context.SalesCirculars
                    .AsNoTracking()
                    .OrderByDescending(x => x.PublishDate)
                    .ThenByDescending(x => x.Id)
                    .ToListAsync();

            return Ok(circulars);
        }

        // =====================================================
        // ADMIN
        // GET: api/SalesCircular/admin/5
        // =====================================================

        [HttpGet("admin/{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAdminCircular(int id)
        {
            var circular =
                await _context.SalesCirculars
                    .AsNoTracking()
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (circular == null)
            {
                return NotFound(new
                {
                    message = "بخشنامه پیدا نشد."
                });
            }

            return Ok(circular);
        }

        // =====================================================
        // ADMIN
        // POST: api/SalesCircular
        // multipart/form-data
        // =====================================================

        [HttpPost]
        [Authorize(Roles = "Admin")]
        [RequestSizeLimit(MaxPdfSize + (5L * 1024L * 1024L))]
        public async Task<IActionResult> CreateCircular(
            [FromForm] SaveSalesCircularRequest request
        )
        {
            var validationError =
                ValidateRequest(
                    request,
                    requirePdf: true
                );

            if (validationError != null)
            {
                return BadRequest(new
                {
                    message = validationError
                });
            }

            var pdfResult =
                await SavePdfAsync(
                    request.PdfFile!
                );

            if (!pdfResult.Success)
            {
                return BadRequest(new
                {
                    message = pdfResult.Error
                });
            }

            var now =
                DateTime.UtcNow;

            var circular =
                new SalesCircular
                {
                    Title =
                        request.Title.Trim(),

                    SaleType =
                        request.SaleType?.Trim() ?? "",

                    Description =
                        request.Description?.Trim() ?? "",

                    PdfUrl =
                        pdfResult.RelativeUrl!,

                    PublishDate =
                        request.PublishDate?.Date ??
                        now.Date,

                    SaleStartDate =
                        request.SaleStartDate?.Date,

                    SaleEndDate =
                        request.SaleEndDate?.Date,

                    IsActive =
                        request.IsActive,

                    CreatedAt =
                        now,

                    UpdatedAt =
                        now
                };

            _context.SalesCirculars.Add(
                circular
            );

            await _context
                .SaveChangesAsync();

            return Ok(new
            {
                message =
                    "بخشنامه با موفقیت ثبت شد.",

                circular
            });
        }

        // =====================================================
        // ADMIN
        // PUT: api/SalesCircular/5
        // PDF اختیاری است؛ اگر ارسال شود فایل قبلی جایگزین می‌شود.
        // =====================================================

        [HttpPut("{id:int}")]
        [Authorize(Roles = "Admin")]
        [RequestSizeLimit(MaxPdfSize + (5L * 1024L * 1024L))]
        public async Task<IActionResult> UpdateCircular(
            int id,
            [FromForm] SaveSalesCircularRequest request
        )
        {
            var circular =
                await _context.SalesCirculars
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (circular == null)
            {
                return NotFound(new
                {
                    message = "بخشنامه پیدا نشد."
                });
            }

            var validationError =
                ValidateRequest(
                    request,
                    requirePdf: false
                );

            if (validationError != null)
            {
                return BadRequest(new
                {
                    message = validationError
                });
            }

            string? newPdfUrl = null;

            if (request.PdfFile != null)
            {
                var pdfResult =
                    await SavePdfAsync(
                        request.PdfFile
                    );

                if (!pdfResult.Success)
                {
                    return BadRequest(new
                    {
                        message = pdfResult.Error
                    });
                }

                newPdfUrl =
                    pdfResult.RelativeUrl;
            }

            var oldPdfUrl =
                circular.PdfUrl;

            circular.Title =
                request.Title.Trim();

            circular.SaleType =
                request.SaleType?.Trim() ?? "";

            circular.Description =
                request.Description?.Trim() ?? "";

            circular.PublishDate =
                request.PublishDate?.Date ??
                circular.PublishDate;

            circular.SaleStartDate =
                request.SaleStartDate?.Date;

            circular.SaleEndDate =
                request.SaleEndDate?.Date;

            circular.IsActive =
                request.IsActive;

            circular.UpdatedAt =
                DateTime.UtcNow;

            if (!string.IsNullOrWhiteSpace(
                    newPdfUrl))
            {
                circular.PdfUrl =
                    newPdfUrl;
            }

            await _context
                .SaveChangesAsync();

            if (!string.IsNullOrWhiteSpace(
                    newPdfUrl))
            {
                DeleteLocalFile(
                    oldPdfUrl
                );
            }

            return Ok(new
            {
                message =
                    "بخشنامه با موفقیت بروزرسانی شد.",

                circular
            });
        }

        // =====================================================
        // ADMIN
        // PATCH: api/SalesCircular/5/toggle
        // =====================================================

        [HttpPatch("{id:int}/toggle")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> ToggleCircular(
            int id
        )
        {
            var circular =
                await _context.SalesCirculars
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (circular == null)
            {
                return NotFound(new
                {
                    message = "بخشنامه پیدا نشد."
                });
            }

            circular.IsActive =
                !circular.IsActive;

            circular.UpdatedAt =
                DateTime.UtcNow;

            await _context
                .SaveChangesAsync();

            return Ok(new
            {
                message =
                    circular.IsActive
                        ? "بخشنامه فعال شد."
                        : "بخشنامه غیرفعال شد.",

                circular.Id,
                circular.IsActive
            });
        }

        // =====================================================
        // ADMIN
        // DELETE: api/SalesCircular/5
        // =====================================================

        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteCircular(
            int id
        )
        {
            var circular =
                await _context.SalesCirculars
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (circular == null)
            {
                return NotFound(new
                {
                    message = "بخشنامه پیدا نشد."
                });
            }

            var pdfUrl =
                circular.PdfUrl;

            _context.SalesCirculars.Remove(
                circular
            );

            await _context
                .SaveChangesAsync();

            DeleteLocalFile(
                pdfUrl
            );

            return Ok(new
            {
                message =
                    "بخشنامه با موفقیت حذف شد."
            });
        }

        // =====================================================
        // Validation
        // =====================================================

        private static string? ValidateRequest(
            SaveSalesCircularRequest request,
            bool requirePdf
        )
        {
            if (request == null)
            {
                return "اطلاعات بخشنامه ارسال نشده است.";
            }

            if (string.IsNullOrWhiteSpace(
                    request.Title))
            {
                return "عنوان بخشنامه الزامی است.";
            }

            if (request.Title.Trim().Length > 250)
            {
                return "عنوان بخشنامه بیش از حد طولانی است.";
            }

            if (
                !string.IsNullOrWhiteSpace(
                    request.SaleType) &&
                request.SaleType.Trim().Length > 100
            )
            {
                return "نوع فروش بیش از حد طولانی است.";
            }

            if (
                !string.IsNullOrWhiteSpace(
                    request.Description) &&
                request.Description.Trim().Length > 1000
            )
            {
                return "توضیحات بیش از حد طولانی است.";
            }

            if (
                request.SaleStartDate.HasValue &&
                request.SaleEndDate.HasValue &&
                request.SaleEndDate.Value.Date <
                request.SaleStartDate.Value.Date
            )
            {
                return "تاریخ پایان فروش نمی‌تواند قبل از تاریخ شروع باشد.";
            }

            if (
                requirePdf &&
                request.PdfFile == null
            )
            {
                return "فایل PDF بخشنامه الزامی است.";
            }

            return null;
        }

        // =====================================================
        // Save PDF
        // =====================================================

        private async Task<SavePdfResult> SavePdfAsync(
            IFormFile file
        )
        {
            if (file.Length <= 0)
            {
                return SavePdfResult.Fail(
                    "فایل PDF خالی است."
                );
            }

            if (file.Length > MaxPdfSize)
            {
                return SavePdfResult.Fail(
                    "حجم فایل PDF نباید بیشتر از ۵۰ مگابایت باشد."
                );
            }

            var extension =
                Path.GetExtension(
                    file.FileName
                ).ToLowerInvariant();

            if (extension != ".pdf")
            {
                return SavePdfResult.Fail(
                    "فقط فایل PDF مجاز است."
                );
            }

            var webRoot =
                _environment.WebRootPath;

            if (string.IsNullOrWhiteSpace(
                    webRoot))
            {
                webRoot =
                    Path.Combine(
                        _environment.ContentRootPath,
                        "wwwroot"
                    );
            }

            var folder =
                Path.Combine(
                    webRoot,
                    "sales-circulars"
                );

            Directory.CreateDirectory(
                folder
            );

            var fileName =
                $"{Guid.NewGuid():N}.pdf";

            var fullPath =
                Path.Combine(
                    folder,
                    fileName
                );

            await using var stream =
                new FileStream(
                    fullPath,
                    FileMode.Create
                );

            await file.CopyToAsync(
                stream
            );

            return SavePdfResult.Ok(
                $"/sales-circulars/{fileName}"
            );
        }

        // =====================================================
        // Delete Local PDF
        // =====================================================

        private void DeleteLocalFile(
            string? relativeUrl
        )
        {
            if (string.IsNullOrWhiteSpace(
                    relativeUrl))
            {
                return;
            }

            if (
                relativeUrl.StartsWith(
                    "http://",
                    StringComparison.OrdinalIgnoreCase
                ) ||
                relativeUrl.StartsWith(
                    "https://",
                    StringComparison.OrdinalIgnoreCase
                )
            )
            {
                return;
            }

            var normalized =
                relativeUrl
                    .Replace("\\", "/")
                    .TrimStart('/');

            if (!normalized.StartsWith(
                    "sales-circulars/",
                    StringComparison.OrdinalIgnoreCase
                ))
            {
                return;
            }

            var webRoot =
                _environment.WebRootPath;

            if (string.IsNullOrWhiteSpace(
                    webRoot))
            {
                webRoot =
                    Path.Combine(
                        _environment.ContentRootPath,
                        "wwwroot"
                    );
            }

            var fullPath =
                Path.GetFullPath(
                    Path.Combine(
                        webRoot,
                        normalized
                    )
                );

            var allowedFolder =
                Path.GetFullPath(
                    Path.Combine(
                        webRoot,
                        "sales-circulars"
                    )
                );

            if (!fullPath.StartsWith(
                    allowedFolder,
                    StringComparison.OrdinalIgnoreCase
                ))
            {
                return;
            }

            if (System.IO.File.Exists(
                    fullPath))
            {
                System.IO.File.Delete(
                    fullPath
                );
            }
        }

        private sealed class SavePdfResult
        {
            public bool Success { get; init; }

            public string? RelativeUrl { get; init; }

            public string? Error { get; init; }

            public static SavePdfResult Ok(
                string relativeUrl
            )
            {
                return new SavePdfResult
                {
                    Success = true,
                    RelativeUrl = relativeUrl
                };
            }

            public static SavePdfResult Fail(
                string error
            )
            {
                return new SavePdfResult
                {
                    Success = false,
                    Error = error
                };
            }
        }
    }

    // =========================================================
    // Request DTO
    // =========================================================

    public class SaveSalesCircularRequest
    {
        public string Title { get; set; } =
            string.Empty;

        public string SaleType { get; set; } =
            string.Empty;

        public string Description { get; set; } =
            string.Empty;

        public DateTime? PublishDate { get; set; }

        public DateTime? SaleStartDate { get; set; }

        public DateTime? SaleEndDate { get; set; }

        public bool IsActive { get; set; } = true;

        public IFormFile? PdfFile { get; set; }
    }
}