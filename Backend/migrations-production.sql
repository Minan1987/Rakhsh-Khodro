IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260730084024_InitialCreate'
)
BEGIN
    CREATE TABLE [Vehicles] (
        [Id] int NOT NULL IDENTITY,
        [Name] nvarchar(max) NOT NULL,
        [Brand] nvarchar(max) NOT NULL,
        [Image] nvarchar(max) NOT NULL,
        [CatalogUrl] nvarchar(max) NOT NULL,
        [Price] nvarchar(max) NOT NULL,
        [Engine] nvarchar(max) NOT NULL,
        [Transmission] nvarchar(max) NOT NULL,
        [FuelConsumption] nvarchar(max) NOT NULL,
        [Acceleration] nvarchar(max) NOT NULL,
        [Seats] nvarchar(max) NOT NULL,
        [Warranty] nvarchar(max) NOT NULL,
        CONSTRAINT [PK_Vehicles] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260730084024_InitialCreate'
)
BEGIN
    CREATE TABLE [VehicleFeatures] (
        [Id] int NOT NULL IDENTITY,
        [Icon] nvarchar(max) NOT NULL,
        [Title] nvarchar(max) NOT NULL,
        [Desc] nvarchar(max) NOT NULL,
        [VehicleId] int NOT NULL,
        CONSTRAINT [PK_VehicleFeatures] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_VehicleFeatures_Vehicles_VehicleId] FOREIGN KEY ([VehicleId]) REFERENCES [Vehicles] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260730084024_InitialCreate'
)
BEGIN
    CREATE TABLE [VehicleGalleryImages] (
        [Id] int NOT NULL IDENTITY,
        [ImageUrl] nvarchar(max) NOT NULL,
        [VehicleId] int NOT NULL,
        CONSTRAINT [PK_VehicleGalleryImages] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_VehicleGalleryImages_Vehicles_VehicleId] FOREIGN KEY ([VehicleId]) REFERENCES [Vehicles] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260730084024_InitialCreate'
)
BEGIN
    CREATE TABLE [VehicleVideos] (
        [Id] int NOT NULL IDENTITY,
        [VideoId] nvarchar(max) NOT NULL,
        [Title] nvarchar(max) NOT NULL,
        [Thumbnail] nvarchar(max) NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [VehicleId] int NOT NULL,
        CONSTRAINT [PK_VehicleVideos] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_VehicleVideos_Vehicles_VehicleId] FOREIGN KEY ([VehicleId]) REFERENCES [Vehicles] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260730084024_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_VehicleFeatures_VehicleId] ON [VehicleFeatures] ([VehicleId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260730084024_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_VehicleGalleryImages_VehicleId] ON [VehicleGalleryImages] ([VehicleId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260730084024_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_VehicleVideos_VehicleId] ON [VehicleVideos] ([VehicleId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260730084024_InitialCreate'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20260730084024_InitialCreate', N'8.0.20');
END;
GO

COMMIT;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260731094836_AddUsers'
)
BEGIN
    CREATE TABLE [Users] (
        [Id] int NOT NULL IDENTITY,
        [Username] nvarchar(max) NOT NULL,
        [PasswordHash] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_Users] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260731094836_AddUsers'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20260731094836_AddUsers', N'8.0.20');
END;
GO

COMMIT;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260731133231_AddVehicleVideoAndFeatures'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20260731133231_AddVehicleVideoAndFeatures', N'8.0.20');
END;
GO

