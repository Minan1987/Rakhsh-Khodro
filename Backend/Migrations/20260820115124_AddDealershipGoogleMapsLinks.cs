using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace RakhshKhodroAPI.Migrations
{
    /// <inheritdoc />
    public partial class AddDealershipGoogleMapsLinks : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "SalesMapUrl",
                table: "Dealerships",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ServiceMapUrl",
                table: "Dealerships",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "SalesMapUrl",
                table: "Dealerships");

            migrationBuilder.DropColumn(
                name: "ServiceMapUrl",
                table: "Dealerships");
        }
    }
}
