namespace RakhshKhodroAPI.Models;

public class Vehicle
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public string Image { get; set; } = string.Empty;
    public string CatalogUrl { get; set; } = string.Empty;
    public string Price { get; set; } = string.Empty;
    public string Engine { get; set; } = string.Empty;
    public string Transmission { get; set; } = string.Empty;
    public string FuelConsumption { get; set; } = string.Empty;
    public string Acceleration { get; set; } = string.Empty;
    public string Seats { get; set; } = string.Empty;
    public string Warranty { get; set; } = string.Empty;

    public List<VehicleGalleryImage> GalleryImages { get; set; } = new();
    public List<VehicleVideo> Videos { get; set; } = new();
    public List<VehicleFeature> Features { get; set; } = new();
}

public class VehicleGalleryImage
{
    public int Id { get; set; }

    public string ImageUrl { get; set; } = string.Empty;

    public int VehicleId { get; set; }

    // مهم: ? اضافه شد
    public Vehicle? Vehicle { get; set; }
}