using System.ComponentModel.DataAnnotations;

namespace RakhshKhodroAPI.Models
{
    public class SalesCircular
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(250)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(100)]
        public string SaleType { get; set; } = string.Empty;

        [MaxLength(1000)]
        public string Description { get; set; } = string.Empty;

        [Required]
        [MaxLength(500)]
        public string PdfUrl { get; set; } = string.Empty;

        public DateTime PublishDate { get; set; } = DateTime.UtcNow;

        public DateTime? SaleStartDate { get; set; }

        public DateTime? SaleEndDate { get; set; }

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}