
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaCA.API.Data;
using Microsoft.AspNetCore.Authorization;

namespace SistemaCA.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ReportesController(BibliotecaContext context) : ControllerBase
{
    [HttpGet("LibrosMasPrestados")]
    public async Task<IActionResult> ObtenerLibrosMasPrestados()
    {
        var resultado = await (
            from p in context.Prestamos
            join l in context.Libros on p.LibroId equals l.Id
            group p by new { l.Id, l.Titulo } into grupo
            orderby grupo.Count() descending
            select new
            {
                libroId = grupo.Key.Id,
                titulo = grupo.Key.Titulo,
                totalPrestamos = grupo.Count()
            }
        ).Take(5).ToListAsync();

        return Ok(resultado);
    }

    [HttpGet("UsuariosMasPrestamos")]
    public async Task<IActionResult> ObtenerUsuariosMasPrestamos()
    {
        var resultado = await (
            from p in context.Prestamos
            join u in context.Usuarios on p.UsuarioId equals u.Id
            group p by new { u.Id, u.Nombre } into grupo
            orderby grupo.Count() descending
            select new
            {
                usuarioId = grupo.Key.Id,
                nombre = grupo.Key.Nombre,
                totalPrestamos = grupo.Count()
            }
        ).Take(5).ToListAsync();

        return Ok(resultado);
    }
}
