using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class UploadController : ControllerBase
    {
        private readonly IWebHostEnvironment _environment;

        private readonly string[] _imageExtensions =
        {
            ".jpg",
            ".jpeg",
            ".png",
            ".webp"
        };

        private readonly string[] _videoExtensions =
        {
            ".mp4"
        };

        private readonly string[] _pdfExtensions =
        {
            ".pdf"
        };

        public UploadController(IWebHostEnvironment environment)
        {
            _environment = environment;
        }

        // =====================================================
        // عکس اصلی خودرو
        // POST: api/Upload/image
        // =====================================================

        [HttpPost("image")]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(20 * 1024 * 1024)]
        public async Task<IActionResult> UploadImage(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new
                {
                    message = "فایل عکس ارسال نشده است."
                });
            }

            if (!IsAllowedExtension(
                    file.FileName,
                    _imageExtensions))
            {
                return BadRequest(new
                {
                    message = "فرمت عکس مجاز نیست."
                });
            }

            if (file.Length > 20 * 1024 * 1024)
            {
                return BadRequest(new
                {
                    message = "حجم عکس نباید بیشتر از ۲۰ مگابایت باشد."
                });
            }

            var folder = Path.Combine(
                _environment.WebRootPath,
                "uploads",
                "vehicles"
            );

            Directory.CreateDirectory(folder);

            var fileName = CreateSafeFileName(file.FileName);

            var filePath = Path.Combine(
                folder,
                fileName
            );

            await using var stream = new FileStream(
                filePath,
                FileMode.Create
            );

            await file.CopyToAsync(stream);

            var url =
                $"/uploads/vehicles/{fileName}";

            return Ok(new
            {
                message = "عکس با موفقیت آپلود شد.",
                url
            });
        }

        // =====================================================
        // چند عکس گالری
        // POST: api/Upload/gallery
        // =====================================================

        [HttpPost("gallery")]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(100 * 1024 * 1024)]
        public async Task<IActionResult> UploadGallery(
            List<IFormFile> files)
        {
            if (files == null || files.Count == 0)
            {
                return BadRequest(new
                {
                    message = "هیچ عکسی ارسال نشده است."
                });
            }

            if (files.Count > 30)
            {
                return BadRequest(new
                {
                    message = "حداکثر ۳۰ عکس می‌توانید آپلود کنید."
                });
            }

            var folder = Path.Combine(
                _environment.WebRootPath,
                "uploads",
                "vehicles",
                "gallery"
            );

            Directory.CreateDirectory(folder);

            var uploadedFiles = new List<string>();

            foreach (var file in files)
            {
                if (file == null || file.Length == 0)
                    continue;

                if (!IsAllowedExtension(
                        file.FileName,
                        _imageExtensions))
                {
                    continue;
                }

                if (file.Length > 20 * 1024 * 1024)
                {
                    continue;
                }

                var fileName =
                    CreateSafeFileName(file.FileName);

                var filePath = Path.Combine(
                    folder,
                    fileName
                );

                await using var stream = new FileStream(
                    filePath,
                    FileMode.Create
                );

                await file.CopyToAsync(stream);

                uploadedFiles.Add(
                    $"/uploads/vehicles/gallery/{fileName}"
                );
            }

            if (uploadedFiles.Count == 0)
            {
                return BadRequest(new
                {
                    message = "هیچ فایل تصویری معتبر ارسال نشده است."
                });
            }

            return Ok(new
            {
                message = "تصاویر گالری با موفقیت آپلود شدند.",
                files = uploadedFiles
            });
        }

        // =====================================================
        // ویدیو MP4
        // POST: api/Upload/video
        // =====================================================

        [HttpPost("video")]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(500 * 1024 * 1024)]
        public async Task<IActionResult> UploadVideo(
            IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new
                {
                    message = "فایل ویدیو ارسال نشده است."
                });
            }

            if (!IsAllowedExtension(
                    file.FileName,
                    _videoExtensions))
            {
                return BadRequest(new
                {
                    message = "فقط فایل MP4 مجاز است."
                });
            }

            if (file.Length > 500 * 1024 * 1024)
            {
                return BadRequest(new
                {
                    message = "حجم ویدیو نباید بیشتر از ۵۰۰ مگابایت باشد."
                });
            }

            var folder = Path.Combine(
                _environment.WebRootPath,
                "uploads",
                "vehicles",
                "videos"
            );

            Directory.CreateDirectory(folder);

            var fileName =
                CreateSafeFileName(file.FileName);

            var filePath = Path.Combine(
                folder,
                fileName
            );

            await using var stream = new FileStream(
                filePath,
                FileMode.Create
            );

            await file.CopyToAsync(stream);

            var url =
                $"/uploads/vehicles/videos/{fileName}";

            return Ok(new
            {
                message = "ویدیو با موفقیت آپلود شد.",
                url
            });
        }

        // =====================================================
        // کاتالوگ PDF
        // POST: api/Upload/catalog
        // =====================================================

        [HttpPost("catalog")]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(50 * 1024 * 1024)]
        public async Task<IActionResult> UploadCatalog(
            IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new
                {
                    message = "فایل کاتالوگ ارسال نشده است."
                });
            }

            if (!IsAllowedExtension(
                    file.FileName,
                    _pdfExtensions))
            {
                return BadRequest(new
                {
                    message = "فقط فایل PDF مجاز است."
                });
            }

            if (file.Length > 50 * 1024 * 1024)
            {
                return BadRequest(new
                {
                    message = "حجم کاتالوگ نباید بیشتر از ۵۰ مگابایت باشد."
                });
            }

            var folder = Path.Combine(
                _environment.WebRootPath,
                "uploads",
                "vehicles",
                "catalogs"
            );

            Directory.CreateDirectory(folder);

            var fileName =
                CreateSafeFileName(file.FileName);

            var filePath = Path.Combine(
                folder,
                fileName
            );

            await using var stream = new FileStream(
                filePath,
                FileMode.Create
            );

            await file.CopyToAsync(stream);

            var url =
                $"/uploads/vehicles/catalogs/{fileName}";

            return Ok(new
            {
                message = "کاتالوگ با موفقیت آپلود شد.",
                url
            });
        }

        // =====================================================
        // Helpers
        // =====================================================

        private static bool IsAllowedExtension(
            string fileName,
            string[] allowedExtensions)
        {
            var extension =
                Path.GetExtension(fileName)
                    .ToLowerInvariant();

            return allowedExtensions.Contains(
                extension
            );
        }

        private static string CreateSafeFileName(
            string originalFileName)
        {
            var extension =
                Path.GetExtension(originalFileName)
                    .ToLowerInvariant();

            return $"{Guid.NewGuid():N}{extension}";
        }
    }
}