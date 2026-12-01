using System.Net;
using System.Net.Http.Json;
using AegisAPIMCommerce.OrderService.Application.Interfaces;
using Microsoft.Extensions.Logging;

namespace AegisAPIMCommerce.OrderService.Infrastructure.Clients;

/// <summary>
/// Synchronous REST client that validates products and retrieves authoritative prices from ProductService.
/// </summary>
public sealed class HttpProductCatalogClient : IProductCatalogClient
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<HttpProductCatalogClient> _logger;

    public HttpProductCatalogClient(HttpClient httpClient, ILogger<HttpProductCatalogClient> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
    }

    public async Task<ProductCatalogInfo?> GetProductByIdAsync(Guid productId, CancellationToken cancellationToken = default)
    {
        var requestUri = $"api/v1/products/{productId}";
        _logger.LogInformation("Calling ProductService GET {RequestUri}", requestUri);

        using var response = await _httpClient.GetAsync(requestUri, cancellationToken);

        if (response.StatusCode == HttpStatusCode.NotFound)
        {
            _logger.LogWarning("ProductService returned 404 NotFound for ProductId {ProductId}", productId);
            return null;
        }

        if (!response.IsSuccessStatusCode)
        {
            _logger.LogError(
                "ProductService returned {StatusCode} for ProductId {ProductId}",
                (int)response.StatusCode,
                productId);

            throw new HttpRequestException(
                $"ProductService returned unexpected status {(int)response.StatusCode} ({response.ReasonPhrase}).",
                null,
                response.StatusCode);
        }

        var product = await response.Content.ReadFromJsonAsync<ProductCatalogInfo>(cancellationToken: cancellationToken);
        if (product is null)
        {
            throw new HttpRequestException("ProductService returned an empty or invalid response body.");
        }

        _logger.LogInformation(
            "Resolved ProductId {ProductId} ({ProductName}) at price {Price} with status {Status}",
            product.Id,
            product.Name,
            product.Price,
            product.Status);

        return product;
    }
}
