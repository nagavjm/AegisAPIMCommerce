using System.Net;
using Microsoft.AspNetCore.Mvc;

namespace AegisAPIMCommerce.OrderService.API.Middleware;

public sealed class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning(ex, "Validation or argument error on {Path}", context.Request.Path);
            await WriteProblemDetailsAsync(context, HttpStatusCode.BadRequest, "Invalid request", ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Business rule violation on {Path}", context.Request.Path);
            await WriteProblemDetailsAsync(context, HttpStatusCode.Conflict, "Business rule violation", ex.Message);
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "Downstream service communication failure on {Path}", context.Request.Path);
            await WriteProblemDetailsAsync(context, HttpStatusCode.ServiceUnavailable, "Service unavailable", "Unable to reach Product Service.");
        }
        catch (TaskCanceledException ex) when (!context.RequestAborted.IsCancellationRequested)
        {
            _logger.LogError(ex, "Downstream service timeout on {Path}", context.Request.Path);
            await WriteProblemDetailsAsync(context, HttpStatusCode.GatewayTimeout, "Gateway timeout", "Product Service did not respond in time.");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception on {Path}", context.Request.Path);
            await WriteProblemDetailsAsync(context, HttpStatusCode.InternalServerError, "Server error", "An unexpected error occurred.");
        }
    }

    private static async Task WriteProblemDetailsAsync(HttpContext context, HttpStatusCode statusCode, string title, string detail)
    {
        context.Response.StatusCode = (int)statusCode;
        context.Response.ContentType = "application/problem+json";

        var problem = new ProblemDetails
        {
            Status = (int)statusCode,
            Title = title,
            Detail = detail,
            Instance = context.Request.Path
        };
        problem.Extensions["traceId"] = context.TraceIdentifier;

        await context.Response.WriteAsJsonAsync(problem);
    }
}
