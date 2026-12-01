using AegisAPIMCommerce.OrderService.Application.DTOs;
using AegisAPIMCommerce.OrderService.Application.Interfaces;
using AegisAPIMCommerce.OrderService.Application.Services;
using AegisAPIMCommerce.OrderService.Application.Validators;
using AegisAPIMCommerce.OrderService.Domain.Entities;
using AegisAPIMCommerce.OrderService.Domain.Enums;

namespace AegisAPIMCommerce.OrderService.Tests;

public sealed class OrderServiceTests
{
    [Fact]
    public void OrderCreate_ComputesTotalFromLineItems()
    {
        var productId = Guid.NewGuid();
        var order = Order.Create("Nagarajan", "naga@example.com", new[]
        {
            (productId, "APIM Guide", 25.50m, 3)
        });

        Assert.Equal(OrderStatus.Pending, order.Status);
        Assert.Equal(76.50m, order.TotalAmount);
        Assert.Single(order.Items);
    }

    [Fact]
    public void OrderUpdateStatus_FromCancelled_Throws()
    {
        var order = Order.Create("Naga", "naga@example.com", new[]
        {
            (Guid.NewGuid(), "Item", 10m, 1)
        });
        order.UpdateStatus(OrderStatus.Cancelled);

        Assert.Throws<InvalidOperationException>(() => order.UpdateStatus(OrderStatus.Confirmed));
    }

    [Fact]
    public void CreateOrderValidator_WithInvalidEmail_Fails()
    {
        var validator = new CreateOrderRequestValidator();
        var result = validator.Validate(new CreateOrderRequest(
            "Naga",
            "not-an-email",
            new[] { new CreateOrderItemRequest(Guid.NewGuid(), 1) }));

        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, e => e.PropertyName == "CustomerEmail");
    }

    [Fact]
    public async Task OrderManagementService_Create_MergesDuplicateProductsAndUsesAuthoritativePrice()
    {
        var productId = Guid.NewGuid();
        var repo = new FakeOrderRepository();
        var catalog = new FakeProductCatalogClient(new ProductCatalogInfo(productId, "Mouse", 40.00m, "Active"));
        var service = new OrderManagementService(repo, catalog);

        var order = await service.CreateAsync(new CreateOrderRequest(
            "Naga",
            "naga@example.com",
            new[]
            {
                new CreateOrderItemRequest(productId, 2),
                new CreateOrderItemRequest(productId, 1)
            }));

        Assert.Single(order.Items);
        Assert.Equal(3, order.Items[0].Quantity);
        Assert.Equal(120.00m, order.TotalAmount);
    }

    [Fact]
    public async Task OrderManagementService_Create_WithInactiveProduct_Throws()
    {
        var productId = Guid.NewGuid();
        var repo = new FakeOrderRepository();
        var catalog = new FakeProductCatalogClient(new ProductCatalogInfo(productId, "Old Item", 10m, "Inactive"));
        var service = new OrderManagementService(repo, catalog);

        await Assert.ThrowsAsync<ArgumentException>(() => service.CreateAsync(new CreateOrderRequest(
            "Naga",
            "naga@example.com",
            new[] { new CreateOrderItemRequest(productId, 1) })));
    }

    private sealed class FakeOrderRepository : IOrderRepository
    {
        private readonly List<Order> _orders = [];

        public Task<IReadOnlyList<Order>> GetAllAsync(CancellationToken cancellationToken = default)
            => Task.FromResult<IReadOnlyList<Order>>(_orders);

        public Task<Order?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
            => Task.FromResult(_orders.FirstOrDefault(o => o.Id == id));

        public Task AddAsync(Order order, CancellationToken cancellationToken = default)
        {
            _orders.Add(order);
            return Task.CompletedTask;
        }

        public Task UpdateAsync(Order order, CancellationToken cancellationToken = default)
            => Task.CompletedTask;
    }

    private sealed class FakeProductCatalogClient : IProductCatalogClient
    {
        private readonly ProductCatalogInfo? _product;

        public FakeProductCatalogClient(ProductCatalogInfo? product)
        {
            _product = product;
        }

        public Task<ProductCatalogInfo?> GetProductByIdAsync(Guid productId, CancellationToken cancellationToken = default)
            => Task.FromResult(_product?.Id == productId ? _product : null);
    }
}
