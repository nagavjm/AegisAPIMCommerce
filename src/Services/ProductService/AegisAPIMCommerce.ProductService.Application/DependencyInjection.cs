using AegisAPIMCommerce.ProductService.Application.Services;
using FluentValidation;
using Microsoft.Extensions.DependencyInjection;

namespace AegisAPIMCommerce.ProductService.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddProductApplication(this IServiceCollection services)
    {
        services.AddScoped<IProductCatalogService, ProductCatalogService>();
        services.AddValidatorsFromAssembly(typeof(DependencyInjection).Assembly);
        return services;
    }
}
