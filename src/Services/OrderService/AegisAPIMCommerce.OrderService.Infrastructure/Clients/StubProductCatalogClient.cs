using AegisAPIMCommerce.OrderService.Application.Interfaces;

namespace AegisAPIMCommerce.OrderService.Infrastructure.Clients;

/// <summary>
/// Temporary stub client for Phase 5/6 before Phase 7 wires up HttpClientFactory to ProductService.
/// </summary>
public sealed class StubProductCatalogClient : IProductCatalogClient
{
    public Task<ProductCatalogInfo?> GetProductByIdAsync(Guid productId, CancellationToken cancellationToken = default)
    {
        // Replaced in Phase 7 with HttpProductCatalogClient calling ProductService REST API.
        return Task.FromResult<ProductCatalogInfo?>(
            new ProductCatalogInfo(productId, "Pending Catalog Lookup", 10.00m, "Active"));
    }
}
