<#
.SYNOPSIS
    End-to-End verification script for AegisAPIMCommerce:
    1. Builds .NET 8 solution and runs xUnit tests
    2. Builds Angular 20 UI
    3. Launches ProductService and OrderService with SQL Server + JWT RBAC
    4. Verifies 401/403 RBAC, Product CRUD, Order creation (sync ProductService lookup), and status update
#>

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

Write-Host "1. Running dotnet test..." -ForegroundColor Cyan
dotnet test AegisAPIMCommerce.sln
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "2. Building Angular 20 UI..." -ForegroundColor Cyan
Push-Location "src/Frontend/AegisAPIMCommerce.Web"
npm run build
if ($LASTEXITCODE -ne 0) { Pop-Location; exit $LASTEXITCODE }
Pop-Location

Write-Host "3. Running live API + SQL Server + JWT RBAC E2E test..." -ForegroundColor Cyan
Stop-Process -Name "AegisAPIMCommerce.*" -Force -ErrorAction SilentlyContinue

$testKey = "AegisAPIMCommerce_LocalTestSigningKey_Min32Chars!"
$issuer = "https://aegis-local-auth"
$audience = "api://aegis-apim-commerce"

function New-TestJwt([string]$role) {
    $b64url = { param([byte[]]$bytes) [Convert]::ToBase64String($bytes).TrimEnd('=').Replace('+','-').Replace('/','_') }
    $header = & $b64url ([Text.Encoding]::UTF8.GetBytes('{"alg":"HS256","typ":"JWT"}'))
    $exp = [DateTimeOffset]::UtcNow.AddMinutes(10).ToUnixTimeSeconds()
    $payloadObj = @{
        sub = "e2e-user"
        iss = $issuer
        aud = $audience
        exp = $exp
        "http://schemas.microsoft.com/ws/2008/06/identity/claims/role" = $role
    }
    $payload = & $b64url ([Text.Encoding]::UTF8.GetBytes(($payloadObj | ConvertTo-Json -Compress)))
    $hmac = [System.Security.Cryptography.HMACSHA256]::new([Text.Encoding]::UTF8.GetBytes($testKey))
    $sig = & $b64url ($hmac.ComputeHash([Text.Encoding]::UTF8.GetBytes("$header.$payload")))
    return "$header.$payload.$sig"
}

$adminToken = New-TestJwt "Admin"
$customerToken = New-TestJwt "Customer"

$pJob = Start-Job -ScriptBlock {
    param($r, $k, $i, $a)
    Set-Location $r
    $env:Jwt__SigningKey = $k; $env:Jwt__Issuer = $i; $env:Jwt__Audience = $a
    dotnet run --project src/Services/ProductService/AegisAPIMCommerce.ProductService.API --no-build --urls "http://localhost:5101" 2>&1
} -ArgumentList $root, $testKey, $issuer, $audience

$oJob = Start-Job -ScriptBlock {
    param($r, $k, $i, $a)
    Set-Location $r
    $env:Jwt__SigningKey = $k; $env:Jwt__Issuer = $i; $env:Jwt__Audience = $a
    $env:ServiceUrls__ProductService = "http://localhost:5101"
    dotnet run --project src/Services/OrderService/AegisAPIMCommerce.OrderService.API --no-build --urls "http://localhost:5102" 2>&1
} -ArgumentList $root, $testKey, $issuer, $audience

try {
    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Milliseconds 500
        $pOk = $false; $oOk = $false
        try { if ((Invoke-RestMethod "http://localhost:5101/health" -TimeoutSec 1) -eq "Healthy") { $pOk = $true } } catch {}
        try { if ((Invoke-RestMethod "http://localhost:5102/health" -TimeoutSec 1) -eq "Healthy") { $oOk = $true } } catch {}
        if ($pOk -and $oOk) { break }
    }
    if (-not ($pOk -and $oOk)) { throw "Services did not become healthy" }

    # Unauthenticated -> 401
    try { Invoke-RestMethod "http://localhost:5101/api/v1/products" | Out-Null; throw "Expected 401" }
    catch { if ([int]$_.Exception.Response.StatusCode -ne 401) { throw } }

    # Customer POST product -> 403
    try {
        Invoke-RestMethod -Method Post -Uri "http://localhost:5101/api/v1/products" -Headers @{ Authorization = "Bearer $customerToken" } -ContentType "application/json" -Body '{"name":"X","description":"Y","price":10,"status":"Active"}' | Out-Null
        throw "Expected 403"
    } catch { if ([int]$_.Exception.Response.StatusCode -ne 403) { throw } }

    # Admin POST product -> 201
    $prod = Invoke-RestMethod -Method Post -Uri "http://localhost:5101/api/v1/products" -Headers @{ Authorization = "Bearer $adminToken" } -ContentType "application/json" -Body '{"name":"E2E Monitor","description":"4K","price":250.00,"status":"Active"}'

    # Customer POST order -> 201 (verifies sync ProductService lookup)
    $orderBody = @{ customerName = "E2E Buyer"; customerEmail = "e2e@example.com"; items = @(@{ productId = $prod.id; quantity = 2 }) } | ConvertTo-Json
    $order = Invoke-RestMethod -Method Post -Uri "http://localhost:5102/api/v1/orders" -Headers @{ Authorization = "Bearer $customerToken" } -ContentType "application/json" -Body $orderBody
    if ($order.totalAmount -ne 500.00) { throw "Expected totalAmount 500.00, got $($order.totalAmount)" }

    # Admin PUT order status -> 200
    $updated = Invoke-RestMethod -Method Put -Uri "http://localhost:5102/api/v1/orders/$($order.id)/status" -Headers @{ Authorization = "Bearer $adminToken" } -ContentType "application/json" -Body '{"status":"Confirmed"}'
    if ($updated.status -ne "Confirmed") { throw "Expected Confirmed status" }

    Write-Host "ALL E2E CHECKS PASSED!" -ForegroundColor Green
}
finally {
    Stop-Job $pJob, $oJob -ErrorAction SilentlyContinue
    Remove-Job $pJob, $oJob -Force -ErrorAction SilentlyContinue
    Stop-Process -Name "AegisAPIMCommerce.*" -Force -ErrorAction SilentlyContinue
}
