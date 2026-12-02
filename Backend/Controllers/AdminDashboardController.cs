using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class AdminDashboardController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AdminDashboardController(
            AppDbContext context)
        {
            _context = context;
        }

        // =====================================================
        // GET: api/AdminDashboard/stats
        // =====================================================

        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var totalVehicles =
                await _context.Vehicles.CountAsync();

            var totalUsers =
                await _context.Users.CountAsync();

            var activeUsers =
                await _context.Users.CountAsync(
                    x => x.IsActive
                );

            var normalUsers =
                await _context.Users.CountAsync(
                    x => x.Role == "User"
                );

            var admins =
                await _context.Users.CountAsync(
                    x => x.Role == "Admin"
                );

            var totalMessages =
                await _context.Messages.CountAsync();

            var totalRecipients =
                await _context.MessageRecipients.CountAsync();

            var readMessages =
                await _context.MessageRecipients.CountAsync(
                    x => x.IsRead
                );

            var unreadMessages =
                await _context.MessageRecipients.CountAsync(
                    x => !x.IsRead
                );

            return Ok(new
            {
                totalVehicles,
                totalUsers,
                activeUsers,
                normalUsers,
                admins,
                totalMessages,
                totalRecipients,
                readMessages,
                unreadMessages
            });
        }
    }
}