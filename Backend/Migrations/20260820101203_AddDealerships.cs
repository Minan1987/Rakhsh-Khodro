using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace RakhshKhodroAPI.Migrations
{
    /// <inheritdoc />
    public partial class AddDealerships : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Dealerships",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    SortOrder = table.Column<int>(type: "int", nullable: false, defaultValue: 0),
                    ContactName = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    City = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    SalesPhone = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ServicePhone = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Mobile = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ServiceAddress = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    SalesAddress = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    SalesLatitude = table.Column<double>(type: "float", nullable: true),
                    SalesLongitude = table.Column<double>(type: "float", nullable: true),
                    ServiceLatitude = table.Column<double>(type: "float", nullable: true),
                    ServiceLongitude = table.Column<double>(type: "float", nullable: true),
                    IsActive = table.Column<bool>(type: "bit", nullable: false, defaultValue: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Dealerships", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Dealerships_City",
                table: "Dealerships",
                column: "City");

            migrationBuilder.CreateIndex(
                name: "IX_Dealerships_IsActive",
                table: "Dealerships",
                column: "IsActive");

            migrationBuilder.CreateIndex(
                name: "IX_Dealerships_SortOrder",
                table: "Dealerships",
                column: "SortOrder");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Dealerships");
        }
    }
}
