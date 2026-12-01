# Azure API Management (APIM) Configuration Guide

## 1. Localhost Connectivity Challenge & Solution
Cloud-hosted **Azure APIM** cannot directly reach `https://localhost:5001` or `https://localhost:5002` on your local Windows machine. Since Docker/containers are excluded, we use **Microsoft Dev Tunnels** to securely expose local HTTPS ports to Azure APIM:

1. Install Dev Tunnels CLI:
   ```powershell
   winget install Microsoft.devtunnel
   devtunnel user login
   ```
2. Run both local microservices (`ProductService` on `5001`, `OrderService` on `5002`), then start the tunnels:
   ```powershell
   .\apim\scripts\start-devtunnels.ps1
   ```
3. Copy the two generated `https://*.devtunnels.ms` URLs.

---

## 2. OpenAPI Specifications
Generated from the running .NET 8 services:
- [product-service-v1.json](openapi/product-service-v1.json)
- [order-service-v1.json](openapi/order-service-v1.json)

---

## 3. Registering APIs, Versioning & Subscriptions in Azure APIM

### Option A: Automated via Azure CLI
```powershell
az login
.\apim\scripts\configure-apim.ps1 `
  -ResourceGroup "rg-aegis-apim" `
  -ApimName "apim-aegis-commerce" `
  -ProductBackendUrl "https://<product-tunnel>.devtunnels.ms" `
  -OrderBackendUrl "https://<order-tunnel>.devtunnels.ms"
```

### Option B: Manual via Azure Portal
1. **Create APIM Instance**: Use **Developer** (supports all features + VNet/Analytics) or **Consumption** tier.
2. **Import APIs**:
   - Go to **APIs -> + Add API -> OpenAPI -> Full**.
   - Upload `apim/openapi/product-service-v1.json`:
     - **API URL suffix**: `products`
     - **Web service URL**: `<Product Dev Tunnel HTTPS URL>`
     - **Versioning**: Enable **Segment** versioning (`v1`).
   - Repeat for `apim/openapi/order-service-v1.json` with suffix `orders` and `<Order Dev Tunnel HTTPS URL>`.
3. **Products & Subscription Keys**:
   - Go to **Products -> + Add** -> Name: `AegisAPIMCommerce Web`, Require subscription: **Yes**, State: **Published**.
   - Add both `Product Service` and `Order Service` APIs to this Product.
   - Go to **Subscriptions** and copy the Primary Key (`Ocp-Apim-Subscription-Key`).
4. **Monitoring & Analytics**:
   - Go to **APIs -> Application Insights -> + Add** to link an Application Insights resource.
   - Enable **Sampling (100% for learning)** and **Always log errors** under each API's **Settings -> Diagnostic Logs**.
