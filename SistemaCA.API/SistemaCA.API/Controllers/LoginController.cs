
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using SistemaCA.API.Data;
using SistemaCA.API.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace SistemaCA.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LoginController(
    BibliotecaContext context,
    IConfiguration configuration) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> IniciarSesion(LoginRequest datos)
    {
        var administrador = await context.Administradores
            .FirstOrDefaultAsync(a => a.Correo == datos.Correo);

        if (administrador == null)
            return Unauthorized("Correo o contraseña incorrectos.");

        var hasher = new PasswordHasher<Administrador>();

        var resultado = hasher.VerifyHashedPassword(
            administrador,
            administrador.Contrasena,
            datos.Contrasena
        );

        if (resultado == PasswordVerificationResult.Failed)
            return Unauthorized("Correo o contraseña incorrectos.");

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, administrador.Id.ToString()),
            new Claim(ClaimTypes.Name, administrador.Nombre),
            new Claim(ClaimTypes.Email, administrador.Correo),
            new Claim(ClaimTypes.Role, "Administrador")
        };

        var clave = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(configuration["Jwt:Clave"]!)
        );

        var credenciales = new SigningCredentials(
            clave,
            SecurityAlgorithms.HmacSha256
        );

        var token = new JwtSecurityToken(
            issuer: configuration["Jwt:Emisor"],
            audience: configuration["Jwt:Audiencia"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(2),
            signingCredentials: credenciales
        );

        return Ok(new
        {
            Token = new JwtSecurityTokenHandler().WriteToken(token),
            administrador.Id,
            administrador.Nombre,
            administrador.Correo
        });
    }
}
