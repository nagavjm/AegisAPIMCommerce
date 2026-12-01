using AegisAPIMCommerce.ProductService.Domain.Enums;

namespace AegisAPIMCommerce.ProductService.Domain.Entities;

/// <summary>
/// Represents a catalog product owned by ProductService.
/// </summary>
public sealed class Product
{
    public Guid Id { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public decimal Price { get; private set; }
    public ProductStatus Status { get; private set; }
    public DateTime CreatedAtUtc { get; private set; }
    public DateTime UpdatedAtUtc { get; private set; }

    // Required by EF Core in Phase 6
    private Product() { }

    private Product(
        Guid id,
        string name,
        string description,
        decimal price,
        ProductStatus status,
        DateTime utcNow)
    {
        Id = id;
        Name = name;
        Description = description;
        Price = price;
        Status = status;
        CreatedAtUtc = utcNow;
        UpdatedAtUtc = utcNow;
    }

    public static Product Create(string name, string description, decimal price, ProductStatus status = ProductStatus.Active)
    {
        ValidateInvariants(name, price);
        return new Product(
            Guid.NewGuid(),
            name.Trim(),
            description?.Trim() ?? string.Empty,
            price,
            status,
            DateTime.UtcNow);
    }

    public void Update(string name, string description, decimal price, ProductStatus status)
    {
        ValidateInvariants(name, price);
        Name = name.Trim();
        Description = description?.Trim() ?? string.Empty;
        Price = price;
        Status = status;
        UpdatedAtUtc = DateTime.UtcNow;
    }

    private static void ValidateInvariants(string name, decimal price)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new ArgumentException("Product name cannot be empty.", nameof(name));
        }

        if (price < 0)
        {
            throw new ArgumentOutOfRangeException(nameof(price), "Product price cannot be negative.");
        }
    }
}
