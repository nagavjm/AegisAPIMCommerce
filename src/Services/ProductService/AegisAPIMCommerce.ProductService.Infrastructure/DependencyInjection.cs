using AegisAPIMCommerce.ProductService.Application.Interfaces;
using AegisAPIMCommerce.ProductService.Infrastructure.Repositories;
using Microsoft.Extensions.DependencyInjection;

namespace AegisAPIMCommerce.ProductService.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddProductInfrastructure(this IServiceCollection services)
    {
        services.AddSingleton<IProductRepository, InMemoryProductRepository>();
        return services;
    }
}
