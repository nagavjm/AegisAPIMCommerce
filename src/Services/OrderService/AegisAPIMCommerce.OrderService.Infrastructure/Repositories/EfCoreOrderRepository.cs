using AegisAPIMCommerce.OrderService.Application.Interfaces;
using AegisAPIMCommerce.OrderService.Domain.Entities;
using AegisAPIMCommerce.OrderService.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AegisAPIMCommerce.OrderService.Infrastructure.Repositories;

public sealed class EfCoreOrderRepository : IOrderRepository
{
    private readonly OrderDbContext _dbContext;

    public EfCoreOrderRepository(OrderDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<Order>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _dbContext.Orders
            .AsNoTracking()
            .Include(o => o.Items)
            .OrderByDescending(o => o.CreatedAtUtc)
            .ToListAsync(cancellationToken);
    }

    public async Task<Order?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _dbContext.Orders
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == id, cancellationToken);
    }

    public async Task AddAsync(Order order, CancellationToken cancellationToken = default)
    {
        await _dbContext.Orders.AddAsync(order, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateAsync(Order order, CancellationToken cancellationToken = default)
    {
        _dbContext.Orders.Update(order);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
