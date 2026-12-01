using AegisAPIMCommerce.OrderService.Application.Interfaces;
using AegisAPIMCommerce.OrderService.Infrastructure.Clients;
using AegisAPIMCommerce.OrderService.Infrastructure.Persistence;
using AegisAPIMCommerce.OrderService.Infrastructure.Repositories;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace AegisAPIMCommerce.OrderService.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddOrderInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("OrderDb")
            ?? throw new InvalidOperationException("Connection string 'OrderDb' is not configured.");

        services.AddDbContext<OrderDbContext>(options =>
            options.UseSqlServer(connectionString));

        services.AddScoped<IOrderRepository, EfCoreOrderRepository>();

        var productServiceUrl = configuration["ServiceUrls:ProductService"]
            ?? throw new InvalidOperationException("Configuration 'ServiceUrls:ProductService' is not configured.");

        var timeoutSeconds = configuration.GetValue<int?>("ServiceUrls:ProductServiceTimeoutSeconds") ?? 5;

        services.AddHttpContextAccessor();
        services.AddTransient<JwtForwardingHandler>();

        services.AddHttpClient<IProductCatalogClient, HttpProductCatalogClient>(client =>
        {
            client.BaseAddress = new Uri(productServiceUrl.TrimEnd('/') + "/");
            client.Timeout = TimeSpan.FromSeconds(timeoutSeconds);
            client.DefaultRequestHeaders.Add("Accept", "application/json");
        })
        .AddHttpMessageHandler<JwtForwardingHandler>();

        return services;
    }
}
