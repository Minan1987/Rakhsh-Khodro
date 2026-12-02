namespace RakhshKhodroAPI.Models
{
    public class Dealership
    {
        public int Id { get; set; }

        public int SortOrder { get; set; }

        public string ContactName { get; set; } = string.Empty;

        public string Name { get; set; } = string.Empty;

        public string City { get; set; } = string.Empty;

        // =====================================================
        // Phones
        // =====================================================

        public string? SalesPhone { get; set; }

        public string? ServicePhone { get; set; }

        public string? Mobile { get; set; }

        // =====================================================
        // Addresses
        // =====================================================

        public string? ServiceAddress { get; set; }

        public string? SalesAddress { get; set; }

        // =====================================================
        // Google Maps Links
        //
        // Admin فقط لینک Google Maps را ذخیره می‌کند.
        // =====================================================

        public string? SalesMapUrl { get; set; }

        public string? ServiceMapUrl { get; set; }

        // =====================================================
        // Legacy Coordinates
        //
        // برای اطلاعات قبلی نگه می‌داریم ولی در پنل ادمین
        // دیگر نمایش داده نمی‌شوند.
        // =====================================================

        public double? SalesLatitude { get; set; }

        public double? SalesLongitude { get; set; }

        public double? ServiceLatitude { get; set; }

        public double? ServiceLongitude { get; set; }

        // =====================================================
        // Status
        // =====================================================

        public bool IsActive { get; set; } = true;
    }
}