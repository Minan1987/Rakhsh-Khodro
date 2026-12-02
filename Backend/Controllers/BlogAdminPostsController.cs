using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Data;
using RakhshKhodroAPI.Models;
using RakhshKhodroAPI.Services;

namespace RakhshKhodroAPI.Controllers
{
    [ApiController]
    [Route("api/blog-admin/posts")]
    [Authorize(Policy = "BlogAdmin")]
    public class BlogAdminPostsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly BlogSeoAnalyzer _seoAnalyzer;

        public BlogAdminPostsController(
            AppDbContext context,
            BlogSeoAnalyzer seoAnalyzer
        )
        {
            _context = context;
            _seoAnalyzer = seoAnalyzer;
        }

        // =====================================================
        // GET: api/blog-admin/posts
        // =====================================================

        [HttpGet]
        public async Task<IActionResult> GetPosts(
            [FromQuery] string? search = null,
            [FromQuery] string status = "all",
            [FromQuery] int? categoryId = null,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 25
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
                    100
                );

            var query =
                _context.BlogPosts
                    .AsNoTracking()
                    .AsQueryable();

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
                        x.Slug.Contains(
                            cleanSearch
                        )
                    );
            }

            status =
                status?.Trim()
                    ?? "all";

            if (!status.Equals(
                    "all",
                    StringComparison.OrdinalIgnoreCase
                ))
            {
                var normalizedStatus =
                    NormalizeStatus(status);

                if (normalizedStatus == null)
                {
                    return BadRequest(new
                    {
                        message =
                            "وضعیت مقاله معتبر نیست."
                    });
                }

                query =
                    query.Where(x =>
                        x.Status ==
                            normalizedStatus
                    );
            }

            if (categoryId.HasValue)
            {
                query =
                    query.Where(x =>
                        x.CategoryId ==
                            categoryId.Value
                    );
            }

            var totalCount =
                await query.CountAsync();

            var items =
                await query
                    .OrderByDescending(x =>
                        x.UpdatedAt
                    )
                    .ThenByDescending(x =>
                        x.Id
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
                        x.Status,
                        x.IsFeatured,
                        x.AllowIndex,
                        x.ViewCount,
                        x.PublishedAt,
                        x.ScheduledAt,
                        x.CreatedAt,
                        x.UpdatedAt,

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
                                }
                    })
                    .ToListAsync();

            var totalPages =
                totalCount == 0
                    ? 1
                    : (int)Math.Ceiling(
                        totalCount
                        / (double)pageSize
                    );

            var stats = new
            {
                total =
                    await _context
                        .BlogPosts
                        .CountAsync(),

                published =
                    await _context
                        .BlogPosts
                        .CountAsync(x =>
                            x.Status ==
                                "Published"
                        ),

                drafts =
                    await _context
                        .BlogPosts
                        .CountAsync(x =>
                            x.Status ==
                                "Draft"
                        ),

                scheduled =
                    await _context
                        .BlogPosts
                        .CountAsync(x =>
                            x.Status ==
                                "Scheduled"
                        )
            };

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
                },

                stats
            });
        }

        // =====================================================
        // GET: api/blog-admin/posts/5
        // =====================================================

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetPost(
            int id
        )
        {
            var post =
                await _context.BlogPosts
                    .AsNoTracking()
                    .Include(x =>
                        x.PostTags
                    )
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (post == null)
            {
                return NotFound(new
                {
                    message =
                        "مقاله پیدا نشد."
                });
            }

            var seo =
                _seoAnalyzer.Analyze(
                    ToSeoInput(post)
                );

            return Ok(new
            {
                post.Id,
                post.Title,
                post.Slug,
                post.Excerpt,
                post.ContentHtml,
                post.FeaturedImageUrl,
                post.FeaturedImageAlt,
                post.CategoryId,
                post.AuthorId,
                tagIds =
                    post.PostTags
                        .Select(x =>
                            x.BlogTagId
                        )
                        .ToArray(),
                post.Status,
                post.IsFeatured,
                post.PublishedAt,
                post.ScheduledAt,
                post.CreatedAt,
                post.UpdatedAt,
                post.ViewCount,
                post.SeoTitle,
                post.MetaDescription,
                post.FocusKeyword,
                post.CanonicalUrl,
                post.OgTitle,
                post.OgDescription,
                post.OgImageUrl,
                post.SchemaType,
                post.AllowIndex,
                seo
            });
        }

        // =====================================================
        // POST: api/blog-admin/posts
        // =====================================================

        [HttpPost]
        public async Task<IActionResult> CreatePost(
            [FromBody] BlogPostUpsertRequest request
        )
        {
            var validation =
                await ValidateRequest(
                    request
                );

            if (validation != null)
            {
                return validation;
            }

            var authorId =
                GetCurrentUserId();

            if (!authorId.HasValue)
            {
                return Unauthorized();
            }

            var slug =
                ResolveSlug(
                    request.Slug,
                    request.Title
                );

            if (
                await _context.BlogPosts
                    .AnyAsync(x =>
                        x.Slug == slug
                    )
            )
            {
                return Conflict(new
                {
                    message =
                        "این Slug قبلاً برای مقاله دیگری استفاده شده است."
                });
            }

            var post =
                new BlogPost
                {
                    Title =
                        request.Title.Trim(),

                    Slug =
                        slug,

                    Excerpt =
                        request.Excerpt?.Trim()
                        ?? string.Empty,

                    ContentHtml =
                        request.ContentHtml
                        ?? string.Empty,

                    FeaturedImageUrl =
                        request.FeaturedImageUrl?
                            .Trim()
                        ?? string.Empty,

                    FeaturedImageAlt =
                        request.FeaturedImageAlt?
                            .Trim()
                        ?? string.Empty,

                    CategoryId =
                        request.CategoryId,

                    AuthorId =
                        authorId.Value,

                    Status =
                        NormalizeStatus(
                            request.Status
                        )
                        ?? "Draft",

                    IsFeatured =
                        request.IsFeatured,

                    PublishedAt =
                        request.PublishedAt,

                    ScheduledAt =
                        request.ScheduledAt,

                    CreatedAt =
                        DateTime.UtcNow,

                    UpdatedAt =
                        DateTime.UtcNow,

                    SeoTitle =
                        request.SeoTitle?.Trim()
                        ?? string.Empty,

                    MetaDescription =
                        request.MetaDescription?.Trim()
                        ?? string.Empty,

                    FocusKeyword =
                        request.FocusKeyword?.Trim()
                        ?? string.Empty,

                    CanonicalUrl =
                        request.CanonicalUrl?.Trim()
                        ?? string.Empty,

                    OgTitle =
                        request.OgTitle?.Trim()
                        ?? string.Empty,

                    OgDescription =
                        request.OgDescription?.Trim()
                        ?? string.Empty,

                    OgImageUrl =
                        request.OgImageUrl?.Trim()
                        ?? string.Empty,

                    SchemaType =
                        NormalizeSchemaType(
                            request.SchemaType
                        ),

                    AllowIndex =
                        request.AllowIndex
                };

            ApplyPublishingDates(post);

            _context.BlogPosts.Add(
                post
            );

            await _context
                .SaveChangesAsync();

            await ReplaceTags(
                post.Id,
                request.TagIds
            );

            var seo =
                _seoAnalyzer.Analyze(
                    ToSeoInput(post)
                );

            return CreatedAtAction(
                nameof(GetPost),
                new
                {
                    id = post.Id
                },
                new
                {
                    message =
                        "مقاله با موفقیت ساخته شد.",

                    post.Id,
                    post.Title,
                    post.Slug,
                    post.Status,
                    seo
                }
            );
        }

        // =====================================================
        // PUT: api/blog-admin/posts/5
        // =====================================================

        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdatePost(
            int id,
            [FromBody] BlogPostUpsertRequest request
        )
        {
            var post =
                await _context.BlogPosts
                    .Include(x =>
                        x.PostTags
                    )
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (post == null)
            {
                return NotFound(new
                {
                    message =
                        "مقاله پیدا نشد."
                });
            }

            var validation =
                await ValidateRequest(
                    request
                );

            if (validation != null)
            {
                return validation;
            }

            var slug =
                ResolveSlug(
                    request.Slug,
                    request.Title
                );

            if (
                await _context.BlogPosts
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
                        "این Slug قبلاً برای مقاله دیگری استفاده شده است."
                });
            }

            post.Title =
                request.Title.Trim();

            post.Slug =
                slug;

            post.Excerpt =
                request.Excerpt?.Trim()
                ?? string.Empty;

            post.ContentHtml =
                request.ContentHtml
                ?? string.Empty;

            post.FeaturedImageUrl =
                request.FeaturedImageUrl?
                    .Trim()
                ?? string.Empty;

            post.FeaturedImageAlt =
                request.FeaturedImageAlt?
                    .Trim()
                ?? string.Empty;

            post.CategoryId =
                request.CategoryId;

            post.Status =
                NormalizeStatus(
                    request.Status
                )
                ?? "Draft";

            post.IsFeatured =
                request.IsFeatured;

            post.PublishedAt =
                request.PublishedAt;

            post.ScheduledAt =
                request.ScheduledAt;

            post.UpdatedAt =
                DateTime.UtcNow;

            post.SeoTitle =
                request.SeoTitle?.Trim()
                ?? string.Empty;

            post.MetaDescription =
                request.MetaDescription?.Trim()
                ?? string.Empty;

            post.FocusKeyword =
                request.FocusKeyword?.Trim()
                ?? string.Empty;

            post.CanonicalUrl =
                request.CanonicalUrl?.Trim()
                ?? string.Empty;

            post.OgTitle =
                request.OgTitle?.Trim()
                ?? string.Empty;

            post.OgDescription =
                request.OgDescription?.Trim()
                ?? string.Empty;

            post.OgImageUrl =
                request.OgImageUrl?.Trim()
                ?? string.Empty;

            post.SchemaType =
                NormalizeSchemaType(
                    request.SchemaType
                );

            post.AllowIndex =
                request.AllowIndex;

            ApplyPublishingDates(post);

            await ReplaceTags(
                post.Id,
                request.TagIds,
                saveImmediately: false
            );

            await _context
                .SaveChangesAsync();

            var seo =
                _seoAnalyzer.Analyze(
                    ToSeoInput(post)
                );

            return Ok(new
            {
                message =
                    "مقاله با موفقیت ویرایش شد.",

                post.Id,
                post.Title,
                post.Slug,
                post.Status,
                seo
            });
        }

        // =====================================================
        // POST: api/blog-admin/posts/5/publish
        // =====================================================

        [HttpPost("{id:int}/publish")]
        public async Task<IActionResult> Publish(
            int id
        )
        {
            var post =
                await _context.BlogPosts
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (post == null)
            {
                return NotFound(new
                {
                    message =
                        "مقاله پیدا نشد."
                });
            }

            post.Status =
                "Published";

            post.PublishedAt =
                DateTime.UtcNow;

            post.ScheduledAt =
                null;

            post.UpdatedAt =
                DateTime.UtcNow;

            await _context
                .SaveChangesAsync();

            return Ok(new
            {
                message =
                    "مقاله منتشر شد.",
                post.Id,
                post.Status,
                post.PublishedAt
            });
        }

        // =====================================================
        // POST: api/blog-admin/posts/5/draft
        // =====================================================

        [HttpPost("{id:int}/draft")]
        public async Task<IActionResult> Draft(
            int id
        )
        {
            var post =
                await _context.BlogPosts
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (post == null)
            {
                return NotFound(new
                {
                    message =
                        "مقاله پیدا نشد."
                });
            }

            post.Status =
                "Draft";

            post.ScheduledAt =
                null;

            post.UpdatedAt =
                DateTime.UtcNow;

            await _context
                .SaveChangesAsync();

            return Ok(new
            {
                message =
                    "مقاله به پیش‌نویس منتقل شد.",
                post.Id,
                post.Status
            });
        }

        // =====================================================
        // POST: api/blog-admin/posts/5/schedule
        // =====================================================

        [HttpPost("{id:int}/schedule")]
        public async Task<IActionResult> Schedule(
            int id,
            [FromBody] ScheduleBlogPostRequest request
        )
        {
            if (
                request == null
                ||
                request.ScheduledAt
                    <= DateTime.UtcNow
            )
            {
                return BadRequest(new
                {
                    message =
                        "زمان انتشار باید در آینده باشد."
                });
            }

            var post =
                await _context.BlogPosts
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (post == null)
            {
                return NotFound(new
                {
                    message =
                        "مقاله پیدا نشد."
                });
            }

            post.Status =
                "Scheduled";

            post.ScheduledAt =
                request.ScheduledAt;

            post.PublishedAt =
                null;

            post.UpdatedAt =
                DateTime.UtcNow;

            await _context
                .SaveChangesAsync();

            return Ok(new
            {
                message =
                    "انتشار مقاله زمان‌بندی شد.",
                post.Id,
                post.Status,
                post.ScheduledAt
            });
        }

        // =====================================================
        // DELETE: api/blog-admin/posts/5
        // =====================================================

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeletePost(
            int id
        )
        {
            var post =
                await _context.BlogPosts
                    .FirstOrDefaultAsync(x =>
                        x.Id == id
                    );

            if (post == null)
            {
                return NotFound(new
                {
                    message =
                        "مقاله پیدا نشد."
                });
            }

            _context.BlogPosts.Remove(
                post
            );

            await _context
                .SaveChangesAsync();

            return Ok(new
            {
                message =
                    "مقاله حذف شد."
            });
        }

        // =====================================================
        // POST: api/blog-admin/posts/analyze-seo
        // =====================================================

        [HttpPost("analyze-seo")]
        public IActionResult AnalyzeSeo(
            [FromBody] BlogSeoAnalyzeInput input
        )
        {
            return Ok(
                _seoAnalyzer.Analyze(
                    input
                )
            );
        }

        // =====================================================
        // Helpers
        // =====================================================

        private int? GetCurrentUserId()
        {
            var value =
                User.FindFirstValue(
                    ClaimTypes.NameIdentifier
                );

            return int.TryParse(
                value,
                out var id
            )
                ? id
                : null;
        }

        private async Task<IActionResult?> ValidateRequest(
            BlogPostUpsertRequest request
        )
        {
            if (
                request == null
                ||
                string.IsNullOrWhiteSpace(
                    request.Title
                )
            )
            {
                return BadRequest(new
                {
                    message =
                        "عنوان مقاله الزامی است."
                });
            }

            if (request.Title.Trim().Length > 250)
            {
                return BadRequest(new
                {
                    message =
                        "عنوان مقاله بیش از حد طولانی است."
                });
            }

            if (
                !await _context
                    .BlogCategories
                    .AnyAsync(x =>
                        x.Id ==
                            request.CategoryId
                    )
            )
            {
                return BadRequest(new
                {
                    message =
                        "دسته‌بندی انتخاب‌شده معتبر نیست."
                });
            }

            var status =
                NormalizeStatus(
                    request.Status
                );

            if (status == null)
            {
                return BadRequest(new
                {
                    message =
                        "Status باید Draft، Published یا Scheduled باشد."
                });
            }

            if (
                status ==
                    "Scheduled"
                &&
                (
                    !request.ScheduledAt
                        .HasValue
                    ||
                    request.ScheduledAt
                        <= DateTime.UtcNow
                )
            )
            {
                return BadRequest(new
                {
                    message =
                        "برای مقاله زمان‌بندی‌شده باید زمان انتشار آینده تعیین شود."
                });
            }

            var tagIds =
                request.TagIds?
                    .Distinct()
                    .ToArray()
                ?? Array.Empty<int>();

            if (tagIds.Length > 0)
            {
                var existingCount =
                    await _context.BlogTags
                        .CountAsync(x =>
                            tagIds.Contains(
                                x.Id
                            )
                        );

                if (
                    existingCount
                    != tagIds.Length
                )
                {
                    return BadRequest(new
                    {
                        message =
                            "یک یا چند تگ انتخاب‌شده معتبر نیست."
                    });
                }
            }

            return null;
        }

        private async Task ReplaceTags(
            int postId,
            IEnumerable<int>? tagIds,
            bool saveImmediately = true
        )
        {
            var current =
                await _context
                    .BlogPostTags
                    .Where(x =>
                        x.BlogPostId ==
                            postId
                    )
                    .ToListAsync();

            _context.BlogPostTags
                .RemoveRange(current);

            var cleanIds =
                tagIds?
                    .Distinct()
                    .ToArray()
                ?? Array.Empty<int>();

            foreach (
                var tagId
                in cleanIds
            )
            {
                _context.BlogPostTags.Add(
                    new BlogPostTag
                    {
                        BlogPostId =
                            postId,
                        BlogTagId =
                            tagId
                    }
                );
            }

            if (saveImmediately)
            {
                await _context
                    .SaveChangesAsync();
            }
        }

        private static string ResolveSlug(
            string? slug,
            string title
        )
        {
            var result =
                SlugService.Generate(
                    string.IsNullOrWhiteSpace(
                        slug
                    )
                        ? title
                        : slug
                );

            return string.IsNullOrWhiteSpace(
                result
            )
                ? Guid.NewGuid()
                    .ToString("N")
                : result;
        }

        private static string? NormalizeStatus(
            string? status
        )
        {
            if (string.IsNullOrWhiteSpace(status))
            {
                return "Draft";
            }

            if (
                status.Equals(
                    "Draft",
                    StringComparison.OrdinalIgnoreCase
                )
            )
            {
                return "Draft";
            }

            if (
                status.Equals(
                    "Published",
                    StringComparison.OrdinalIgnoreCase
                )
            )
            {
                return "Published";
            }

            if (
                status.Equals(
                    "Scheduled",
                    StringComparison.OrdinalIgnoreCase
                )
            )
            {
                return "Scheduled";
            }

            return null;
        }

        private static string NormalizeSchemaType(
            string? schemaType
        )
        {
            return schemaType?.Equals(
                    "BlogPosting",
                    StringComparison.OrdinalIgnoreCase
                )
                == true
                    ? "BlogPosting"
                    : "NewsArticle";
        }

        private static void ApplyPublishingDates(
            BlogPost post
        )
        {
            if (post.Status == "Published")
            {
                post.PublishedAt ??=
                    DateTime.UtcNow;

                post.ScheduledAt =
                    null;
            }
            else if (
                post.Status == "Draft"
            )
            {
                post.ScheduledAt =
                    null;
            }
            else if (
                post.Status ==
                    "Scheduled"
            )
            {
                post.PublishedAt =
                    null;
            }
        }

        private static BlogSeoAnalyzeInput ToSeoInput(
            BlogPost post
        )
        {
            return new BlogSeoAnalyzeInput
            {
                Title =
                    post.Title,

                Slug =
                    post.Slug,

                ContentHtml =
                    post.ContentHtml,

                FeaturedImageUrl =
                    post.FeaturedImageUrl,

                FeaturedImageAlt =
                    post.FeaturedImageAlt,

                SeoTitle =
                    post.SeoTitle,

                MetaDescription =
                    post.MetaDescription,

                FocusKeyword =
                    post.FocusKeyword
            };
        }
    }

    public class BlogPostUpsertRequest
    {
        public string Title { get; set; } =
            string.Empty;

        public string Slug { get; set; } =
            string.Empty;

        public string Excerpt { get; set; } =
            string.Empty;

        public string ContentHtml { get; set; } =
            string.Empty;

        public string FeaturedImageUrl { get; set; } =
            string.Empty;

        public string FeaturedImageAlt { get; set; } =
            string.Empty;

        public int CategoryId { get; set; }

        public int[] TagIds { get; set; } =
            Array.Empty<int>();

        public string Status { get; set; } =
            "Draft";

        public bool IsFeatured { get; set; }

        public DateTime? PublishedAt { get; set; }

        public DateTime? ScheduledAt { get; set; }

        public string SeoTitle { get; set; } =
            string.Empty;

        public string MetaDescription { get; set; } =
            string.Empty;

        public string FocusKeyword { get; set; } =
            string.Empty;

        public string CanonicalUrl { get; set; } =
            string.Empty;

        public string OgTitle { get; set; } =
            string.Empty;

        public string OgDescription { get; set; } =
            string.Empty;

        public string OgImageUrl { get; set; } =
            string.Empty;

        public string SchemaType { get; set; } =
            "NewsArticle";

        public bool AllowIndex { get; set; } =
            true;
    }

    public class ScheduleBlogPostRequest
    {
        public DateTime ScheduledAt { get; set; }
    }
}
