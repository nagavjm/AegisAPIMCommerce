using AegisAPIMCommerce.ProductService.Application.Interfaces;
using AegisAPIMCommerce.ProductService.Infrastructure.Persistence;
using AegisAPIMCommerce.ProductService.Infrastructure.Repositories;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace AegisAPIMCommerce.ProductService.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddProductInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("ProductDb")
            ?? throw new InvalidOperationException("Connection string 'ProductDb' is not configured.");

        services.AddDbContext<ProductDbContext>(options =>
            options.UseSqlServer(connectionString));

        services.AddScoped<IProductRepository, EfCoreProductRepository>();
        return services;
    }
}
