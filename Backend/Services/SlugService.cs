using System.Text.RegularExpressions;

namespace RakhshKhodroAPI.Services
{
    public static class SlugService
    {
        public static string Generate(
            string? value
        )
        {
            if (string.IsNullOrWhiteSpace(value))
            {
                return string.Empty;
            }

            var slug =
                value
                    .Trim()
                    .ToLowerInvariant();

            // فاصله و underscore -> hyphen
            slug = Regex.Replace(
                slug,
                @"[\s_]+",
                "-"
            );

            // حروف همه زبان‌ها (از جمله فارسی)، عدد و hyphen مجازند.
            slug = Regex.Replace(
                slug,
                @"[^\p{L}\p{Nd}\-]+",
                ""
            );

            slug = Regex.Replace(
                slug,
                @"-+",
                "-"
            );

            return slug.Trim('-');
        }
    }
}
