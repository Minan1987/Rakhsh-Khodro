namespace RakhshKhodroAPI.Models
{
    public class MessageRecipient
    {
        public int Id { get; set; }

        public int MessageId { get; set; }

        public Message? Message { get; set; }

        // کاربری که پیام را دریافت کرده
        public int UserId { get; set; }

        public User? User { get; set; }

        public bool IsRead { get; set; } = false;

        public DateTime? ReadAt { get; set; }
    }
}