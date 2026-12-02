using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/blog-admin/upload")]
    [Authorize(Policy = "BlogAdmin")]
    public class BlogUploadController : ControllerBase
    {
        private readonly IWebHostEnvironment _environment;

        private static readonly string[] ImageExtensions =
        {
            ".jpg",
            ".jpeg",
            ".png",
            ".webp"
        };

        public BlogUploadController(
            IWebHostEnvironment environment
        )
        {
            _environment = environment;
        }

        // =====================================================
        // POST: api/blog-admin/upload/image
        // =====================================================

        [HttpPost("image")]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(
            15 * 1024 * 1024
        )]
        public async Task<IActionResult> UploadImage(
            IFormFile file
        )
        {
            if (
                file == null
                ||
                file.Length == 0
            )
            {
                return BadRequest(new
                {
                    message =
                        "فایل تصویر ارسال نشده است."
                });
            }

            var extension =
                Path.GetExtension(
                    file.FileName
                )
                .ToLowerInvariant();

            if (
                !ImageExtensions.Contains(
                    extension
                )
            )
            {
                return BadRequest(new
                {
                    message =
                        "فرمت تصویر مجاز نیست. فقط JPG، PNG و WEBP مجاز هستند."
                });
            }

            if (
                file.Length
                > 15 * 1024 * 1024
            )
            {
                return BadRequest(new
                {
                    message =
                        "حجم تصویر نباید بیشتر از ۱۵ مگابایت باشد."
                });
            }

            if (
                string.IsNullOrWhiteSpace(
                    file.ContentType
                )
                ||
                !file.ContentType
                    .StartsWith(
                        "image/",
                        StringComparison.OrdinalIgnoreCase
                    )
            )
            {
                return BadRequest(new
                {
                    message =
                        "نوع فایل تصویر معتبر نیست."
                });
            }

            var now =
                DateTime.UtcNow;

            var relativeFolder =
                Path.Combine(
                    "uploads",
                    "blog",
                    now.Year.ToString(),
                    now.Month
                        .ToString("00")
                );

            var folder =
                Path.Combine(
                    _environment.WebRootPath,
                    relativeFolder
                );

            Directory.CreateDirectory(
                folder
            );

            var fileName =
                $"{Guid.NewGuid():N}{extension}";

            var filePath =
                Path.Combine(
                    folder,
                    fileName
                );

            await using var stream =
                new FileStream(
                    filePath,
                    FileMode.CreateNew
                );

            await file.CopyToAsync(
                stream
            );

            var url =
                "/"
                + relativeFolder
                    .Replace(
                        "\\",
                        "/"
                    )
                + "/"
                + fileName;

            return Ok(new
            {
                message =
                    "تصویر بلاگ با موفقیت آپلود شد.",
                url
            });
        }
    }
}
