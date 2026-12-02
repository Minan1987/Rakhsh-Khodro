using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/blog")]
    public class BlogController : ControllerBase
    {
        private readonly AppDbContext _context;

        public BlogController(
            AppDbContext context
        )
        {
            _context = context;
        }

        // =====================================================
        // GET: api/blog/posts
        // =====================================================

        [HttpGet("posts")]
        public async Task<IActionResult> GetPosts(
            [FromQuery] string? category = null,
            [FromQuery] string? tag = null,
            [FromQuery] string? search = null,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 12
        )
        {
            page =
                Math.Max(
                    page,
                    1
                );

            pageSize =
                Math.Clamp(
                    pageSize,
                    1,
                    50
                );

            var now =
                DateTime.UtcNow;

            var query =
                _context.BlogPosts
                    .AsNoTracking()
                    .Where(x =>
                        (
                            x.Status == "Published"
                            &&
                            (
                                !x.PublishedAt.HasValue
                                ||
                                x.PublishedAt <= now
                            )
                        )
                        ||
                        (
                            x.Status == "Scheduled"
                            &&
                            x.ScheduledAt.HasValue
                            &&
                            x.ScheduledAt <= now
                        )
                    );

            if (!string.IsNullOrWhiteSpace(category))
            {
                var cleanCategory =
                    category.Trim();

                query =
                    query.Where(x =>
                        x.Category != null
                        &&
                        x.Category.Slug ==
                            cleanCategory
                    );
            }

            if (!string.IsNullOrWhiteSpace(tag))
            {
                var cleanTag =
                    tag.Trim();

                query =
                    query.Where(x =>
                        x.PostTags.Any(pt =>
                            pt.BlogTag != null
                            &&
                            pt.BlogTag.Slug ==
                                cleanTag
                        )
                    );
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var cleanSearch =
                    search.Trim();

                query =
                    query.Where(x =>
                        x.Title.Contains(
                            cleanSearch
                        )
                        ||
                        x.Excerpt.Contains(
                            cleanSearch
                        )
                        ||
                        x.ContentHtml.Contains(
                            cleanSearch
                        )
                    );
            }

            var totalCount =
                await query.CountAsync();

            var items =
                await query
                    .OrderByDescending(x =>
                        x.IsFeatured
                    )
                    .ThenByDescending(x =>
                        x.PublishedAt
                        ?? x.ScheduledAt
                        ?? x.CreatedAt
                    )
                    .Skip(
                        (page - 1)
                        * pageSize
                    )
                    .Take(pageSize)
                    .Select(x => new
                    {
                        x.Id,
                        x.Title,
                        x.Slug,
                        x.Excerpt,
                        x.FeaturedImageUrl,
                        x.FeaturedImageAlt,
                        x.IsFeatured,
                        x.ViewCount,

                        publishedAt =
                            x.PublishedAt
                            ?? x.ScheduledAt
                            ?? x.CreatedAt,

                        category =
                            x.Category == null
                                ? null
                                : new
                                {
                                    x.Category.Id,
                                    x.Category.Name,
                                    x.Category.Slug
                                },

                        author =
                            x.Author == null
                                ? null
                                : new
                                {
                                    x.Author.Id,
                                    x.Author.Username
                                },

                        tags =
                            x.PostTags
                                .Select(pt =>
                                    new
                                    {
                                        pt.BlogTagId,
                                        name =
                                            pt.BlogTag != null
                                                ? pt.BlogTag.Name
                                                : "",
                                        slug =
                                            pt.BlogTag != null
                                                ? pt.BlogTag.Slug
                                                : ""
                                    }
                                )
                                .ToList()
                    })
                    .ToListAsync();

            var totalPages =
                totalCount == 0
                    ? 1
                    : (int)Math.Ceiling(
                        totalCount
                        / (double)pageSize
                    );

            return Ok(new
            {
                items,

                pagination = new
                {
                    page,
                    pageSize,
                    totalCount,
                    totalPages,
                    hasPreviousPage =
                        page > 1,
                    hasNextPage =
                        page < totalPages
                }
            });
        }

        // =====================================================
        // GET: api/blog/posts/{slug}
        // =====================================================

        [HttpGet("posts/{slug}")]
        public async Task<IActionResult> GetPost(
            string slug
        )
        {
            var now =
                DateTime.UtcNow;

            var post =
                await _context.BlogPosts
                    .Include(x =>
                        x.Category
                    )
                    .Include(x =>
                        x.Author
                    )
                    .Include(x =>
                        x.PostTags
                    )
                    .ThenInclude(x =>
                        x.BlogTag
                    )
                    .FirstOrDefaultAsync(x =>
                        x.Slug == slug
                        &&
                        (
                            (
                                x.Status ==
                                    "Published"
                                &&
                                (
                                    !x.PublishedAt
                                        .HasValue
                                    ||
                                    x.PublishedAt
                                        <= now
                                )
                            )
                            ||
                            (
                                x.Status ==
                                    "Scheduled"
                                &&
                                x.ScheduledAt
                                    .HasValue
                                &&
                                x.ScheduledAt
                                    <= now
                            )
                        )
                    );

            if (post == null)
            {
                return NotFound(new
                {
                    message =
                        "مقاله پیدا نشد."
                });
            }

            post.ViewCount++;

            await _context
                .SaveChangesAsync();

            var related =
                await _context.BlogPosts
                    .AsNoTracking()
                    .Where(x =>
                        x.Id != post.Id
                        &&
                        x.CategoryId ==
                            post.CategoryId
                        &&
                        (
                            (
                                x.Status ==
                                    "Published"
                                &&
                                (
                                    !x.PublishedAt
                                        .HasValue
                                    ||
                                    x.PublishedAt
                                        <= now
                                )
                            )
                            ||
                            (
                                x.Status ==
                                    "Scheduled"
                                &&
                                x.ScheduledAt
                                    .HasValue
                                &&
                                x.ScheduledAt
                                    <= now
                            )
                        )
                    )
                    .OrderByDescending(x =>
                        x.PublishedAt
                        ?? x.ScheduledAt
                        ?? x.CreatedAt
                    )
                    .Take(4)
                    .Select(x => new
                    {
                        x.Id,
                        x.Title,
                        x.Slug,
                        x.Excerpt,
                        x.FeaturedImageUrl,
                        x.FeaturedImageAlt,

                        publishedAt =
                            x.PublishedAt
                            ?? x.ScheduledAt
                            ?? x.CreatedAt
                    })
                    .ToListAsync();

            return Ok(new
            {
                post.Id,
                post.Title,
                post.Slug,
                post.Excerpt,
                post.ContentHtml,
                post.FeaturedImageUrl,
                post.FeaturedImageAlt,
                post.IsFeatured,
                post.ViewCount,
                post.CreatedAt,
                post.UpdatedAt,

                publishedAt =
                    post.PublishedAt
                    ?? post.ScheduledAt
                    ?? post.CreatedAt,

                category =
                    post.Category == null
                        ? null
                        : new
                        {
                            post.Category.Id,
                            post.Category.Name,
                            post.Category.Slug
                        },

                author =
                    post.Author == null
                        ? null
                        : new
                        {
                            post.Author.Id,
                            post.Author.Username
                        },

                tags =
                    post.PostTags
                        .Select(x => new
                        {
                            x.BlogTagId,
                            name =
                                x.BlogTag?.Name
                                ?? "",
                            slug =
                                x.BlogTag?.Slug
                                ?? ""
                        }),

                seo = new
                {
                    title =
                        string.IsNullOrWhiteSpace(
                            post.SeoTitle
                        )
                            ? post.Title
                            : post.SeoTitle,

                    description =
                        string.IsNullOrWhiteSpace(
                            post.MetaDescription
                        )
                            ? post.Excerpt
                            : post.MetaDescription,

                    post.FocusKeyword,

                    canonicalUrl =
                        string.IsNullOrWhiteSpace(
                            post.CanonicalUrl
                        )
                            ? $"/blog/{post.Slug}"
                            : post.CanonicalUrl,

                    ogTitle =
                        string.IsNullOrWhiteSpace(
                            post.OgTitle
                        )
                            ? post.SeoTitle
                            : post.OgTitle,

                    ogDescription =
                        string.IsNullOrWhiteSpace(
                            post.OgDescription
                        )
                            ? post.MetaDescription
                            : post.OgDescription,

                    ogImageUrl =
                        string.IsNullOrWhiteSpace(
                            post.OgImageUrl
                        )
                            ? post.FeaturedImageUrl
                            : post.OgImageUrl,

                    post.SchemaType,
                    post.AllowIndex
                },

                related
            });
        }

        // =====================================================
        // GET: api/blog/featured
        // =====================================================

        [HttpGet("featured")]
        public async Task<IActionResult> GetFeatured()
        {
            var now =
                DateTime.UtcNow;

            var items =
                await _context.BlogPosts
                    .AsNoTracking()
                    .Where(x =>
                        x.IsFeatured
                        &&
                        (
                            (
                                x.Status ==
                                    "Published"
                                &&
                                (
                                    !x.PublishedAt
                                        .HasValue
                                    ||
                                    x.PublishedAt
                                        <= now
                                )
                            )
                            ||
                            (
                                x.Status ==
                                    "Scheduled"
                                &&
                                x.ScheduledAt
                                    .HasValue
                                &&
                                x.ScheduledAt
                                    <= now
                            )
                        )
                    )
                    .OrderByDescending(x =>
                        x.PublishedAt
                        ?? x.ScheduledAt
                        ?? x.CreatedAt
                    )
                    .Take(6)
                    .Select(x => new
                    {
                        x.Id,
                        x.Title,
                        x.Slug,
                        x.Excerpt,
                        x.FeaturedImageUrl,
                        x.FeaturedImageAlt,
                        x.ViewCount,

                        publishedAt =
                            x.PublishedAt
                            ?? x.ScheduledAt
                            ?? x.CreatedAt,

                        category =
                            x.Category == null
                                ? null
                                : new
                                {
                                    x.Category.Name,
                                    x.Category.Slug
                                }
                    })
                    .ToListAsync();

            return Ok(items);
        }

        // =====================================================
        // GET: api/blog/latest?count=3
        // آخرین مقالات منتشرشده، صرف‌نظر از Featured
        // =====================================================

        [HttpGet("latest")]
        public async Task<IActionResult> GetLatest(
            [FromQuery] int count = 3
        )
        {
            count =
                Math.Clamp(
                    count,
                    1,
                    12
                );

            var now =
                DateTime.UtcNow;

            var items =
                await _context.BlogPosts
                    .AsNoTracking()
                    .Where(x =>
                        (
                            x.Status == "Published"
                            &&
                            (
                                !x.PublishedAt.HasValue
                                ||
                                x.PublishedAt <= now
                            )
                        )
                        ||
                        (
                            x.Status == "Scheduled"
                            &&
                            x.ScheduledAt.HasValue
                            &&
                            x.ScheduledAt <= now
                        )
                    )
                    .OrderByDescending(x =>
                        x.PublishedAt
                        ?? x.ScheduledAt
                        ?? x.CreatedAt
                    )
                    .Take(count)
                    .Select(x => new
                    {
                        x.Id,
                        x.Title,
                        x.Slug,
                        x.Excerpt,
                        x.FeaturedImageUrl,
                        x.FeaturedImageAlt,
                        x.ViewCount,

                        publishedAt =
                            x.PublishedAt
                            ?? x.ScheduledAt
                            ?? x.CreatedAt,

                        category =
                            x.Category == null
                                ? null
                                : new
                                {
                                    x.Category.Id,
                                    x.Category.Name,
                                    x.Category.Slug
                                }
                    })
                    .ToListAsync();

            return Ok(items);
        }

        // =====================================================
        // GET: api/blog/categories
        // =====================================================

        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories()
        {
            var now =
                DateTime.UtcNow;

            var categories =
                await _context.BlogCategories
                    .AsNoTracking()
                    .Where(x =>
                        x.IsActive
                    )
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
                        postCount =
                            x.Posts.Count(p =>
                                (
                                    p.Status ==
                                        "Published"
                                    &&
                                    (
                                        !p.PublishedAt
                                            .HasValue
                                        ||
                                        p.PublishedAt
                                            <= now
                                    )
                                )
                                ||
                                (
                                    p.Status ==
                                        "Scheduled"
                                    &&
                                    p.ScheduledAt
                                        .HasValue
                                    &&
                                    p.ScheduledAt
                                        <= now
                                )
                            )
                    })
                    .ToListAsync();

            return Ok(categories);
        }

        // =====================================================
        // GET: api/blog/search?q=...
        // =====================================================

        [HttpGet("search")]
        public Task<IActionResult> Search(
            [FromQuery] string? q,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 12
        )
        {
            return GetPosts(
                search: q,
                page: page,
                pageSize: pageSize
            );
        }
    }
}