COMMIT;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260813163008_AddMessagingSystem'
)
BEGIN
    CREATE TABLE [Messages] (
        [Id] int NOT NULL IDENTITY,
        [Title] nvarchar(max) NOT NULL,
        [Body] nvarchar(max) NOT NULL,
        [IsBroadcast] bit NOT NULL,
        [CreatedByUserId] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_Messages] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Messages_Users_CreatedByUserId] FOREIGN KEY ([CreatedByUserId]) REFERENCES [Users] ([Id]) ON DELETE NO ACTION
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260813163008_AddMessagingSystem'
)
BEGIN
    CREATE TABLE [MessageRecipients] (
        [Id] int NOT NULL IDENTITY,
        [MessageId] int NOT NULL,
        [UserId] int NOT NULL,
        [IsRead] bit NOT NULL,
        [ReadAt] datetime2 NULL,
        CONSTRAINT [PK_MessageRecipients] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_MessageRecipients_Messages_MessageId] FOREIGN KEY ([MessageId]) REFERENCES [Messages] ([Id]) ON DELETE CASCADE,
        CONSTRAINT [FK_MessageRecipients_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260813163008_AddMessagingSystem'
)
BEGIN
    CREATE UNIQUE INDEX [IX_MessageRecipients_MessageId_UserId] ON [MessageRecipients] ([MessageId], [UserId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260813163008_AddMessagingSystem'
)
BEGIN
    CREATE INDEX [IX_MessageRecipients_UserId] ON [MessageRecipients] ([UserId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260813163008_AddMessagingSystem'
)
BEGIN
    CREATE INDEX [IX_Messages_CreatedByUserId] ON [Messages] ([CreatedByUserId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260813163008_AddMessagingSystem'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20260813163008_AddMessagingSystem', N'8.0.20');
END;
GO

COMMIT;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260813194643_AddCustomerProfile'
)
BEGIN
    CREATE TABLE [CustomerProfiles] (
        [Id] int NOT NULL IDENTITY,
        [UserId] int NOT NULL,
        [FirstName] nvarchar(100) NOT NULL,
        [LastName] nvarchar(100) NOT NULL,
        [NationalCode] nvarchar(10) NOT NULL,
        [Mobile] nvarchar(20) NOT NULL,
        [Phone] nvarchar(20) NOT NULL,
        [Province] nvarchar(100) NOT NULL,
        [City] nvarchar(100) NOT NULL,
        [Address] nvarchar(1000) NOT NULL,
        [PostalCode] nvarchar(20) NOT NULL,
        [BirthDate] datetime2 NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_CustomerProfiles] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_CustomerProfiles_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260813194643_AddCustomerProfile'
)
BEGIN
    CREATE INDEX [IX_CustomerProfiles_NationalCode] ON [CustomerProfiles] ([NationalCode]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260813194643_AddCustomerProfile'
)
BEGIN
    CREATE UNIQUE INDEX [IX_CustomerProfiles_UserId] ON [CustomerProfiles] ([UserId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260813194643_AddCustomerProfile'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20260813194643_AddCustomerProfile', N'8.0.20');
END;
GO

COMMIT;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260813230228_MakeCustomerNationalCodeUnique'
)
BEGIN
    DROP INDEX [IX_CustomerProfiles_NationalCode] ON [CustomerProfiles];
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260813230228_MakeCustomerNationalCodeUnique'
)
BEGIN
    CREATE UNIQUE INDEX [IX_CustomerProfiles_NationalCode] ON [CustomerProfiles] ([NationalCode]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260813230228_MakeCustomerNationalCodeUnique'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20260813230228_MakeCustomerNationalCodeUnique', N'8.0.20');
END;
GO

COMMIT;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260813232923_AddSalesCirculars'
)
BEGIN
    CREATE TABLE [SalesCirculars] (
        [Id] int NOT NULL IDENTITY,
        [Title] nvarchar(250) NOT NULL,
        [SaleType] nvarchar(100) NOT NULL,
        [Description] nvarchar(1000) NOT NULL,
        [PdfUrl] nvarchar(500) NOT NULL,
        [PublishDate] datetime2 NOT NULL,
        [SaleStartDate] datetime2 NULL,
        [SaleEndDate] datetime2 NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_SalesCirculars] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260813232923_AddSalesCirculars'
)
BEGIN
    CREATE INDEX [IX_SalesCirculars_IsActive] ON [SalesCirculars] ([IsActive]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260813232923_AddSalesCirculars'
)
BEGIN
    CREATE INDEX [IX_SalesCirculars_PublishDate] ON [SalesCirculars] ([PublishDate]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20260813232923_AddSalesCirculars'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20260813232923_AddSalesCirculars', N'8.0.20');
END;
GO

COMMIT;
GO

