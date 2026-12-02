namespace RakhshKhodroAPI.Models
{
    public class Message
    {
        public int Id { get; set; }

        public string Title { get; set; } = string.Empty;

        public string Body { get; set; } = string.Empty;

        // اگر true باشد یعنی پیام برای همه Userها ارسال شده
        public bool IsBroadcast { get; set; } = false;

        // Admin ارسال‌کننده
        public int CreatedByUserId { get; set; }

        public User? CreatedByUser { get; set; }

        public DateTime CreatedAt { get; set; } =
            DateTime.UtcNow;

        public List<MessageRecipient> Recipients { get; set; } =
            new();
    }
}