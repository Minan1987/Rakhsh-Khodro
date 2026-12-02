using System.Text.RegularExpressions;

namespace RakhshKhodroAPI.Services
{
    public class BlogSeoAnalyzer
    {
        private static readonly Regex HtmlTagRegex =
            new(
                "<[^>]+>",
                RegexOptions.Compiled
            );

        private static readonly Regex H1Regex =
            new(
                @"<h1\b[^>]*>",
                RegexOptions.IgnoreCase
                | RegexOptions.Compiled
            );

        private static readonly Regex H2H3Regex =
            new(
                @"<h[23]\b[^>]*>",
                RegexOptions.IgnoreCase
                | RegexOptions.Compiled
            );

        private static readonly Regex ImageRegex =
            new(
                @"<img\b[^>]*>",
                RegexOptions.IgnoreCase
                | RegexOptions.Compiled
            );

        private static readonly Regex ImageAltRegex =
            new(
                @"\balt\s*=\s*[""'][^""']+[""']",
                RegexOptions.IgnoreCase
                | RegexOptions.Compiled
            );

        private static readonly Regex InternalLinkRegex =
            new(
                @"href\s*=\s*[""'](?:/|https?://(?:www\.)?rakhshkhodropars\.com(?:/|[""']))",
                RegexOptions.IgnoreCase
                | RegexOptions.Compiled
            );

        public BlogSeoAnalysis Analyze(
            BlogSeoAnalyzeInput input
        )
        {
            input ??=
                new BlogSeoAnalyzeInput();

            var checks =
                new List<BlogSeoCheck>();

            var title =
                input.Title?.Trim()
                ?? string.Empty;

            var seoTitle =
                string.IsNullOrWhiteSpace(
                    input.SeoTitle
                )
                    ? title
                    : input.SeoTitle.Trim();

            var description =
                input.MetaDescription?
                    .Trim()
                ?? string.Empty;

            var keyword =
                input.FocusKeyword?
                    .Trim()
                ?? string.Empty;

            var slug =
                input.Slug?.Trim()
                ?? string.Empty;

            var contentHtml =
                input.ContentHtml
                ?? string.Empty;

            var plainText =
                HtmlTagRegex
                    .Replace(
                        contentHtml,
                        " "
                    );

            plainText =
                Regex.Replace(
                    plainText,
                    @"\s+",
                    " "
                )
                .Trim();

            var wordCount =
                string.IsNullOrWhiteSpace(
                    plainText
                )
                    ? 0
                    : plainText
                        .Split(
                            ' ',
                            StringSplitOptions
                                .RemoveEmptyEntries
                        )
                        .Length;

            var h1Count =
                H1Regex.Matches(
                    contentHtml
                ).Count;

            var hasSubHeadings =
                H2H3Regex.IsMatch(
                    contentHtml
                );

            var imageTags =
                ImageRegex
                    .Matches(
                        contentHtml
                    )
                    .Select(x => x.Value)
                    .ToList();

            var imagesWithoutAlt =
                imageTags.Count(
                    image =>
                        !ImageAltRegex
                            .IsMatch(image)
                );

            var hasInternalLink =
                InternalLinkRegex
                    .IsMatch(
                        contentHtml
                    );

            Add(
                checks,
                "seo-title",
                "عنوان SEO",
                seoTitle.Length
                    is >= 30 and <= 65,
                seoTitle.Length == 0
                    ? "عنوان SEO وارد نشده است."
                    : $"طول عنوان SEO: {seoTitle.Length} کاراکتر",
                12
            );

            Add(
                checks,
                "meta-description",
                "Meta Description",
                description.Length
                    is >= 110 and <= 165,
                description.Length == 0
                    ? "Meta Description وارد نشده است."
                    : $"طول Meta Description: {description.Length} کاراکتر",
                12
            );

            Add(
                checks,
                "slug",
                "آدرس مقاله",
                !string.IsNullOrWhiteSpace(
                    slug
                )
                &&
                slug.Length <= 90,
                string.IsNullOrWhiteSpace(
                    slug
                )
                    ? "Slug وارد نشده است."
                    : $"Slug فعلی: {slug}",
                8
            );

            Add(
                checks,
                "focus-keyword",
                "کلمه کلیدی اصلی",
                !string.IsNullOrWhiteSpace(
                    keyword
                ),
                string.IsNullOrWhiteSpace(
                    keyword
                )
                    ? "Focus Keyword وارد نشده است."
                    : $"کلمه کلیدی: {keyword}",
                6
            );

            var keywordInTitle =
                !string.IsNullOrWhiteSpace(
                    keyword
                )
                &&
                seoTitle.Contains(
                    keyword,
                    StringComparison
                        .OrdinalIgnoreCase
                );

            Add(
                checks,
                "keyword-title",
                "کلمه کلیدی در عنوان",
                keywordInTitle,
                keywordInTitle
                    ? "کلمه کلیدی در عنوان SEO وجود دارد."
                    : "کلمه کلیدی اصلی را به شکل طبیعی در عنوان استفاده کنید.",
                8
            );

            var keywordInDescription =
                !string.IsNullOrWhiteSpace(
                    keyword
                )
                &&
                description.Contains(
                    keyword,
                    StringComparison
                        .OrdinalIgnoreCase
                );

            Add(
                checks,
                "keyword-description",
                "کلمه کلیدی در توضیحات",
                keywordInDescription,
                keywordInDescription
                    ? "کلمه کلیدی در Meta Description وجود دارد."
                    : "در صورت طبیعی بودن متن، کلمه کلیدی را در Meta Description قرار دهید.",
                6
            );

            var normalizedKeyword =
                SlugService.Generate(
                    keyword
                );

            var keywordInSlug =
                !string.IsNullOrWhiteSpace(
                    normalizedKeyword
                )
                &&
                SlugService.Generate(slug)
                    .Contains(
                        normalizedKeyword,
                        StringComparison
                            .OrdinalIgnoreCase
                    );

            Add(
                checks,
                "keyword-slug",
                "کلمه کلیدی در URL",
                keywordInSlug,
                keywordInSlug
                    ? "Slug با کلمه کلیدی مرتبط است."
                    : "در صورت مناسب بودن، Slug را با موضوع اصلی مقاله هماهنگ کنید.",
                5
            );

            Add(
                checks,
                "content-length",
                "حجم محتوا",
                wordCount >= 500,
                $"تعداد تقریبی کلمات: {wordCount}",
                10
            );

            // عنوان صفحه در Frontend به عنوان H1 نمایش داده می‌شود.
            // بنابراین داخل متن مقاله نباید H1 دیگری وجود داشته باشد.
            Add(
                checks,
                "h1",
                "ساختار H1",
                h1Count == 0,
                h1Count == 0
                    ? "H1 اصلی از عنوان مقاله ساخته می‌شود."
                    : $"داخل متن {h1Count} تگ H1 وجود دارد؛ از H2/H3 استفاده کنید.",
                7
            );

            Add(
                checks,
                "subheadings",
                "تیترهای داخلی",
                hasSubHeadings,
                hasSubHeadings
                    ? "مقاله دارای H2/H3 است."
                    : "برای خوانایی بهتر از H2 و H3 استفاده کنید.",
                6
            );

            var featuredImageOk =
                !string.IsNullOrWhiteSpace(
                    input.FeaturedImageUrl
                )
                &&
                !string.IsNullOrWhiteSpace(
                    input.FeaturedImageAlt
                );

            Add(
                checks,
                "featured-image",
                "تصویر شاخص و Alt",
                featuredImageOk,
                featuredImageOk
                    ? "تصویر شاخص و Alt تنظیم شده‌اند."
                    : "تصویر شاخص و متن Alt آن را کامل کنید.",
                8
            );

            Add(
                checks,
                "image-alt",
                "Alt تصاویر داخل مقاله",
                imagesWithoutAlt == 0,
                imageTags.Count == 0
                    ? "تصویری داخل متن مقاله وجود ندارد."
                    : imagesWithoutAlt == 0
                        ? "تمام تصاویر داخل متن Alt دارند."
                        : $"{imagesWithoutAlt} تصویر داخل متن Alt ندارد.",
                5
            );

            Add(
                checks,
                "internal-link",
                "لینک داخلی",
                hasInternalLink,
                hasInternalLink
                    ? "حداقل یک لینک داخلی شناسایی شد."
                    : "در صورت مرتبط بودن، به صفحات خودرو یا مقالات دیگر لینک داخلی بدهید.",
                7
            );

            var score =
                checks
                    .Where(x => x.Passed)
                    .Sum(x => x.Weight);

            var maxScore =
                checks.Sum(x => x.Weight);

            var normalizedScore =
                maxScore == 0
                    ? 0
                    : (int)Math.Round(
                        score
                        * 100d
                        / maxScore
                    );

            return new BlogSeoAnalysis
            {
                Score =
                    Math.Clamp(
                        normalizedScore,
                        0,
                        100
                    ),

                Label =
                    normalizedScore >= 85
                        ? "عالی"
                        : normalizedScore >= 70
                            ? "خوب"
                            : normalizedScore >= 50
                                ? "نیازمند بهبود"
                                : "ضعیف",

                WordCount =
                    wordCount,

                Checks =
                    checks
            };
        }

