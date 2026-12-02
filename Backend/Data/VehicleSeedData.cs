using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Models;

namespace RakhshKhodroAPI.Data;

public static class VehicleSeedData
{
    public static async Task SeedAsync(AppDbContext context)
    {
        // اگر خودرو وجود دارد، دوباره Seed نکن
        if (await context.Vehicles.AnyAsync())
            return;

        var vehicles = new List<Vehicle>
        {
            new Vehicle
            {
                Name = "BYD SEALION 6",
                Brand = "BYD",
                Image = "/images/sealion6/sealion6-pc-1.webp",
                CatalogUrl = "/catalogs/BYDSeaLion06.pdf",
                Price = "---",
                Engine = "پلاگین هیبرید",
                Transmission = "E-CVT",
                FuelConsumption = "۶.۵ لیتر",
                Acceleration = "۸.۵ ثانیه",
                Seats = "۵ نفر",
                Warranty = "--",

                GalleryImages = new List<VehicleGalleryImage>
                {
                    new() { ImageUrl = "/images/sealion6/sealion6-back-seats.webp" },
                    new() { ImageUrl = "/images/sealion6/sealion6-black.webp" },
                    new() { ImageUrl = "/images/sealion6/sealion6-interior.webp" },
                    new() { ImageUrl = "/images/sealion6/sealion6-interior-1.webp" },
                    new() { ImageUrl = "/images/sealion6/sealion6-interior-screen.webp" },
                    new() { ImageUrl = "/images/sealion6/sealion6-nfc.webp" },
                    new() { ImageUrl = "/images/sealion6/sealion-back.webp" },
                    new() { ImageUrl = "/images/sealion6/sealion-top.webp" }
                },

                Videos = new List<VehicleVideo>
                {
                    new()
                    {
                        VideoId = "1",
                        Title = "ویدیوی معرفی BYD SEALION 6",
                        Thumbnail = "/images/sealion6/sealion6-pc-1.webp",
                        Url = "/images/sealion6/sealion-6-promo.mp4"
                    }
                },

                Features = new List<VehicleFeature>
                {
                    new() { Icon = "🎵", Title = "سیستم کنترل صوتی", Desc = "با ۱۲ بلندگو" },
                    new() { Icon = "🔋", Title = "باتری لیتیوم فسفات", Desc = "عمر طولانی" },
                    new() { Icon = "📱", Title = "صفحه نمایش لمسی", Desc = "15,6 اینچ" },
                    new() { Icon = "🔑", Title = "ورود بدون کلید", Desc = "ورود و استارت بدون کلید/تشخیص چهره" },
                    new() { Icon = "❄️", Title = "تهویه", Desc = "سیستم تهویه/دریچه تهویه عقب" },
                    new() { Icon = "🚗", Title = "کنترل هوشمند", Desc = "استارت کنترل از راه دور با موبایل" }
                }
            },

            new Vehicle
            {
                Name = "BYD SEAL 5",
                Brand = "BYD",
                Image = "/images/seal5/seal5-pc.webp",
                CatalogUrl = "/catalogs/BYDSeal05.pdf",
                Price = "---",
                Engine = "پلاگین هیبرید",
                Transmission = "E-CVT",
                FuelConsumption = "6,5 لیتر",
                Acceleration = "7,6 ثانیه",
                Seats = "۵ نفر",
                Warranty = "--",

                GalleryImages = new List<VehicleGalleryImage>
                {
                    new() { ImageUrl = "/images/seal5/seal5-pc.webp" },
                    new() { ImageUrl = "/images/seal5/seal5-back.webp" },
                    new() { ImageUrl = "/images/seal5/seal5-back2.webp" },
                    new() { ImageUrl = "/images/seal5/seal5-battry.webp" },
                    new() { ImageUrl = "/images/seal5/seal5-front.webp" },
                    new() { ImageUrl = "/images/seal5/seal5-interior.webp" },
                    new() { ImageUrl = "/images/seal5/seal5-screen.webp" },
                    new() { ImageUrl = "/images/seal5/seal5-seet.webp" },
                    new() { ImageUrl = "/images/seal5/seal5-top.webp" }
                },

                Videos = new List<VehicleVideo>
                {
                    new()
                    {
                        VideoId = "1",
                        Title = "ویدیوی معرفی BYD SEAL 5",
                        Thumbnail = "/images/sealion6/sealion6-pc-1.webp",
                        Url = "/images/sealion6/sealion-6-promo.mp4"
                    }
                },

                Features = new List<VehicleFeature>
                {
                    new() { Icon = "🎵", Title = "سیستم صوتی حرفه‌ای", Desc = "با 6 بلندگو" },
                    new() { Icon = "🔋", Title = "باتری لیتیوم فسفات", Desc = "عمر طولانی" },
                    new() { Icon = "📱", Title = "صفحه نمایش لمسی", Desc = "10,1 اینچ" },
                    new() { Icon = "🔑", Title = "ورود بدون کلید", Desc = "سیستم Keyless" },
                    new() { Icon = "❄️", Title = "تهویه", Desc = "تهویه هوا اتوماتیک" },
                    new() { Icon = "🚗", Title = "کنترل هوشمند", Desc = "هات اسپات داخلی/کنترل هوشمند موبایل بر روی در ها" }
                }
            },

            new Vehicle
            {
                Name = "BYD QIN Plus",
                Brand = "BYD",
                Image = "/images/qinplus/qinplus-pc.webp",
                CatalogUrl = "/catalogs/BYDQinPlus.pdf",
                Price = "---",
                Engine = "پلاگین هیبرید",
                Transmission = "E-CVT",
                FuelConsumption = "۶.۵ لیتر",
                Acceleration = "۸.۵ ثانیه",
                Seats = "۵ نفر",
                Warranty = "--",

                GalleryImages = new List<VehicleGalleryImage>
                {
                    new() { ImageUrl = "/images/qinplus/qinplus-pc.webp" },
                    new() { ImageUrl = "/images/qinplus/qinplus-2.jpg" },
                    new() { ImageUrl = "/images/qinplus/qinplus-4.webp" },
                    new() { ImageUrl = "/images/qinplus/quinplus-interior.webp" }
                },

                Videos = new List<VehicleVideo>
                {
                    new()
                    {
                        VideoId = "1",
                        Title = "ویدیوی معرفی BYD QIN Plus",
                        Thumbnail = "/images/sealion6/sealion6-pc-1.webp",
                        Url = "/images/sealion6/sealion-6-promo.mp4"
                    }
                },

                Features = new List<VehicleFeature>
                {
                    new() { Icon = "🎵", Title = "سیستم صوتی حرفه‌ای", Desc = "با 6 بلندگو" },
                    new() { Icon = "🔋", Title = "باتری لیتیوم فسفات", Desc = "عمر طولانی" },
                    new() { Icon = "📱", Title = "صفحه نمایش لمسی", Desc = "10,1 اینچ چرخان" },
                    new() { Icon = "🔑", Title = "ورود بدون کلید", Desc = "کلید هوشمند/NFC/گوشی موبایل" },
                    new() { Icon = "❄️", Title = "تهویه", Desc = "تهویه هوا اتوماتیک" },
                    new() { Icon = "🚗", Title = "کنترل هوشمند", Desc = "کنترل صوتی/کنترل از راه دور با اپلیکیشن" }
                }
            },

            new Vehicle
            {
                Name = "Toyota Corolla Cross",
                Brand = "Toyota",
                Image = "/images/toyotacrollacross/toyotacrollacross-pc.webp",
                CatalogUrl = "/catalogs/catalog-1.pdf",
                Price = "---",
                Engine = "هیبریدی",
                Transmission = "E-CVT",
                FuelConsumption = "ترکیبی 4.6",
                Acceleration = "7.4 ثانیه",
                Seats = "۵ نفر",
                Warranty = "--",

                GalleryImages = new List<VehicleGalleryImage>
                {
                    new() { ImageUrl = "/images/toyotacrollacross/toyotacrollacross1.webp" },
                    new() { ImageUrl = "/images/toyotacrollacross/toyotacrollacross-inter.webp" },
                    new() { ImageUrl = "/images/toyotacrollacross/toyotacrollacross-inter2.webp" },
                    new() { ImageUrl = "/images/toyotacrollacross/toyotacrollacross-road.webp" },
                    new() { ImageUrl = "/images/toyotacrollacross/toyotacrollacross-screen.webp" }
                },

                Videos = new List<VehicleVideo>
                {
                    new()
                    {
                        VideoId = "1",
                        Title = "ویدیوی معرفی Toyota Corolla Cross",
                        Thumbnail = "/images/toyotacrollacross/toyotacrollacross-pc.webp",
                        Url = "/images/sealion6/sealion-6-promo.mp4"
                    }
                },

                Features = new List<VehicleFeature>
                {
                    new() { Icon = "🎵", Title = "سیستم صوتی حرفه‌ای", Desc = "با 4 بلندگو" },
                    new() { Icon = "🔋", Title = "باتری لیتیوم فسفات", Desc = "عمر طولانی" },
                    new() { Icon = "📱", Title = "صفحه نمایش لمسی", Desc = "10.25 اینچ" },
                    new() { Icon = "🔑", Title = "ورود بدون کلید", Desc = "سیستم Keyless" },
                    new() { Icon = "❄️", Title = "تهویه", Desc = "تهویه هوا اتوماتیک" },
                    new() { Icon = "🚗", Title = "کنترل هوشمند", Desc = "سیستم خودران Toyota Pilot سطح 2" }
                }
            },

            new Vehicle
            {
                Name = "BYD Song Plus",
                Brand = "BYD",
                Image = "/images/songplus/BYD-song-plus-2.webp",
                CatalogUrl = "/catalogs/BYDSongPlus.pdf",
                Price = "---",
                Engine = "پلاگین هیبرید توربو",
                Transmission = "اتوماتیک",
                FuelConsumption = "۶.۵ لیتر",
                Acceleration = "۸.۵ ثانیه",
                Seats = "۵ نفر",
                Warranty = "--",

                GalleryImages = new List<VehicleGalleryImage>
                {
                    new() { ImageUrl = "/images/songplus/BYD-song-plus-1.webp" },
                    new() { ImageUrl = "/images/songplus/BYD-song-plus-2.webp" },
                    new() { ImageUrl = "/images/songplus/BYD-song-plus-3.webp" },
                    new() { ImageUrl = "/images/songplus/BYD-song-plus-4.webp" }
                },

                Videos = new List<VehicleVideo>
                {
                    new()
                    {
                        VideoId = "1",
                        Title = "ویدیوی معرفی BYD Song Plus",
                        Thumbnail = "/images/songplus/songplus-pc.webp",
                        Url = "/images/sealion6/sealion-6-promo.mp4"
                    }
                },

                Features = new List<VehicleFeature>
                {
                    new() { Icon = "🎵", Title = "سیستم صوتی حرفه‌ای", Desc = "با 10 بلندگو" },
                    new() { Icon = "🔋", Title = "باتری لیتیوم فسفات", Desc = "عمر طولانی" },
                    new() { Icon = "📱", Title = "صفحه نمایش لمسی", Desc = "15,6 اینچ چرخان" },
                    new() { Icon = "🔑", Title = "ورود بدون کلید", Desc = "کارت کلید NFC" },
                    new() { Icon = "❄️", Title = "تهویه", Desc = "تهویه هوا اتوماتیک" },
                    new() { Icon = "🚗", Title = "کنترل هوشمند", Desc = "کنترل صوتی" }
                }
            }
        };

        await context.Vehicles.AddRangeAsync(vehicles);
        await context.SaveChangesAsync();
    }
}