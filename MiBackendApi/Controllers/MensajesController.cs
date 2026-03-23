using Microsoft.AspNetCore.Mvc;
using MiBackendApi.Data;
using MiBackendApi.Models;
using Microsoft.EntityFrameworkCore; // <--- Esta es la que falta

namespace MiBackendApi.Controllers;

[Route("api/[controller]")]
[ApiController]
public class MensajesController : ControllerBase
{
    private readonly AppDbContext _context;

    // Conectamos el controlador con la base de datos
    public MensajesController(AppDbContext context)
    {
        _context = context;
    }   

    [HttpPost]
    public async Task<IActionResult> Guardar(Mensaje nuevo)
    {
        try
        {
            _context.Mensajes.Add(nuevo); // Agrega el dato a la tabla
            await _context.SaveChangesAsync(); // Guarda los cambios en SQL Server
            return Ok(new { mensaje = "¡Dato guardado!" });
        }
        catch (Exception ex)
        {
            // Devuelve el error 500 para poder rastrear por qué la Base de Datos rechaza la conexión
            return StatusCode(500, new { error = "Ocurrió un error guardando el dato.", detalle = ex.Message, tipo = ex.GetType().ToString() });
        }
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Mensaje>>> GetMensajes()
    {
        try
        {
            // Esto consulta la tabla 'Mensajes' en tu base de datos
            var mensajes = await _context.Mensajes.OrderByDescending(m => m.Fecha).ToListAsync();
            return Ok(mensajes);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Ocurrió un error al leer de la Base de datos.", detalle = ex.Message, tipo = ex.GetType().ToString() });
        }
    }
}