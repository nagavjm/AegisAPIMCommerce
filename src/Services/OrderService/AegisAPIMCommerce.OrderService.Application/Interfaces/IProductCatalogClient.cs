namespace AegisAPIMCommerce.OrderService.Application.Interfaces;

public sealed record ProductCatalogInfo(
    Guid Id,
    string Name,
    decimal Price,
    string Status);

/// <summary>
/// Client abstraction for validating products and retrieving authoritative prices from ProductService.
/// </summary>
public interface IProductCatalogClient
{
    Task<ProductCatalogInfo?> GetProductByIdAsync(Guid productId, CancellationToken cancellationToken = default);
}
