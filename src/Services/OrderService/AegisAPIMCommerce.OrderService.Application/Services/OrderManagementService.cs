using AegisAPIMCommerce.OrderService.Application.DTOs;
using AegisAPIMCommerce.OrderService.Application.Interfaces;
using AegisAPIMCommerce.OrderService.Domain.Entities;

namespace AegisAPIMCommerce.OrderService.Application.Services;

public interface IOrderManagementService
{
    Task<IReadOnlyList<OrderDto>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<OrderDto?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<OrderDto> CreateAsync(CreateOrderRequest request, CancellationToken cancellationToken = default);
    Task<OrderDto?> UpdateStatusAsync(Guid id, UpdateOrderStatusRequest request, CancellationToken cancellationToken = default);
}

public sealed class OrderManagementService : IOrderManagementService
{
    private readonly IOrderRepository _orderRepository;
    private readonly IProductCatalogClient _productCatalogClient;

    public OrderManagementService(
        IOrderRepository orderRepository,
        IProductCatalogClient productCatalogClient)
    {
        _orderRepository = orderRepository;
        _productCatalogClient = productCatalogClient;
    }

    public async Task<IReadOnlyList<OrderDto>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var orders = await _orderRepository.GetAllAsync(cancellationToken);
        return orders.Select(MapToDto).ToList();
    }

    public async Task<OrderDto?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var order = await _orderRepository.GetByIdAsync(id, cancellationToken);
        return order is null ? null : MapToDto(order);
    }

    public async Task<OrderDto> CreateAsync(CreateOrderRequest request, CancellationToken cancellationToken = default)
    {
        // Merge duplicate ProductIds in the same order cleanly
        var groupedItems = request.Items
            .GroupBy(i => i.ProductId)
            .Select(g => (ProductId: g.Key, Quantity: g.Sum(x => x.Quantity)))
            .ToList();

        var resolvedItems = new List<(Guid ProductId, string ProductName, decimal UnitPrice, int Quantity)>();

        foreach (var (productId, quantity) in groupedItems)
        {
            var product = await _productCatalogClient.GetProductByIdAsync(productId, cancellationToken);
            if (product is null)
            {
                throw new ArgumentException($"Product '{productId}' was not found.");
            }

            if (!string.Equals(product.Status, "Active", StringComparison.OrdinalIgnoreCase))
            {
                throw new ArgumentException($"Product '{product.Name}' ({productId}) is not active and cannot be ordered.");
            }

            resolvedItems.Add((product.Id, product.Name, product.Price, quantity));
        }

        var order = Order.Create(request.CustomerName, request.CustomerEmail, resolvedItems);
        await _orderRepository.AddAsync(order, cancellationToken);
        return MapToDto(order);
    }

    public async Task<OrderDto?> UpdateStatusAsync(Guid id, UpdateOrderStatusRequest request, CancellationToken cancellationToken = default)
    {
        var order = await _orderRepository.GetByIdAsync(id, cancellationToken);
        if (order is null)
        {
            return null;
        }

        order.UpdateStatus(request.Status);
        await _orderRepository.UpdateAsync(order, cancellationToken);
        return MapToDto(order);
    }

    private static OrderDto MapToDto(Order order) =>
        new(
            order.Id,
            order.CustomerName,
            order.CustomerEmail,
            order.TotalAmount,
            order.Status,
            order.CreatedAtUtc,
            order.UpdatedAtUtc,
            order.Items.Select(i => new OrderItemDto(
                i.Id,
                i.ProductId,
                i.ProductName,
                i.UnitPrice,
                i.Quantity,
                i.LineTotal)).ToList());
}