        private static void Add(
            ICollection<BlogSeoCheck> checks,
            string key,
            string title,
            bool passed,
            string message,
            int weight
        )
        {
            checks.Add(
                new BlogSeoCheck
                {
                    Key = key,
                    Title = title,
                    Passed = passed,
                    Message = message,
                    Weight = weight
                }
            );
        }
    }

    public class BlogSeoAnalyzeInput
    {
        public string Title { get; set; } =
            string.Empty;

        public string Slug { get; set; } =
            string.Empty;

        public string ContentHtml { get; set; } =
            string.Empty;

        public string FeaturedImageUrl { get; set; } =
            string.Empty;

        public string FeaturedImageAlt { get; set; } =
            string.Empty;

        public string SeoTitle { get; set; } =
            string.Empty;

        public string MetaDescription { get; set; } =
            string.Empty;

        public string FocusKeyword { get; set; } =
            string.Empty;
    }

    public class BlogSeoAnalysis
    {
        public int Score { get; set; }

        public string Label { get; set; } =
            string.Empty;

        public int WordCount { get; set; }

        public List<BlogSeoCheck> Checks { get; set; } =
            new();
    }

    public class BlogSeoCheck
    {
        public string Key { get; set; } =
            string.Empty;

        public string Title { get; set; } =
            string.Empty;

        public bool Passed { get; set; }

        public string Message { get; set; } =
            string.Empty;

        public int Weight { get; set; }
    }
}
