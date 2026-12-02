using System.Security.Cryptography;

namespace RakhshKhodroAPI.Services
{
    public class PasswordHasher
    {
        public string HashPassword(string password)
        {
            if (string.IsNullOrWhiteSpace(password))
                throw new ArgumentException(
                    "Password cannot be empty.",
                    nameof(password));

            byte[] salt = RandomNumberGenerator.GetBytes(16);

            using var pbkdf2 = new Rfc2898DeriveBytes(
                password,
                salt,
                100_000,
                HashAlgorithmName.SHA256);

            byte[] hash = pbkdf2.GetBytes(32);

            return $"{Convert.ToBase64String(salt)}:{Convert.ToBase64String(hash)}";
        }

        public bool VerifyPassword(string password, string storedHash)
        {
            if (string.IsNullOrWhiteSpace(password) ||
                string.IsNullOrWhiteSpace(storedHash))
                return false;

            var parts = storedHash.Split(':');

            if (parts.Length != 2)
                return false;

            try
            {
                byte[] salt = Convert.FromBase64String(parts[0]);
                byte[] storedPasswordHash =
                    Convert.FromBase64String(parts[1]);

                using var pbkdf2 = new Rfc2898DeriveBytes(
                    password,
                    salt,
                    100_000,
                    HashAlgorithmName.SHA256);

                byte[] passwordHash = pbkdf2.GetBytes(32);

                return CryptographicOperations.FixedTimeEquals(
                    passwordHash,
                    storedPasswordHash);
            }
            catch
            {
                return false;
            }
        }
    }
}