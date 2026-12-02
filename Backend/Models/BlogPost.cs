namespace RakhshKhodroAPI.Models
{
    public class BlogPost
    {
        public int Id { get; set; }

        // =====================================================
        // Main Content
        // =====================================================

        public string Title { get; set; } = string.Empty;

        public string Slug { get; set; } = string.Empty;

        public string Excerpt { get; set; } = string.Empty;

        // HTML خروجی Editor
        public string ContentHtml { get; set; } = string.Empty;

        // =====================================================
        // Featured Image
        // =====================================================

        public string FeaturedImageUrl { get; set; } = string.Empty;

        public string FeaturedImageAlt { get; set; } = string.Empty;

        // =====================================================
        // Relations
        // =====================================================

        public int CategoryId { get; set; }

        public BlogCategory? Category { get; set; }

        public int AuthorId { get; set; }

        public User? Author { get; set; }

        public ICollection<BlogPostTag> PostTags { get; set; } =
            new List<BlogPostTag>();

        // =====================================================
        // Publishing
        // =====================================================

        // Draft | Published | Scheduled
        public string Status { get; set; } = "Draft";

        public bool IsFeatured { get; set; } = false;

        public DateTime? PublishedAt { get; set; }

        public DateTime? ScheduledAt { get; set; }

        public DateTime CreatedAt { get; set; } =
            DateTime.UtcNow;

        public DateTime UpdatedAt { get; set; } =
            DateTime.UtcNow;

        public int ViewCount { get; set; } = 0;

        // =====================================================
        // SEO
        // =====================================================

        public string SeoTitle { get; set; } = string.Empty;

        public string MetaDescription { get; set; } = string.Empty;

        public string FocusKeyword { get; set; } = string.Empty;

        public string CanonicalUrl { get; set; } = string.Empty;

        public string OgTitle { get; set; } = string.Empty;

        public string OgDescription { get; set; } = string.Empty;

        public string OgImageUrl { get; set; } = string.Empty;

        // NewsArticle | BlogPosting
        public string SchemaType { get; set; } = "NewsArticle";

        // false => noindex
        public bool AllowIndex { get; set; } = true;
    }
}
