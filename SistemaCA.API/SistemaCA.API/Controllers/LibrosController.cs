
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaCA.API.Data;
using SistemaCA.API.Models;

namespace SistemaCA.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class LibrosController(BibliotecaContext context) : ControllerBase
{
    [HttpGet]
    public async Task<List<Libro>> ObtenerLibros()
        => await context.Libros.ToListAsync();

    [HttpGet("{id}")]
    public async Task<ActionResult<Libro>> ObtenerLibro(int id)
        => await context.Libros.FindAsync(id) is Libro libro
            ? libro : NotFound();

    [HttpPost]
    public async Task<ActionResult<Libro>> RegistrarLibro(Libro libro)
    {
        context.Libros.Add(libro);
        await context.SaveChangesAsync();

        return CreatedAtAction(nameof(ObtenerLibro),
            new { id = libro.Id }, libro);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> ActualizarLibro(int id, Libro datos)
    {
        var libro = await context.Libros.FindAsync(id);

        if (libro == null) return NotFound();

        libro.Titulo = datos.Titulo;
        libro.Autor = datos.Autor;
        libro.Categoria = datos.Categoria;

        await context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> EliminarLibro(int id)
    {
        var libro = await context.Libros.FindAsync(id);

        if (libro == null) return NotFound();

        context.Libros.Remove(libro);
        await context.SaveChangesAsync();

        return NoContent();
    }
}
