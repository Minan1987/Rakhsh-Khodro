using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;
using RakhshKhodroAPI.Models;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class VehicleController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IWebHostEnvironment _env;

        public VehicleController(
            AppDbContext context,
            IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        // =====================================================
        // Helper: حذف امن فایل از wwwroot
        // =====================================================

        private void DeleteFile(string relativePath)
        {
            if (string.IsNullOrWhiteSpace(relativePath))
                return;

            var trimmed = relativePath.TrimStart('/', '\\');

            // جلوگیری از Path Traversal
            if (trimmed.Contains(".."))
                return;

            var fullPath = Path.Combine(_env.WebRootPath, trimmed);
            var webRootFull = Path.GetFullPath(_env.WebRootPath);
            var targetFull = Path.GetFullPath(fullPath);

            // اطمینان از اینکه فایل داخل wwwroot است
            if (!targetFull.StartsWith(webRootFull, StringComparison.OrdinalIgnoreCase))
                return;

            if (System.IO.File.Exists(targetFull))
            {
                try
                {
                    System.IO.File.Delete(targetFull);
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"خطا در حذف فایل: {ex.Message}");
                }
            }
        }

        // =====================================================
        // GET: api/Vehicle
        // =====================================================

        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetVehicles()
        {
            var vehicles = await _context.Vehicles
                .AsNoTracking()
                .Include(v => v.GalleryImages)
                .Include(v => v.Videos)
                .Include(v => v.Features)
                .ToListAsync();

            return Ok(vehicles);
        }

        // =====================================================
        // GET: api/Vehicle/5
        // =====================================================

        [HttpGet("{id:int}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetVehicle(int id)
        {
            var vehicle = await _context.Vehicles
                .AsNoTracking()
                .Include(v => v.GalleryImages)
                .Include(v => v.Videos)
                .Include(v => v.Features)
                .FirstOrDefaultAsync(v => v.Id == id);

            if (vehicle == null)
            {
                return NotFound(new { message = "خودرو مورد نظر پیدا نشد." });
            }

            return Ok(vehicle);
        }

        // =====================================================
        // POST: api/Vehicle
        // =====================================================

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateVehicle([FromBody] Vehicle vehicle)
        {
            if (vehicle == null)
            {
                return BadRequest(new { message = "اطلاعات خودرو ارسال نشده است." });
            }

            vehicle.Id = 0;

            foreach (var image in vehicle.GalleryImages)
            {
                image.Id = 0;
                image.VehicleId = 0;
                image.Vehicle = null!;
            }

            foreach (var video in vehicle.Videos)
            {
                video.Id = 0;
                video.VehicleId = 0;
                video.Vehicle = null!;
            }

            foreach (var feature in vehicle.Features)
            {
                feature.Id = 0;
                feature.VehicleId = 0;
                feature.Vehicle = null!;
            }

            _context.Vehicles.Add(vehicle);
            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetVehicle),
                new { id = vehicle.Id },
                vehicle
            );
        }

        // =====================================================
        // PUT: api/Vehicle/5
        // =====================================================

        [HttpPut("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateVehicle(
            int id,
            [FromBody] Vehicle updatedVehicle)
        {
            if (updatedVehicle == null)
            {
                return BadRequest(new { message = "اطلاعات خودرو ارسال نشده است." });
            }

            var vehicle = await _context.Vehicles
                .Include(v => v.GalleryImages)
                .Include(v => v.Videos)
                .Include(v => v.Features)
                .FirstOrDefaultAsync(v => v.Id == id);

            if (vehicle == null)
            {
                return NotFound(new { message = "خودرو مورد نظر پیدا نشد." });
            }

            // =================================================
            // اطلاعات اصلی خودرو
            // =================================================

            // حذف فایل‌های قدیمی در صورت تغییر مسیر
            if (!string.IsNullOrEmpty(vehicle.Image) &&
                vehicle.Image != updatedVehicle.Image)
            {
                DeleteFile(vehicle.Image);
            }

            if (!string.IsNullOrEmpty(vehicle.CatalogUrl) &&
                vehicle.CatalogUrl != updatedVehicle.CatalogUrl)
            {
                DeleteFile(vehicle.CatalogUrl);
            }

            vehicle.Name = updatedVehicle.Name;
            vehicle.Brand = updatedVehicle.Brand;
            vehicle.Image = updatedVehicle.Image;
            vehicle.CatalogUrl = updatedVehicle.CatalogUrl;
            vehicle.Price = updatedVehicle.Price;
            vehicle.Engine = updatedVehicle.Engine;
            vehicle.Transmission = updatedVehicle.Transmission;
            vehicle.FuelConsumption = updatedVehicle.FuelConsumption;
            vehicle.Acceleration = updatedVehicle.Acceleration;
            vehicle.Seats = updatedVehicle.Seats;
            vehicle.Warranty = updatedVehicle.Warranty;

            // =================================================
            // Gallery Images
            // =================================================

            // حذف فایل‌های گالری حذف‌شده
            var newGalleryUrls = updatedVehicle.GalleryImages
                .Select(g => g.ImageUrl)
                .ToHashSet();

            foreach (var oldImage in vehicle.GalleryImages)
            {
                if (!newGalleryUrls.Contains(oldImage.ImageUrl))
                {
                    DeleteFile(oldImage.ImageUrl);
                }
            }

            _context.VehicleGalleryImages.RemoveRange(vehicle.GalleryImages);
            vehicle.GalleryImages.Clear();

            foreach (var image in updatedVehicle.GalleryImages)
            {
                vehicle.GalleryImages.Add(
                    new VehicleGalleryImage { ImageUrl = image.ImageUrl }
                );
            }

            // =================================================
            // Videos
            // =================================================

            // حذف ویدئوهای حذف‌شده
            var newVideoUrls = updatedVehicle.Videos
                .Select(v => v.Url)
                .ToHashSet();

            foreach (var oldVideo in vehicle.Videos)
            {
                if (!newVideoUrls.Contains(oldVideo.Url))
                {
                    DeleteFile(oldVideo.Url);

                    if (!string.IsNullOrEmpty(oldVideo.Thumbnail))
                        DeleteFile(oldVideo.Thumbnail);
                }
            }

            _context.VehicleVideos.RemoveRange(vehicle.Videos);
            vehicle.Videos.Clear();

            foreach (var video in updatedVehicle.Videos)
            {
                vehicle.Videos.Add(
                    new VehicleVideo
                    {
                        VideoId = video.VideoId,
                        Title = video.Title,
                        Thumbnail = video.Thumbnail,
                        Url = video.Url
                    }
                );
            }

            // =================================================
            // Features
            // =================================================

            _context.VehicleFeatures.RemoveRange(vehicle.Features);
            vehicle.Features.Clear();

            foreach (var feature in updatedVehicle.Features)
            {
                vehicle.Features.Add(
                    new VehicleFeature
                    {
                        Icon = feature.Icon,
                        Title = feature.Title,
                        Desc = feature.Desc
                    }
                );
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = "خودرو با موفقیت ویرایش شد.", vehicle });
        }

        // =====================================================
        // DELETE: api/Vehicle/5
        // =====================================================

        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteVehicle(int id)
        {
            var vehicle = await _context.Vehicles
                .Include(v => v.GalleryImages)
                .Include(v => v.Videos)
                .FirstOrDefaultAsync(v => v.Id == id);

            if (vehicle == null)
            {
                return NotFound(new { message = "خودرو مورد نظر پیدا نشد." });
            }

            // حذف تصویر اصلی
            DeleteFile(vehicle.Image);

            // حذف کاتالوگ
            DeleteFile(vehicle.CatalogUrl);

            // حذف گالری
            foreach (var image in vehicle.GalleryImages)
            {
                DeleteFile(image.ImageUrl);
            }

            // حذف ویدئوها
            foreach (var video in vehicle.Videos)
            {
                DeleteFile(video.Url);
                DeleteFile(video.Thumbnail);
            }

            _context.Vehicles.Remove(vehicle);
            await _context.SaveChangesAsync();

            return Ok(new { message = "خودرو با موفقیت حذف شد." });
        }
    }
}
