using AegisAPIMCommerce.OrderService.Infrastructure.Persistence;
using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace AegisAPIMCommerce.OrderService.API.Health;

public sealed class OrderDbHealthCheck : IHealthCheck
{
    private readonly OrderDbContext _dbContext;

    public OrderDbHealthCheck(OrderDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        var canConnect = await _dbContext.Database.CanConnectAsync(cancellationToken);
        return canConnect
            ? HealthCheckResult.Healthy("OrderDB is reachable.")
            : HealthCheckResult.Unhealthy("OrderDB is unreachable.");
    }
}
