using AegisAPIMCommerce.ProductService.Application.DTOs;
using AegisAPIMCommerce.ProductService.Application.Interfaces;
using AegisAPIMCommerce.ProductService.Application.Services;
using AegisAPIMCommerce.ProductService.Application.Validators;
using AegisAPIMCommerce.ProductService.Domain.Entities;
using AegisAPIMCommerce.ProductService.Domain.Enums;

namespace AegisAPIMCommerce.ProductService.Tests;

public sealed class ProductServiceTests
{
    [Fact]
    public void ProductCreate_WithValidInputs_InitializesEntity()
    {
        var product = Product.Create("  APIM Book  ", "Guide", 49.99m, ProductStatus.Active);

        Assert.NotEqual(Guid.Empty, product.Id);
        Assert.Equal("APIM Book", product.Name);
        Assert.Equal(49.99m, product.Price);
        Assert.Equal(ProductStatus.Active, product.Status);
    }

    [Fact]
    public void ProductCreate_WithNegativePrice_Throws()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() =>
            Product.Create("Invalid", "Desc", -1m));
    }

    [Fact]
    public void CreateProductValidator_WithEmptyName_Fails()
    {
        var validator = new CreateProductRequestValidator();
        var result = validator.Validate(new CreateProductRequest("", "Desc", 10m));

        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, e => e.PropertyName == "Name");
    }

    [Fact]
    public async Task ProductCatalogService_CreateAndGetById_ReturnsProduct()
    {
        var repo = new FakeProductRepository();
        var service = new ProductCatalogService(repo);

        var created = await service.CreateAsync(new CreateProductRequest("Keyboard", "Mechanical", 120m));
        var fetched = await service.GetByIdAsync(created.Id);

        Assert.NotNull(fetched);
        Assert.Equal("Keyboard", fetched.Name);
        Assert.Equal(120m, fetched.Price);
    }

    private sealed class FakeProductRepository : IProductRepository
    {
        private readonly List<Product> _items = [];

        public Task<IReadOnlyList<Product>> GetAllAsync(
            string? searchTerm, ProductStatus? status, decimal? minPrice, decimal? maxPrice,
            CancellationToken cancellationToken = default)
            => Task.FromResult<IReadOnlyList<Product>>(_items);

        public Task<Product?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
            => Task.FromResult(_items.FirstOrDefault(p => p.Id == id));

        public Task AddAsync(Product product, CancellationToken cancellationToken = default)
        {
            _items.Add(product);
            return Task.CompletedTask;
        }

        public Task UpdateAsync(Product product, CancellationToken cancellationToken = default)
            => Task.CompletedTask;

        public Task DeleteAsync(Product product, CancellationToken cancellationToken = default)
        {
            _items.Remove(product);
            return Task.CompletedTask;
        }
    }
}
