using System.Net.Http.Headers;
using Microsoft.AspNetCore.Http;

namespace AegisAPIMCommerce.OrderService.Infrastructure.Clients;

/// <summary>
/// Forwards the incoming Bearer JWT and X-Correlation-Id from OrderService to ProductService.
/// </summary>
public sealed class JwtForwardingHandler : DelegatingHandler
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public JwtForwardingHandler(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        var context = _httpContextAccessor.HttpContext;
        if (context is not null)
        {
            if (context.Request.Headers.TryGetValue("Authorization", out var authHeader) &&
                AuthenticationHeaderValue.TryParse(authHeader.ToString(), out var parsedAuth))
            {
                request.Headers.Authorization = parsedAuth;
            }

            if (context.Request.Headers.TryGetValue("X-Correlation-Id", out var correlationId))
            {
                request.Headers.TryAddWithoutValidation("X-Correlation-Id", correlationId.ToArray());
            }
        }

        return base.SendAsync(request, cancellationToken);
    }
}
