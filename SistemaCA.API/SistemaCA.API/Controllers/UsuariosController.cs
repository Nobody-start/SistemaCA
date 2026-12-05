
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaCA.API.Data;
using SistemaCA.API.Models;
using Microsoft.AspNetCore.Authorization;

namespace SistemaCA.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class UsuariosController(BibliotecaContext context) : ControllerBase
{
    [HttpGet]
    public async Task<List<Usuario>> ObtenerUsuarios()
        => await context.Usuarios.ToListAsync();

    [HttpGet("{id}")]
    public async Task<ActionResult<Usuario>> ObtenerUsuario(int id)
        => await context.Usuarios.FindAsync(id) is Usuario usuario
            ? usuario : NotFound();

    [HttpPost]
    public async Task<ActionResult<Usuario>> RegistrarUsuario(Usuario usuario)
    {
        context.Usuarios.Add(usuario);
        await context.SaveChangesAsync();

        return CreatedAtAction(nameof(ObtenerUsuario),
            new { id = usuario.Id }, usuario);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> ActualizarUsuario(int id, Usuario datos)
    {
        var usuario = await context.Usuarios.FindAsync(id);

        if (usuario == null) return NotFound();

        usuario.Nombre = datos.Nombre;
        usuario.Correo = datos.Correo;
        usuario.Telefono = datos.Telefono;
        usuario.Direccion = datos.Direccion;

        await context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> EliminarUsuario(int id)
    {
        var usuario = await context.Usuarios.FindAsync(id);

        if (usuario == null) return NotFound();

        context.Usuarios.Remove(usuario);
        await context.SaveChangesAsync();

        return NoContent();
    }
}
