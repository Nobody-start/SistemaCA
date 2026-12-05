using Microsoft.EntityFrameworkCore;
using SistemaCA.API.Models;

namespace SistemaCA.API.Data;

public class BibliotecaContext(DbContextOptions<BibliotecaContext> options)
    : DbContext(options)
{
    public DbSet<Libro> Libros { get; set; }
    public DbSet<Usuario> Usuarios { get; set; }
    public DbSet<Prestamo> Prestamos { get; set; }
    public DbSet<Administrador> Administradores { get; set; }
}