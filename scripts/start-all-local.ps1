<#
.SYNOPSIS
    Starts ProductService (5001), OrderService (5002), and Angular UI (4200)
    locally on Windows without Docker or Kubernetes.
#>

$root = Split-Path -Parent $PSScriptRoot

Write-Host "Starting ProductService on https://localhost:5001..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root'; dotnet run --project src/Services/ProductService/AegisAPIMCommerce.ProductService.API --launch-profile https"

Write-Host "Starting OrderService on https://localhost:5002..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root'; dotnet run --project src/Services/OrderService/AegisAPIMCommerce.OrderService.API --launch-profile https"

Write-Host "Starting Angular UI on http://localhost:4200..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\src\Frontend\AegisAPIMCommerce.Web'; npm start"
