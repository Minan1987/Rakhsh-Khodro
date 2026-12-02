using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Models;
using RakhshKhodroAPI.Services;

namespace RakhshKhodroAPI.Data
{
    public static class AdminSeedData
    {
        public static async Task SeedAsync(
            AppDbContext context,
            PasswordHasher passwordHasher,
            IConfiguration configuration)
        {
            var username =
                configuration["SeedAdmin:Username"];

            var password =
                configuration["SeedAdmin:Password"];

            // اگر تنظیمات Admin اولیه وجود نداشت،
            // هیچ Admin جدیدی نساز
            if (string.IsNullOrWhiteSpace(username) ||
                string.IsNullOrWhiteSpace(password))
            {
                return;
            }

            // اگر Admin از قبل وجود دارد، چیزی نساز
            var adminExists = await context.Users
                .AnyAsync(u => u.Username == username);

            if (adminExists)
                return;

            var admin = new User
            {
                Username = username,

                PasswordHash =
                    passwordHasher.HashPassword(password),

                Role = "Admin",

                IsActive = true,

                CreatedAt = DateTime.UtcNow
            };

            context.Users.Add(admin);

            await context.SaveChangesAsync();
        }
    }
}