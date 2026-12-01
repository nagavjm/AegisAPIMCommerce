using AegisAPIMCommerce.ProductService.Domain.Enums;

namespace AegisAPIMCommerce.ProductService.Application.DTOs;

public sealed record ProductDto(
    Guid Id,
    string Name,
    string Description,
    decimal Price,
    ProductStatus Status,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc);

public sealed record CreateProductRequest(
    string Name,
    string Description,
    decimal Price,
    ProductStatus Status = ProductStatus.Active);

public sealed record UpdateProductRequest(
    string Name,
    string Description,
    decimal Price,
    ProductStatus Status);

public sealed record ProductFilterRequest(
    string? Search = null,
    ProductStatus? Status = null,
    decimal? MinPrice = null,
    decimal? MaxPrice = null);
