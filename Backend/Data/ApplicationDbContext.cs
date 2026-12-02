using Microsoft.EntityFrameworkCore;
using RakhshKhodroAPI.Models;

namespace RakhshKhodroAPI.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(
            DbContextOptions<AppDbContext> options
        ) : base(options)
        {
        }

        // =====================================================
        // Vehicles
        // =====================================================

        public DbSet<Vehicle> Vehicles =>
            Set<Vehicle>();

        public DbSet<VehicleGalleryImage> VehicleGalleryImages =>
            Set<VehicleGalleryImage>();

        public DbSet<VehicleVideo> VehicleVideos =>
            Set<VehicleVideo>();

        public DbSet<VehicleFeature> VehicleFeatures =>
            Set<VehicleFeature>();

        // =====================================================
        // Users
        // =====================================================

        public DbSet<User> Users =>
            Set<User>();

        // =====================================================
        // Messages
        // =====================================================

        public DbSet<Message> Messages =>
            Set<Message>();

        public DbSet<MessageRecipient> MessageRecipients =>
            Set<MessageRecipient>();

        // =====================================================
        // Customer Profiles
        // =====================================================

        public DbSet<CustomerProfile> CustomerProfiles =>
            Set<CustomerProfile>();

        // =====================================================
        // Sales Circulars
        // =====================================================

        public DbSet<SalesCircular> SalesCirculars =>
            Set<SalesCircular>();

        // =====================================================
        // Dealerships
        // =====================================================

        public DbSet<Dealership> Dealerships =>
            Set<Dealership>();

        // =====================================================
        // Blog
        // =====================================================

        public DbSet<BlogPost> BlogPosts =>
            Set<BlogPost>();

        public DbSet<BlogCategory> BlogCategories =>
            Set<BlogCategory>();

        public DbSet<BlogTag> BlogTags =>
            Set<BlogTag>();

        public DbSet<BlogPostTag> BlogPostTags =>
            Set<BlogPostTag>();

        // =====================================================
        // OnModelCreating
        // =====================================================

        protected override void OnModelCreating(
            ModelBuilder modelBuilder
        )
        {
            base.OnModelCreating(modelBuilder);

            // =================================================
            // VEHICLE NAVIGATIONS
            // =================================================

            modelBuilder
                .Entity<Vehicle>()
                .Navigation(v => v.GalleryImages)
                .AutoInclude(false);

            modelBuilder
                .Entity<Vehicle>()
                .Navigation(v => v.Videos)
                .AutoInclude(false);

            modelBuilder
                .Entity<Vehicle>()
                .Navigation(v => v.Features)
                .AutoInclude(false);

            // =================================================
            // VEHICLE -> GALLERY
            // =================================================

            modelBuilder
                .Entity<Vehicle>()
                .HasMany(v => v.GalleryImages)
                .WithOne(i => i.Vehicle)
                .HasForeignKey(i => i.VehicleId)
                .OnDelete(DeleteBehavior.Cascade);

            // =================================================
            // VEHICLE -> VIDEOS
            // =================================================

            modelBuilder
                .Entity<Vehicle>()
                .HasMany(v => v.Videos)
                .WithOne(v => v.Vehicle)
                .HasForeignKey(v => v.VehicleId)
                .OnDelete(DeleteBehavior.Cascade);

            // =================================================
            // VEHICLE -> FEATURES
            // =================================================

            modelBuilder
                .Entity<Vehicle>()
                .HasMany(v => v.Features)
                .WithOne(f => f.Vehicle)
                .HasForeignKey(f => f.VehicleId)
                .OnDelete(DeleteBehavior.Cascade);

            // =================================================
            // MESSAGE -> CREATED BY USER
            // =================================================

            modelBuilder
                .Entity<Message>()
                .HasOne(m => m.CreatedByUser)
                .WithMany()
                .HasForeignKey(m => m.CreatedByUserId)
                .OnDelete(DeleteBehavior.Restrict);

            // =================================================
            // MESSAGE -> RECIPIENTS
            // =================================================

            modelBuilder
                .Entity<Message>()
                .HasMany(m => m.Recipients)
                .WithOne(r => r.Message)
                .HasForeignKey(r => r.MessageId)
                .OnDelete(DeleteBehavior.Cascade);

            // =================================================
            // MESSAGE RECIPIENT -> USER
            // =================================================

            modelBuilder
                .Entity<MessageRecipient>()
                .HasOne(r => r.User)
                .WithMany()
                .HasForeignKey(r => r.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // =================================================
            // جلوگیری از Recipient تکراری
            // =================================================

            modelBuilder
                .Entity<MessageRecipient>()
                .HasIndex(r => new
                {
                    r.MessageId,
                    r.UserId
                })
                .IsUnique();

            // =================================================
            // CUSTOMER PROFILE
            // =================================================

            modelBuilder
                .Entity<CustomerProfile>()
                .HasOne(p => p.User)
                .WithOne()
                .HasForeignKey<CustomerProfile>(
                    p => p.UserId
                )
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder
                .Entity<CustomerProfile>()
                .HasIndex(p => p.UserId)
                .IsUnique();

            modelBuilder
                .Entity<CustomerProfile>()
                .HasIndex(p => p.NationalCode)
                .IsUnique();

            // =================================================
            // SALES CIRCULAR
            // =================================================

            modelBuilder
                .Entity<SalesCircular>()
                .HasIndex(x => x.PublishDate);

            modelBuilder
                .Entity<SalesCircular>()
                .HasIndex(x => x.IsActive);

            // =================================================
            // DEALERSHIP
            // =================================================

            modelBuilder
                .Entity<Dealership>()
                .HasIndex(x => x.SortOrder);

            modelBuilder
                .Entity<Dealership>()
                .HasIndex(x => x.City);

            modelBuilder
                .Entity<Dealership>()
                .HasIndex(x => x.IsActive);

            modelBuilder
                .Entity<Dealership>()
                .Property(x => x.SortOrder)
                .HasDefaultValue(0);

            modelBuilder
                .Entity<Dealership>()
                .Property(x => x.IsActive)
                .HasDefaultValue(true);

            // =================================================
            // BLOG CATEGORY
            // =================================================

            modelBuilder
                .Entity<BlogCategory>()
                .HasIndex(x => x.Slug)
                .IsUnique();

            modelBuilder
                .Entity<BlogCategory>()
                .Property(x => x.Name)
                .HasMaxLength(150);

            modelBuilder
                .Entity<BlogCategory>()
                .Property(x => x.Slug)
                .HasMaxLength(180);

            // =================================================
            // BLOG TAG
            // =================================================

            modelBuilder
                .Entity<BlogTag>()
                .HasIndex(x => x.Slug)
                .IsUnique();

            modelBuilder
                .Entity<BlogTag>()
                .Property(x => x.Name)
                .HasMaxLength(100);

            modelBuilder
                .Entity<BlogTag>()
                .Property(x => x.Slug)
                .HasMaxLength(180);

            // =================================================
            // BLOG POST
            // =================================================

            modelBuilder
                .Entity<BlogPost>()
                .HasIndex(x => x.Slug)
                .IsUnique();

            modelBuilder
                .Entity<BlogPost>()
                .HasIndex(x => x.Status);

            modelBuilder
                .Entity<BlogPost>()
                .HasIndex(x => x.PublishedAt);

            modelBuilder
                .Entity<BlogPost>()
                .HasIndex(x => x.CategoryId);

            modelBuilder
                .Entity<BlogPost>()
                .Property(x => x.Title)
                .HasMaxLength(250);

            modelBuilder
                .Entity<BlogPost>()
                .Property(x => x.Slug)
                .HasMaxLength(180);

            modelBuilder
                .Entity<BlogPost>()
                .Property(x => x.SeoTitle)
                .HasMaxLength(250);

            modelBuilder
                .Entity<BlogPost>()
                .Property(x => x.MetaDescription)
                .HasMaxLength(500);

            modelBuilder
                .Entity<BlogPost>()
                .HasOne(x => x.Category)
                .WithMany(x => x.Posts)
                .HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder
                .Entity<BlogPost>()
                .HasOne(x => x.Author)
                .WithMany()
                .HasForeignKey(x => x.AuthorId)
                .OnDelete(DeleteBehavior.Restrict);

            // =================================================
            // BLOG POST <-> TAG
            // =================================================

            modelBuilder
                .Entity<BlogPostTag>()
                .HasKey(x => new
                {
                    x.BlogPostId,
                    x.BlogTagId
                });

            modelBuilder
                .Entity<BlogPostTag>()
                .HasOne(x => x.BlogPost)
                .WithMany(x => x.PostTags)
                .HasForeignKey(x => x.BlogPostId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder
                .Entity<BlogPostTag>()
                .HasOne(x => x.BlogTag)
                .WithMany(x => x.PostTags)
                .HasForeignKey(x => x.BlogTagId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
