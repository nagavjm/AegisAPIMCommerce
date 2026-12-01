using AegisAPIMCommerce.OrderService.Domain.Enums;

namespace AegisAPIMCommerce.OrderService.Domain.Entities;

/// <summary>
/// Aggregate root representing a customer order owned by OrderService.
/// </summary>
public sealed class Order
{
    private readonly List<OrderItem> _items = [];

    public Guid Id { get; private set; }
    public string CustomerName { get; private set; } = string.Empty;
    public string CustomerEmail { get; private set; } = string.Empty;
    public decimal TotalAmount { get; private set; }
    public OrderStatus Status { get; private set; }
    public DateTime CreatedAtUtc { get; private set; }
    public DateTime UpdatedAtUtc { get; private set; }
    public IReadOnlyCollection<OrderItem> Items => _items.AsReadOnly();

    // Required by EF Core
    private Order() { }

    private Order(Guid id, string customerName, string customerEmail, DateTime utcNow)
    {
        Id = id;
        CustomerName = customerName;
        CustomerEmail = customerEmail;
        Status = OrderStatus.Pending;
        CreatedAtUtc = utcNow;
        UpdatedAtUtc = utcNow;
    }

    public static Order Create(
        string customerName,
        string customerEmail,
        IEnumerable<(Guid ProductId, string ProductName, decimal UnitPrice, int Quantity)> items)
    {
        if (string.IsNullOrWhiteSpace(customerName))
            throw new ArgumentException("Customer name is required.", nameof(customerName));
        if (string.IsNullOrWhiteSpace(customerEmail))
            throw new ArgumentException("Customer email is required.", nameof(customerEmail));

        var itemList = items?.ToList() ?? [];
        if (itemList.Count == 0)
            throw new ArgumentException("An order must contain at least one item.", nameof(items));

        var order = new Order(Guid.NewGuid(), customerName.Trim(), customerEmail.Trim(), DateTime.UtcNow);

        foreach (var (productId, productName, unitPrice, quantity) in itemList)
        {
            order._items.Add(new OrderItem(order.Id, productId, productName, unitPrice, quantity));
        }

        order.TotalAmount = order._items.Sum(i => i.LineTotal);
        return order;
    }

    public void UpdateStatus(OrderStatus newStatus)
    {
        if (!Enum.IsDefined(newStatus))
            throw new ArgumentOutOfRangeException(nameof(newStatus), "Invalid order status.");

        if (Status == OrderStatus.Cancelled && newStatus != OrderStatus.Cancelled)
            throw new InvalidOperationException("Cannot transition a cancelled order to another status.");

        Status = newStatus;
        UpdatedAtUtc = DateTime.UtcNow;
    }
}
