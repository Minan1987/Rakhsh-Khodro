namespace RakhshKhodroAPI.Models;

public class VehicleFeature
{
    public int Id { get; set; }

    public string Icon { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Desc { get; set; } = string.Empty;

    public int VehicleId { get; set; }

    public Vehicle? Vehicle { get; set; }
}