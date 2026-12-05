
using System.ComponentModel.DataAnnotations.Schema;

namespace SistemaCA.API.Models;

public class Prestamo
{
    public int Id { get; set; }
    public int LibroId { get; set; }
    public int UsuarioId { get; set; }
    public DateTime FechaPrestamo { get; set; } = DateTime.Today;
    public DateTime FechaDevolucion { get; set; }
    public DateTime? FechaDevuelto { get; set; }
    public string Estado { get; set; } = "Activo";

    [ForeignKey("LibroId")]
    public Libro? Libro { get; set; }

    [ForeignKey("UsuarioId")]
    public Usuario? Usuario { get; set; }
}
