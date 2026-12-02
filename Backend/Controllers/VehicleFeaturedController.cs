using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/Vehicle")]
    [AllowAnonymous]
    public class VehicleFeaturedController : ControllerBase
    {
        private readonly AppDbContext _context;

        public VehicleFeaturedController(
            AppDbContext context
        )
        {
            _context = context;
        }

        // =====================================================
        // GET: /api/Vehicle/featured
        //
        // Lightweight endpoint for homepage FeaturedCars.
        //
        // IMPORTANT:
        // - No GalleryImages
        // - No Videos
        // - No Features
        // - No Catalog
        // - No heavy navigation loading
        //
        // Only fields that the homepage needs.
        // =====================================================

        [HttpGet("featured")]
        public async Task<IActionResult> GetFeaturedVehicles()
        {
            var vehicles =
                await _context.Vehicles
                    .AsNoTracking()
                    .OrderBy(v => v.Id)
                    .Select(v => new
                    {
                        v.Id,
                        v.Name,
                        v.Brand,
                        v.Image
                    })
                    .ToListAsync();

            return Ok(vehicles);
        }
    }
}