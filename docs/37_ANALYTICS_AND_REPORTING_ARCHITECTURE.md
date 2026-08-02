# METAOS Master System Architecture Specification: Analytics & Decision Support Architecture

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-37-ANALYTICS`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Analytics Engine, Decision Support & Attribution Standard  

---

## 1. Executive Summary
The Analytics & Reporting System (`apps/web/app/(dashboard)/analytics`) provides a decision-support platform for METAOS. Rather than presenting passive charts, the Analytics Engine correlates real-time Shopify e-commerce data (COGS, AOV, net contribution margin, inventory velocity) with Meta Ads metrics (ROAS, CPA, CTR, frequency, ad fatigue) to generate actionable insights, anomaly detection alerts, budget pacing forecasts, and predictive attribution scorecards.

---

## 2. Analytics Pipeline & Decision Support Architecture

```mermaid
graph TD
    subgraph Data Ingestion Feed
        ShopifyData[Shopify Ingestion: Orders, Revenue, COGS]
        MetaData[Meta Ads Ingestion: Spend, Clicks, Conversions]
    end

    subgraph Analytics & Attribution Engine
        BlendedCalculator[Blended ROAS & Contribution Margin Engine]
        AnomalyDetector[Anomaly Detection Engine - Z-Score Metrics]
        PacingForecaster[Budget Pacing & Inventory Runway Forecaster]
        AttributionMatcher[Post-Purchase Survey & Click Attributor]
    end

    subgraph Workspace UI Visualization
        ScorecardCard[Net Contribution Margin Scorecard Card]
        FatigueAlert[Ad Fatigue Anomaly Warning Card]
        ForecastWidget[Predictive Budget Runway Widget]
    end

    ShopifyData --> BlendedCalculator
    MetaData --> BlendedCalculator

    BlendedCalculator --> AnomalyDetector
    BlendedCalculator --> PacingForecaster
    BlendedCalculator --> AttributionMatcher

    AnomalyDetector --> FatigueAlert
    BlendedCalculator --> ScorecardCard
    PacingForecaster --> ForecastWidget
```

---

## 3. Core Decision Metrics & Formulations

### 3.1 Blended ROAS ($ROAS_{blended}$)
$$ROAS_{blended} = \frac{\text{Total Shopify Gross Revenue (USD)}}{\text{Total Meta Ad Spend (USD)}}$$

### 3.2 True Net Contribution Margin ($M_{net}$)
$$M_{net} = \text{Revenue} - \text{COGS} - \text{Ad Spend} - \text{Shipping/Payment Fees}$$

*If $M_{net} < 0$, the Anomaly Detection Engine fires a High-Priority Profit Drain Alert in the Workspace UI.*

---

## 4. Anomaly Detection & Predictive Attribution

1. **Z-Score Anomaly Detection**: Tracks hourly CPA and CTR. If current CPA deviates by $> 2.5\sigma$ from the 14-day rolling mean, an anomaly alert is dispatched.
2. **Export Engine**: Analytics views support background streaming export to Parquet, CSV, and JSON formats for external BI tooling (Looker, Tableau).

---

## 5. References to Related Documents
- [05_DATABASE_SCHEMA.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/05_DATABASE_SCHEMA.md)
- [17_AI_SCORING_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/17_AI_SCORING_ENGINE.md)
- [34_UI_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/34_UI_ARCHITECTURE.md)
