using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;
using RakhshKhodroAPI.Models;
using RakhshKhodroAPI.Services;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/blog-admin/categories")]
    [Authorize(Policy = "BlogAdmin")]
    public class BlogAdminCategoriesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public BlogAdminCategoriesController(
            AppDbContext context
        )
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetCategories()
        {
            var items =
                await _context
                    .BlogCategories
                    .AsNoTracking()
                    .OrderBy(x =>
                        x.SortOrder
                    )
                    .ThenBy(x =>
                        x.Name
                    )
                    .Select(x => new
                    {
                        x.Id,
                        x.Name,
                        x.Slug,
                        x.Description,
                        x.ImageUrl,
                        x.IsActive,
                        x.SortOrder,
                        x.CreatedAt,
                        x.UpdatedAt,
                        postCount =
                            x.Posts.Count()
                    })
                    .ToListAsync();

            return Ok(items);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetCategory(
            int id
        )
        {
            var item =
                await _context
                    .BlogCategories
                    .AsNoTracking()
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            return item == null
                ? NotFound(new
                {
                    message =
                        "دسته‌بندی پیدا نشد."
                })
                : Ok(item);
        }

        [HttpPost]
        public async Task<IActionResult> CreateCategory(
            [FromBody] BlogCategoryRequest request
        )
        {
            var error =
                Validate(request);

            if (error != null)
            {
                return error;
            }

            var slug =
                ResolveSlug(
                    request.Slug,
                    request.Name
                );

            if (
                await _context
                    .BlogCategories
                    .AnyAsync(x =>
                        x.Slug == slug
                    )
            )
            {
                return Conflict(new
                {
                    message =
                        "این Slug قبلاً استفاده شده است."
                });
            }

            var item =
                new BlogCategory
                {
                    Name =
                        request.Name.Trim(),

                    Slug =
                        slug,

                    Description =
                        request.Description?
                            .Trim()
                        ?? string.Empty,

                    ImageUrl =
                        request.ImageUrl?
                            .Trim()
                        ?? string.Empty,

                    IsActive =
                        request.IsActive,

                    SortOrder =
                        request.SortOrder,

                    CreatedAt =
                        DateTime.UtcNow,

                    UpdatedAt =
                        DateTime.UtcNow
                };

            _context
                .BlogCategories
                .Add(item);

            await _context
                .SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetCategory),
                new
                {
                    id = item.Id
                },
                item
            );
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateCategory(
            int id,
            [FromBody] BlogCategoryRequest request
        )
        {
            var item =
                await _context
                    .BlogCategories
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (item == null)
            {
                return NotFound(new
                {
                    message =
                        "دسته‌بندی پیدا نشد."
                });
            }

            var error =
                Validate(request);

            if (error != null)
            {
                return error;
            }

            var slug =
                ResolveSlug(
                    request.Slug,
                    request.Name
                );

            if (
                await _context
                    .BlogCategories
                    .AnyAsync(x =>
                        x.Id != id
                        &&
                        x.Slug == slug
                    )
            )
            {
                return Conflict(new
                {
                    message =
                        "این Slug قبلاً استفاده شده است."
                });
            }

            item.Name =
                request.Name.Trim();

            item.Slug =
                slug;

            item.Description =
                request.Description?
                    .Trim()
                ?? string.Empty;

            item.ImageUrl =
                request.ImageUrl?
                    .Trim()
                ?? string.Empty;

            item.IsActive =
                request.IsActive;

            item.SortOrder =
                request.SortOrder;

            item.UpdatedAt =
                DateTime.UtcNow;

            await _context
                .SaveChangesAsync();

            return Ok(new
            {
                message =
                    "دسته‌بندی ویرایش شد.",
                item
            });
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteCategory(
            int id
        )
        {
            var item =
                await _context
                    .BlogCategories
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (item == null)
            {
                return NotFound(new
                {
                    message =
                        "دسته‌بندی پیدا نشد."
                });
            }

            var hasPosts =
                await _context
                    .BlogPosts
                    .AnyAsync(x =>
                        x.CategoryId == id
                    );

            if (hasPosts)
            {
                return BadRequest(new
                {
                    message =
                        "این دسته‌بندی دارای مقاله است و قابل حذف نیست."
                });
            }

            _context
                .BlogCategories
                .Remove(item);

            await _context
                .SaveChangesAsync();

            return Ok(new
            {
                message =
                    "دسته‌بندی حذف شد."
            });
        }

        private static IActionResult? Validate(
            BlogCategoryRequest request
        )
        {
            if (
                request == null
                ||
                string.IsNullOrWhiteSpace(
                    request.Name
                )
            )
            {
                return new BadRequestObjectResult(
                    new
                    {
                        message =
                            "نام دسته‌بندی الزامی است."
                    }
                );
            }

            if (request.Name.Trim().Length > 150)
            {
                return new BadRequestObjectResult(
                    new
                    {
                        message =
                            "نام دسته‌بندی بیش از حد طولانی است."
                    }
                );
            }

            return null;
        }

        private static string ResolveSlug(
            string? slug,
            string name
        )
        {
            var value =
                SlugService.Generate(
                    string.IsNullOrWhiteSpace(
                        slug
                    )
                        ? name
                        : slug
                );

            return string.IsNullOrWhiteSpace(
                value
            )
                ? Guid.NewGuid()
                    .ToString("N")
                : value;
        }
    }

    public class BlogCategoryRequest
    {
        public string Name { get; set; } =
            string.Empty;

        public string Slug { get; set; } =
            string.Empty;

        public string Description { get; set; } =
            string.Empty;

        public string ImageUrl { get; set; } =
            string.Empty;

        public bool IsActive { get; set; } =
            true;

        public int SortOrder { get; set; }
    }
}
