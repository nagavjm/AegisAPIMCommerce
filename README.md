# AegisAPIMCommerce

An industry-standard, two-microservice e-commerce learning application built with **.NET 8 Web API**, **Angular 20**, **SQL Server**, and **Azure API Management (APIM)** on a local Windows environment (no Docker/Kubernetes).

## Architecture Overview

- **Product Service** (`AegisAPIMCommerce.ProductService`): Manages product catalog, pricing, and status (`https://localhost:5001`). Owns `AegisAPIMCommerce_ProductDB`.
- **Order Service** (`AegisAPIMCommerce.OrderService`): Manages customer orders, validates products & fetches authoritative prices from Product Service via `HttpClientFactory` (`https://localhost:5002`). Owns `AegisAPIMCommerce_OrderDB`.
- **Angular UI** (`AegisAPIMCommerce.Web`): Angular 20 + Angular Material SPA (`http://localhost:4200`). Communicates exclusively through **Azure APIM**.
- **Azure API Management (APIM)**: Central API gateway handling routing, versioning, JWT validation, rate limiting, CORS, and telemetry.

## Solution Structure

```text
AegisAPIMCommerce/
├── AegisAPIMCommerce.sln
├── README.md
├── .gitignore
├── apim/                                  # APIM policies & OpenAPI specs
└── src/
    ├── Services/
    │   ├── ProductService/                # Clean Architecture (.NET 8)
    │   └── OrderService/                  # Clean Architecture (.NET 8)
    └── Frontend/
        └── AegisAPIMCommerce.Web/         # Angular 20 + Angular Material
```

## Local Development Ports

| Component | Local URL |
|---|---|
| Product Service | `https://localhost:5001` |
| Order Service | `https://localhost:5002` |
| Angular UI | `http://localhost:4200` |

## Current Progress

- [x] Phase 1: High-Level Architecture and Design
- [x] Phase 2: Basic Solution Infrastructure and Project Structure
- [x] Phase 3: Initial GitHub Commit and Push
- [x] Phase 4: Product Service Implementation
- [x] Phase 5: Order Service Implementation
- [x] Phase 6: SQL Server Database Integration
- [x] Phase 7: Product-to-Order Service Communication
- [x] Phase 8: Azure API Management Configuration
- [x] Phase 9: APIM Policies and Security
- [x] Phase 10: Angular UI Development
- [x] Phase 11: Angular and APIM Integration
- [x] Phase 12: End-to-End Testing
- [x] Phase 13: Logging, Monitoring and Performance Improvements
