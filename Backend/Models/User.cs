namespace RakhshKhodroAPI.Models
{
    public class User
    {
        public int Id { get; set; }

        public string Username { get; set; } = string.Empty;

        public string PasswordHash { get; set; } = string.Empty;

        // مهم:
        // اگر هنگام ساخت کاربر Role تعیین نشود،
        // به هیچ عنوان Admin ساخته نشود.
        public string Role { get; set; } = "User";

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
