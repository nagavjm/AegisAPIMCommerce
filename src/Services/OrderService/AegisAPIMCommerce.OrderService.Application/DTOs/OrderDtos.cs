using AegisAPIMCommerce.OrderService.Domain.Enums;

namespace AegisAPIMCommerce.OrderService.Application.DTOs;

public sealed record OrderItemDto(
    Guid Id,
    Guid ProductId,
    string ProductName,
    decimal UnitPrice,
    int Quantity,
    decimal LineTotal);

public sealed record OrderDto(
    Guid Id,
    string CustomerName,
    string CustomerEmail,
    decimal TotalAmount,
    OrderStatus Status,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc,
    IReadOnlyList<OrderItemDto> Items);

public sealed record CreateOrderItemRequest(
    Guid ProductId,
    int Quantity);

public sealed record CreateOrderRequest(
    string CustomerName,
    string CustomerEmail,
    IReadOnlyList<CreateOrderItemRequest> Items);

public sealed record UpdateOrderStatusRequest(
    OrderStatus Status);
