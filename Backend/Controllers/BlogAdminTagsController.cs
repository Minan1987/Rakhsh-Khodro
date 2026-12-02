using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;
using RakhshKhodroAPI.Models;
using RakhshKhodroAPI.Services;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/blog-admin/tags")]
    [Authorize(Policy = "BlogAdmin")]
    public class BlogAdminTagsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public BlogAdminTagsController(
            AppDbContext context
        )
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetTags()
        {
            var items =
                await _context
                    .BlogTags
                    .AsNoTracking()
                    .OrderBy(x =>
                        x.Name
                    )
                    .Select(x => new
                    {
                        x.Id,
                        x.Name,
                        x.Slug,
                        postCount =
                            x.PostTags.Count()
                    })
                    .ToListAsync();

            return Ok(items);
        }

        [HttpPost]
        public async Task<IActionResult> CreateTag(
            [FromBody] BlogTagRequest request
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
                return BadRequest(new
                {
                    message =
                        "نام تگ الزامی است."
                });
            }

            var name =
                request.Name.Trim();

            var slug =
                SlugService.Generate(
                    string.IsNullOrWhiteSpace(
                        request.Slug
                    )
                        ? name
                        : request.Slug
                );

            if (string.IsNullOrWhiteSpace(slug))
            {
                slug =
                    Guid.NewGuid()
                        .ToString("N");
            }

            if (
                await _context
                    .BlogTags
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
                new BlogTag
                {
                    Name = name,
                    Slug = slug
                };

            _context
                .BlogTags
                .Add(item);

            await _context
                .SaveChangesAsync();

            return Ok(item);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateTag(
            int id,
            [FromBody] BlogTagRequest request
        )
        {
            var item =
                await _context
                    .BlogTags
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (item == null)
            {
                return NotFound(new
                {
                    message =
                        "تگ پیدا نشد."
                });
            }

            if (
                request == null
                ||
                string.IsNullOrWhiteSpace(
                    request.Name
                )
            )
            {
                return BadRequest(new
                {
                    message =
                        "نام تگ الزامی است."
                });
            }

            var slug =
                SlugService.Generate(
                    string.IsNullOrWhiteSpace(
                        request.Slug
                    )
                        ? request.Name
                        : request.Slug
                );

            if (
                await _context
                    .BlogTags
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

            await _context
                .SaveChangesAsync();

            return Ok(new
            {
                message =
                    "تگ ویرایش شد.",
                item
            });
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteTag(
            int id
        )
        {
            var item =
                await _context
                    .BlogTags
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (item == null)
            {
                return NotFound(new
                {
                    message =
                        "تگ پیدا نشد."
                });
            }

            _context
                .BlogTags
                .Remove(item);

            await _context
                .SaveChangesAsync();

            return Ok(new
            {
                message =
                    "تگ حذف شد."
            });
        }
    }

    public class BlogTagRequest
    {
        public string Name { get; set; } =
            string.Empty;

        public string Slug { get; set; } =
            string.Empty;
    }
}
