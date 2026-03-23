using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using MiBackendApi.Data;

var builder = WebApplication.CreateBuilder(args);

// 🔧 CONFIGURACIÓN CORS - PERMITE TU FRONTEND
builder.Services.AddCors(options =>
{
    options.AddPolicy("PermitirAngular",
        policy =>
        {
            policy.WithOrigins(
                "http://joliee-001-site1.qtempurl.com",  // ✅ tu frontend en SmarterASP.NET
                "http://localhost:4200"                   // ✅ desarrollo local
            )
            .AllowAnyMethod()      // ✅ permite GET, POST, PUT, DELETE
            .AllowAnyHeader()      // ✅ permite cualquier header
            .AllowCredentials();   // ✅ permite cookies/autenticación si usas
        });
});

// Configurar SQL Server
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(connectionString));

builder.Services.AddControllers();

var app = builder.Build();

// Asegurarse de que la Base de Datos y Tablas esten creadas
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    try
    {
        // Garantiza que la BD y las Tablas (Mensajes) se creen en SQL Server
        context.Database.EnsureCreated();
    }
    catch (Exception ex)
    {
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "Ocurrió un error creando la base de datos.");
    }
}

// ⚠️ IMPORTANTE: USAR CORS ANTES DE MAPCONTROLLERS
app.UseCors("PermitirAngular");
app.MapControllers();

// Health check endpoint
app.MapGet("/health", () => Results.Json(new { 
    status = "healthy", 
    timestamp = DateTime.Now 
}));

app.Run();