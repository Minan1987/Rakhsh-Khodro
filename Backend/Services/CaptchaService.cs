using Microsoft.Extensions.Caching.Memory;
using System.Security.Cryptography;

namespace RakhshKhodroAPI.Services
{
    public class CaptchaService
    {
        private const int CaptchaLength = 5;
        private const int ExpiresInSeconds = 300;

        private readonly IMemoryCache _cache;

        public CaptchaService(IMemoryCache cache)
        {
            _cache = cache;
        }

        public CaptchaChallenge Create()
        {
            var code = GenerateCode();

            var id =
                Guid.NewGuid()
                    .ToString("N");

            _cache.Set(
                GetCacheKey(id),
                code,
                TimeSpan.FromSeconds(
                    ExpiresInSeconds
                )
            );

            var imageBytes =
                CaptchaBitmapGenerator.CreateBmp(
                    code
                );

            return new CaptchaChallenge
            {
                CaptchaId = id,

                ImageDataUrl =
                    "data:image/bmp;base64,"
                    + Convert.ToBase64String(
                        imageBytes
                    ),

                ExpiresInSeconds =
                    ExpiresInSeconds
            };
        }

        public bool Validate(
            string? captchaId,
            string? captchaCode
        )
        {
            if (
                string.IsNullOrWhiteSpace(
                    captchaId
                )
                ||
                string.IsNullOrWhiteSpace(
                    captchaCode
                )
            )
            {
                return false;
            }

            var key =
                GetCacheKey(
                    captchaId.Trim()
                );

            if (
                !_cache.TryGetValue(
                    key,
                    out string? expectedCode
                )
                ||
                string.IsNullOrWhiteSpace(
                    expectedCode
                )
            )
            {
                return false;
            }

            // Captcha یک‌بار مصرف است.
            _cache.Remove(key);

            return string.Equals(
                expectedCode,
                captchaCode.Trim(),
                StringComparison.Ordinal
            );
        }

        private static string GenerateCode()
        {
            Span<char> chars =
                stackalloc char[
                    CaptchaLength
                ];

            for (
                var i = 0;
                i < chars.Length;
                i++
            )
            {
                chars[i] =
                    (char)(
                        '0'
                        + RandomNumberGenerator
                            .GetInt32(
                                0,
                                10
                            )
                    );
            }

            return new string(chars);
        }

        private static string GetCacheKey(
            string id
        )
        {
            return $"captcha:{id}";
        }
    }

    public class CaptchaChallenge
    {
        public string CaptchaId { get; set; } =
            string.Empty;

        public string ImageDataUrl { get; set; } =
            string.Empty;

        public int ExpiresInSeconds { get; set; }
    }

    internal static class CaptchaBitmapGenerator
    {
        private const int Width = 190;
        private const int Height = 64;

        // فونت Bitmap ساده 5x7 برای اعداد
        private static readonly Dictionary<
            char,
            string[]
        > Digits = new()
        {
            ['0'] = new[]
            {
                "11111",
                "10001",
                "10011",
                "10101",
                "11001",
                "10001",
                "11111"
            },

            ['1'] = new[]
            {
                "00100",
                "01100",
                "00100",
                "00100",
                "00100",
                "00100",
                "01110"
            },

            ['2'] = new[]
            {
                "11110",
                "00001",
                "00001",
                "11110",
                "10000",
                "10000",
                "11111"
            },

            ['3'] = new[]
            {
                "11110",
                "00001",
                "00001",
                "01110",
                "00001",
                "00001",
                "11110"
            },

            ['4'] = new[]
            {
                "10010",
                "10010",
                "10010",
                "11111",
                "00010",
                "00010",
                "00010"
            },

            ['5'] = new[]
            {
                "11111",
                "10000",
                "10000",
                "11110",
                "00001",
                "00001",
                "11110"
            },

            ['6'] = new[]
            {
                "01111",
                "10000",
                "10000",
                "11110",
                "10001",
                "10001",
                "01110"
            },

            ['7'] = new[]
            {
                "11111",
                "00001",
                "00010",
                "00100",
                "01000",
                "01000",
                "01000"
            },

            ['8'] = new[]
            {
                "01110",
                "10001",
                "10001",
                "01110",
                "10001",
                "10001",
                "01110"
            },

            ['9'] = new[]
            {
                "01110",
                "10001",
                "10001",
                "01111",
                "00001",
                "00001",
                "11110"
            }
        };

