using System.Collections.Concurrent;
using AegisAPIMCommerce.ProductService.Application.Interfaces;
using AegisAPIMCommerce.ProductService.Domain.Entities;
using AegisAPIMCommerce.ProductService.Domain.Enums;

namespace AegisAPIMCommerce.ProductService.Infrastructure.Repositories;

/// <summary>
/// Thread-safe in-memory repository used prior to SQL Server integration in Phase 6.
/// </summary>
public sealed class InMemoryProductRepository : IProductRepository
{
    private readonly ConcurrentDictionary<Guid, Product> _products = new();

    public InMemoryProductRepository()
    {
        var seed = new[]
        {
            Product.Create("Azure APIM Mastery Guide", "Comprehensive enterprise guide for Azure API Management.", 49.99m, ProductStatus.Active),
            Product.Create("Mechanical Keyboard Pro", "Wireless tactile mechanical keyboard for developers.", 129.50m, ProductStatus.Active),
            Product.Create("4K USB-C Monitor 27\"", "IPS developer display with 90W USB-C power delivery.", 399.00m, ProductStatus.Active)
        };

        foreach (var product in seed)
        {
            _products.TryAdd(product.Id, product);
        }
    }

    public Task<IReadOnlyList<Product>> GetAllAsync(
        string? searchTerm,
        ProductStatus? status,
        decimal? minPrice,
        decimal? maxPrice,
        CancellationToken cancellationToken = default)
    {
        IEnumerable<Product> query = _products.Values;

        if (!string.IsNullOrWhiteSpace(searchTerm))
        {
            var term = searchTerm.Trim();
            query = query.Where(p =>
                p.Name.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                p.Description.Contains(term, StringComparison.OrdinalIgnoreCase));
        }

        if (status.HasValue)
        {
            query = query.Where(p => p.Status == status.Value);
        }

        if (minPrice.HasValue)
        {
            query = query.Where(p => p.Price >= minPrice.Value);
        }

        if (maxPrice.HasValue)
        {
            query = query.Where(p => p.Price <= maxPrice.Value);
        }

        IReadOnlyList<Product> result = query
            .OrderByDescending(p => p.CreatedAtUtc)
            .ToList();

        return Task.FromResult(result);
    }

    public Task<Product?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        _products.TryGetValue(id, out var product);
        return Task.FromResult(product);
    }

    public Task AddAsync(Product product, CancellationToken cancellationToken = default)
    {
        _products[product.Id] = product;
        return Task.CompletedTask;
    }

    public Task UpdateAsync(Product product, CancellationToken cancellationToken = default)
    {
        _products[product.Id] = product;
        return Task.CompletedTask;
    }

    public Task DeleteAsync(Product product, CancellationToken cancellationToken = default)
    {
        _products.TryRemove(product.Id, out _);
        return Task.CompletedTask;
    }
}
