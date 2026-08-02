# METAOS Master System Architecture Specification: Shopify Connector Architecture

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-10-SHOPIFY-CONNECTOR`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Shopify GraphQL & E-Commerce Integration Architecture Standard  

---

## 1. Executive Summary
This document specifies the architecture for the METAOS Shopify Connector (`@metaos/connector-shopify`). Utilizing Shopify GraphQL Admin API (`2024-07`) alongside the Bulk Operations API and real-time Webhook subscriptions, the connector provides high-throughput ingestion of Products, Variants, Collections, Orders, Customers, Inventory Levels, Locations, Discounts, and Financial Metrics. It features leaky-bucket GraphQL query cost management, offline OAuth access token vaulting, and automatic delta synchronization.

---

## 2. Shopify Domain Model & Catalog Mapping

```mermaid
graph TD
    subgraph Store Structure & Inventory
        Store[Shopify Store Instance]
        Location[Inventory Location]
        Product[Product - Title, Vendor, Status, Tags]
        Variant[Variant - SKU, Price, COGS, Barcode]
        InventoryLevel[Inventory Level - Available Quantities]
    end

    subgraph E-Commerce Transactions
        Order[Order - Total Price, Subtotal, Tax, Currency]
        LineItem[Line Item - SKU, Quantity, Price]
        Customer[Customer - Total Orders, Total Spent, Email]
        Discount[Discount Code / Automatic Promotion]
    end

    Store --> Location
    Store --> Product
    Product --> Variant
    Variant --> InventoryLevel
    Location --> InventoryLevel
    Store --> Order
    Order --> LineItem
    Order --> Customer
    Order --> Discount
```

---

## 3. Supported Shopify Domain Objects & Ingestion Strategy

| Domain Entity | Primary Ingestion Protocol | Secondary Sync Trigger | Caching & Indexing Strategy |
| :--- | :--- | :--- | :--- |
| **Products & Variants** | GraphQL Bulk Operations (JSONL) | Webhook `products/update` | Vector Embedded in `pgvector` for `@product` search |
| **Orders** | Incremental Delta GraphQL Query | Webhook `orders/create` | Partitioned Relational Table + Aggregated Daily ROAS |
| **Customers** | GraphQL Bulk Operations (JSONL) | Webhook `customers/update` | Indexed for LTV, AOV, and Cohort Payback Analysis |
| **Inventory Levels** | Real-time GraphQL Query | Webhook `inventory_levels/connect` | Redis Cache with 60-second TTL |
| **Discounts & Promos** | GraphQL Query | Webhook `discounts/update` | Relational Entity Lookup |
| **Store Analytics** | Shopify Analytics GraphQL API | Scheduled Daily Cron Job | Aggregated E-Com Metrics Scorecard |

---

## 4. GraphQL Query Cost & Leaky-Bucket Rate Limiting

Shopify GraphQL API enforces a query cost threshold (typically 100 points/second per store).

```mermaid
sequenceDiagram
    autonumber
    participant Conn as Shopify Connector
    participant Bucket as Redis Rate Limit Bucket
    participant Graph as Shopify GraphQL API

    Conn->>Bucket: Request Query Execution Cost (e.g. 35 Points)
    Bucket-->>Conn: Quota Available (Current Budget: 80 Points)
    Conn->>Graph: POST /admin/api/2024-07/graphql.json
    Graph-->>Conn: 200 OK (Response Data + Extensions: { cost: { throttleStatus } })
    Conn->>Bucket: Update Budget from `throttleStatus.currentlyAvailable`
```

---

## 5. Bulk Operations API for Large Store Onboarding
When a merchant connects a store containing > 5,000 products or > 100,000 historical orders, standard paginated GraphQL queries exceed execution windows.

- **Bulk Execution Flow**:
  1. Submit `mutation { bulkOperationRunQuery(query: "...") }` to Shopify.
  2. Shopify asynchronously generates a JSONL data export file in Object Storage.
  3. Webhook `bulk_operations/finish` notifies METAOS.
  4. Distributed background worker downloads JSONL stream, parses entities in chunks of 1,000 records, and batch-inserts into PostgreSQL.

---

## 6. References to Related Documents
- [08_CONNECTOR_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/08_CONNECTOR_ENGINE.md)
- [09_META_CONNECTOR.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/09_META_CONNECTOR.md)
- [12_SYNCHRONIZATION_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/12_SYNCHRONIZATION_ENGINE.md)