        public static byte[] CreateBmp(
            string code
        )
        {
            var pixels =
                new byte[
                    Width
                    * Height
                    * 3
                ];

            // Background
            for (
                var y = 0;
                y < Height;
                y++
            )
            {
                for (
                    var x = 0;
                    x < Width;
                    x++
                )
                {
                    SetPixel(
                        pixels,
                        x,
                        y,
                        242,
                        242,
                        242
                    );
                }
            }

            AddNoise(pixels);

            const int scale = 6;
            const int startX = 12;
            const int gap = 7;

            for (
                var i = 0;
                i < code.Length;
                i++
            )
            {
                var jitterY =
                    RandomNumberGenerator
                        .GetInt32(
                            -3,
                            4
                        );

                DrawDigit(
                    pixels,
                    code[i],
                    startX
                        + i
                        * (
                            5 * scale
                            + gap
                        ),
                    10 + jitterY,
                    scale
                );
            }

            return Encode24BitBmp(
                pixels
            );
        }

        private static void DrawDigit(
            byte[] pixels,
            char digit,
            int originX,
            int originY,
            int scale
        )
        {
            var glyph =
                Digits[digit];

            for (
                var row = 0;
                row < glyph.Length;
                row++
            )
            {
                for (
                    var col = 0;
                    col < glyph[row].Length;
                    col++
                )
                {
                    if (
                        glyph[row][col]
                        != '1'
                    )
                    {
                        continue;
                    }

                    for (
                        var sy = 0;
                        sy < scale;
                        sy++
                    )
                    {
                        for (
                            var sx = 0;
                            sx < scale;
                            sx++
                        )
                        {
                            SetPixel(
                                pixels,
                                originX
                                    + col
                                    * scale
                                    + sx,
                                originY
                                    + row
                                    * scale
                                    + sy,
                                20,
                                20,
                                20
                            );
                        }
                    }
                }
            }
        }

        private static void AddNoise(
            byte[] pixels
        )
        {
            // نقاط تصادفی
            for (
                var i = 0;
                i < 450;
                i++
            )
            {
                var x =
                    RandomNumberGenerator
                        .GetInt32(
                            0,
                            Width
                        );

                var y =
                    RandomNumberGenerator
                        .GetInt32(
                            0,
                            Height
                        );

                var shade =
                    (byte)
                    RandomNumberGenerator
                        .GetInt32(
                            120,
                            215
                        );

                SetPixel(
                    pixels,
                    x,
                    y,
                    shade,
                    shade,
                    shade
                );
            }

            // چند خط مزاحم
            for (
                var line = 0;
                line < 5;
                line++
            )
            {
                var y =
                    RandomNumberGenerator
                        .GetInt32(
                            5,
                            Height - 5
                        );

                var shade =
                    (byte)
                    RandomNumberGenerator
                        .GetInt32(
                            120,
                            190
                        );

                for (
                    var x = 0;
                    x < Width;
                    x++
                )
                {
                    var waveY =
                        y
                        + (
                            x % 17 == 0
                                ? 1
                                : 0
                        );

                    SetPixel(
                        pixels,
                        x,
                        waveY,
                        shade,
                        shade,
                        shade
                    );
                }
            }
        }

        private static void SetPixel(
            byte[] pixels,
            int x,
            int y,
            byte r,
            byte g,
            byte b
        )
        {
            if (
                x < 0
                || x >= Width
                || y < 0
                || y >= Height
            )
            {
                return;
            }

            var index =
                (
                    y * Width
                    + x
                )
                * 3;

            pixels[index] = r;
            pixels[index + 1] = g;
            pixels[index + 2] = b;
        }

        private static byte[] Encode24BitBmp(
            byte[] pixels
        )
        {
            var rowStride =
                (
                    Width * 3
                    + 3
                )
                & ~3;

            var imageSize =
                rowStride * Height;

            var fileSize =
                54 + imageSize;

            using var stream =
                new MemoryStream(
                    fileSize
                );

            using var writer =
                new BinaryWriter(
                    stream
                );

            // BITMAPFILEHEADER
            writer.Write(
                (byte)'B'
            );

            writer.Write(
                (byte)'M'
            );

            writer.Write(fileSize);
            writer.Write(0);
            writer.Write(54);

            // BITMAPINFOHEADER
            writer.Write(40);
            writer.Write(Width);
            writer.Write(Height);
            writer.Write((short)1);
            writer.Write((short)24);
            writer.Write(0);
            writer.Write(imageSize);
            writer.Write(2835);
            writer.Write(2835);
            writer.Write(0);
            writer.Write(0);

            var padding =
                rowStride
                - Width * 3;

            // BMP از پایین به بالا نوشته می‌شود
            for (
                var y = Height - 1;
                y >= 0;
                y--
            )
            {
                for (
                    var x = 0;
                    x < Width;
                    x++
                )
                {
                    var index =
                        (
                            y * Width
                            + x
                        )
                        * 3;

                    var r =
                        pixels[index];

                    var g =
                        pixels[index + 1];

                    var b =
                        pixels[index + 2];

                    writer.Write(b);
                    writer.Write(g);
                    writer.Write(r);
                }

                for (
                    var p = 0;
                    p < padding;
                    p++
                )
                {
                    writer.Write(
                        (byte)0
                    );
                }
            }

            writer.Flush();

            return stream.ToArray();
        }
    }
}
