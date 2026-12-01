<#
.SYNOPSIS
    Hosts Microsoft Dev Tunnels for local ProductService (5001) and OrderService (5002)
    so cloud-hosted Azure API Management can reach your local Windows services without Docker.

.PREREQUISITES
    Install Dev Tunnels CLI: winget install Microsoft.devtunnel
    Login once:              devtunnel user login
#>

Write-Host "Checking devtunnel CLI..." -ForegroundColor Cyan
if (-not (Get-Command devtunnel -ErrorAction SilentlyContinue)) {
    Write-Error "devtunnel CLI is not installed. Run: winget install Microsoft.devtunnel"
    exit 1
}

Write-Host "Starting Dev Tunnel for ProductService (https://localhost:5001)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "devtunnel host -p 5001 --protocol https --allow-anonymous"

Write-Host "Starting Dev Tunnel for OrderService (https://localhost:5002)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "devtunnel host -p 5002 --protocol https --allow-anonymous"

Write-Host @"
Two tunnel windows have been opened.
Copy the 'Connect via browser' HTTPS URLs from each window and pass them to:
  .\apim\scripts\configure-apim.ps1 -ResourceGroup <rg> -ApimName <apim> -ProductBackendUrl <url1> -OrderBackendUrl <url2>
"@ -ForegroundColor Yellow
