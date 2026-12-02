using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace RakhshKhodroAPI.Migrations
{
    /// <inheritdoc />
    public partial class MakeCustomerNationalCodeUnique : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_CustomerProfiles_NationalCode",
                table: "CustomerProfiles");

            migrationBuilder.CreateIndex(
                name: "IX_CustomerProfiles_NationalCode",
                table: "CustomerProfiles",
                column: "NationalCode",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_CustomerProfiles_NationalCode",
                table: "CustomerProfiles");

            migrationBuilder.CreateIndex(
                name: "IX_CustomerProfiles_NationalCode",
                table: "CustomerProfiles",
                column: "NationalCode");
        }
    }
}
