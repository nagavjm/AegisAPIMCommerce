using AegisAPIMCommerce.ProductService.Infrastructure.Persistence;
using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace AegisAPIMCommerce.ProductService.API.Health;

public sealed class ProductDbHealthCheck : IHealthCheck
{
    private readonly ProductDbContext _dbContext;

    public ProductDbHealthCheck(ProductDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        var canConnect = await _dbContext.Database.CanConnectAsync(cancellationToken);
        return canConnect
            ? HealthCheckResult.Healthy("ProductDB is reachable.")
            : HealthCheckResult.Unhealthy("ProductDB is unreachable.");
    }
}
