namespace AegisAPIMCommerce.OrderService.Domain.Enums;

/// <summary>
/// Represents the lifecycle state of a customer order.
/// </summary>
public enum OrderStatus
{
    Pending = 1,
    Confirmed = 2,
    Shipped = 3,
    Delivered = 4,
    Cancelled = 5
}
