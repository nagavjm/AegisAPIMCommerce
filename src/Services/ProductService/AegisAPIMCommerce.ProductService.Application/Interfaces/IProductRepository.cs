using AegisAPIMCommerce.ProductService.Domain.Entities;
using AegisAPIMCommerce.ProductService.Domain.Enums;

namespace AegisAPIMCommerce.ProductService.Application.Interfaces;

/// <summary>
/// Persistence contract for product entities.
/// </summary>
public interface IProductRepository
{
    Task<IReadOnlyList<Product>> GetAllAsync(
        string? searchTerm,
        ProductStatus? status,
        decimal? minPrice,
        decimal? maxPrice,
        CancellationToken cancellationToken = default);

    Task<Product?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);

    Task AddAsync(Product product, CancellationToken cancellationToken = default);

    Task UpdateAsync(Product product, CancellationToken cancellationToken = default);

    Task DeleteAsync(Product product, CancellationToken cancellationToken = default);
}
