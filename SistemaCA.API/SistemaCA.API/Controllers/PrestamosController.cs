
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaCA.API.Data;
using SistemaCA.API.Models;
using Microsoft.AspNetCore.Authorization;

namespace SistemaCA.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class PrestamosController(BibliotecaContext context) : ControllerBase
{
    [HttpGet]
    public async Task<List<Prestamo>> ObtenerPrestamos()
        => await context.Prestamos
            .Include(p => p.Libro)
            .Include(p => p.Usuario)
            .ToListAsync();

    [HttpPost]
    public async Task<IActionResult> RegistrarPrestamo(Prestamo prestamo)
    {
        var libro = await context.Libros.FindAsync(prestamo.LibroId);
        var usuario = await context.Usuarios.FindAsync(prestamo.UsuarioId);

        if (libro == null || usuario == null)
            return BadRequest("El libro o el usuario no existen.");

        prestamo.FechaPrestamo = DateTime.Today;
        prestamo.FechaDevuelto = null;
        prestamo.Estado = "Activo";

        context.Prestamos.Add(prestamo);
        await context.SaveChangesAsync();

        return Ok(prestamo);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> DevolverLibro(int id)
    {
        var prestamo = await context.Prestamos.FindAsync(id);

        if (prestamo == null) return NotFound();
        if (prestamo.Estado == "Devuelto") return BadRequest("Este libro ya fue devuelto.");

        prestamo.Estado = "Devuelto";
        prestamo.FechaDevuelto = DateTime.Today;

        await context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> EliminarPrestamo(int id)
    {
        var prestamo = await context.Prestamos.FindAsync(id);

        if (prestamo == null) return NotFound();

        context.Prestamos.Remove(prestamo);
        await context.SaveChangesAsync();

        return NoContent();
    }
}
