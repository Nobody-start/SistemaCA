using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SistemaCA.API.Migrations
{
    public partial class AgregarFechaDevolucionReal : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "FechaDevuelto",
                table: "Prestamos",
                type: "datetime2",
                nullable: true);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "FechaDevuelto",
                table: "Prestamos");
        }
    }
}