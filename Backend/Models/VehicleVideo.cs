namespace RakhshKhodroAPI.Models;

public class VehicleVideo
{
    public int Id { get; set; }

    public string VideoId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Thumbnail { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;

    public int VehicleId { get; set; }

    public Vehicle? Vehicle { get; set; }
}