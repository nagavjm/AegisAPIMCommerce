<#
.SYNOPSIS
    Configures Azure API Management (APIM) for AegisAPIMCommerce:
    - Registers Product Service API & Order Service API from OpenAPI specs
    - Configures API Version Sets (v1)
    - Configures Backend Service URLs (Dev Tunnel URLs)
    - Creates an APIM Product with Subscription Keys and links both APIs
#>
param(
    [Parameter(Mandatory = $true)]
    [string]$ResourceGroup,

    [Parameter(Mandatory = $true)]
    [string]$ApimName,

    [Parameter(Mandatory = $true)]
    [string]$ProductBackendUrl,

    [Parameter(Mandatory = $true)]
    [string]$OrderBackendUrl
)

$ErrorActionPreference = "Stop"

Write-Host "1. Creating API Version Sets..." -ForegroundColor Cyan
az apim api versionset create `
    --resource-group $ResourceGroup `
    --service-name $ApimName `
    --version-set-id "product-version-set" `
    --display-name "Product Service" `
    --versioning-scheme "Segment"

az apim api versionset create `
    --resource-group $ResourceGroup `
    --service-name $ApimName `
    --version-set-id "order-version-set" `
    --display-name "Order Service" `
    --versioning-scheme "Segment"

Write-Host "2. Importing Product Service API (v1)..." -ForegroundColor Cyan
az apim api import `
    --resource-group $ResourceGroup `
    --service-name $ApimName `
    --api-id "product-service-v1" `
    --path "products" `
    --api-version "v1" `
    --api-version-set-id "product-version-set" `
    --specification-format OpenApiJson `
    --specification-path "apim/openapi/product-service-v1.json" `
    --service-url $ProductBackendUrl `
    --protocols https `
    --subscription-required true

Write-Host "3. Importing Order Service API (v1)..." -ForegroundColor Cyan
az apim api import `
    --resource-group $ResourceGroup `
    --service-name $ApimName `
    --api-id "order-service-v1" `
    --path "orders" `
    --api-version "v1" `
    --api-version-set-id "order-version-set" `
    --specification-format OpenApiJson `
    --specification-path "apim/openapi/order-service-v1.json" `
    --service-url $OrderBackendUrl `
    --protocols https `
    --subscription-required true

Write-Host "4. Creating APIM Product 'AegisAPIMCommerce Web' and linking APIs..." -ForegroundColor Cyan
az apim product create `
    --resource-group $ResourceGroup `
    --service-name $ApimName `
    --product-id "aegis-commerce-web" `
    --product-name "AegisAPIMCommerce Web" `
    --description "Subscription product for AegisAPIMCommerce Angular 20 UI" `
    --subscription-required true `
    --approval-required false `
    --state published

az apim product api add `
    --resource-group $ResourceGroup `
    --service-name $ApimName `
    --product-id "aegis-commerce-web" `
    --api-id "product-service-v1"

az apim product api add `
    --resource-group $ResourceGroup `
    --service-name $ApimName `
    --product-id "aegis-commerce-web" `
    --api-id "order-service-v1"

Write-Host "APIM configuration complete!" -ForegroundColor Green
Write-Host "Product Service Gateway URL: https://$ApimName.azure-api.net/products/v1/api/v1/products" -ForegroundColor Yellow
Write-Host "Order Service Gateway URL:   https://$ApimName.azure-api.net/orders/v1/api/v1/orders" -ForegroundColor Yellow
