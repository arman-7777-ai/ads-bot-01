# METAOS Master System Architecture Specification: Product & Campaign Context Engine

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-25-PRODUCT-CAMPAIGN-CONTEXT`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Entity Context Resolution & Synthesis Architecture Standard  

---

## 1. Executive Summary
The Product & Campaign Context Engine (`@metaos/context-engine/entities`) resolves entity mentions (`@product:[sku]`, `#campaign:[id]`) into real-time context payloads for AI reasoning. It bridges Shopify product data (COGS, inventory counts, variant pricing) with Meta Ads performance metrics (ROAS, CPA, CTR, ad fatigue) to construct a cross-channel context block.

---

## 2. Cross-Domain Context Synthesis Blueprint

```mermaid
graph LR
    EntityMention[Parsed Mention: @product:SKU-8812 & #campaign:4412] --> Resolver[Context Resolver Engine]

    subgraph Shopify Data Store
        ProdData[Product: Running Shoes, Price: $120, COGS: $35, Stock: 140]
    end

    subgraph Meta Ads Data Store
        AdData[Campaign #4412: Spend: $4,200, ROAS: 2.85, CPA: $42.10, CTR: 1.8%]
    end

    Resolver --> ProdData
    Resolver --> AdData

    ProdData --> Synthesizer[Cross-Domain Context Synthesizer]
    AdData --> Synthesizer

    Synthesizer --> ContextBlock[Unified Context Payload - Calculated Net Margin: 42.5%]
```

---

## 3. Unified Entity Context Payload Structure

```json
{
  "entity_context": {
    "product": {
      "sku": "SKU-8812",
      "title": "Pro Runner Shoes",
      "retail_price": 120.00,
      "cogs": 35.00,
      "available_inventory": 140,
      "gross_margin_pct": 70.83
    },
    "meta_campaign": {
      "campaign_id": "4412",
      "name": "BOF_Retargeting_Conversions",
      "daily_budget": 500.00,
      "spend_14d": 4200.00,
      "roas_14d": 2.85,
      "cpa_14d": 42.10,
      "ctr_14d": 1.84
    },
    "synthesized_metrics": {
      "net_contribution_margin_usd": 42.90,
      "break_even_roas": 1.41,
      "roas_health": "EXCELLENT",
      "inventory_runway_days": 18
    }
  }
}
```

---

## 4. References to Related Documents
- [24_CONTEXT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/24_CONTEXT_SYSTEM.md)
- [28_ENTITY_REFERENCE_AND_MENTION_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/28_ENTITY_REFERENCE_AND_MENTION_SYSTEM.md)
