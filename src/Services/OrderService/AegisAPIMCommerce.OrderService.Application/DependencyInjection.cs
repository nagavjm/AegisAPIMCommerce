using AegisAPIMCommerce.OrderService.Application.Services;
using FluentValidation;
using Microsoft.Extensions.DependencyInjection;

namespace AegisAPIMCommerce.OrderService.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddOrderApplication(this IServiceCollection services)
    {
        services.AddScoped<IOrderManagementService, OrderManagementService>();
        services.AddValidatorsFromAssembly(typeof(DependencyInjection).Assembly);
        return services;
    }
}
