# METAOS Master System Architecture Specification: AI Scoring Engine

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-17-SCORING-ENGINE`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Confidence Scoring, Metric Calculation & Ranking Standard  

---

## 1. Executive Summary
The AI Scoring Engine (`@metaos/evaluation-engine/scoring`) calculates quantitative confidence scores, ad fatigue indices, creative performance ratings, and campaign health metrics within METAOS. By synthesizing mathematical formulations with LLM reasoning evaluations, the Scoring Engine transforms raw data streams into objective numerical scores ($S \in [0, 100]$), enabling media buyers and automated sub-agents to prioritize interventions with statistical rigor.

---

## 2. Quantitative Scoring Formulations

### 2.1 Ad Fatigue Index ($S_{fatigue}$)
Quantifies creative decay based on Click-Through Rate (CTR) degradation, Frequency acceleration, and Cost Per Click (CPC) inflation over a 14-day sliding window:

$$S_{fatigue} = w_1 \times \left(1 - \frac{\text{CTR}_{current}}{\text{CTR}_{baseline}}\right) + w_2 \times \min\left(1, \frac{\text{Freq}_{current}}{4.0}\right) + w_3 \times \left(\frac{\text{CPC}_{current} - \text{CPC}_{baseline}}{\text{CPC}_{baseline}}\right)$$

*Where weights are set to $w_1 = 0.50$, $w_2 = 0.30$, $w_3 = 0.20$. Scores above 0.70 trigger Ad Fatigue Alerts in the Workspace UI.*

### 2.2 Composite Campaign Health Score ($S_{health}$)
Synthesizes Return on Ad Spend (ROAS), Customer Acquisition Payback, and Inventory Velocity:

$$S_{health} = \min\left(100, \frac{\text{ROAS}_{actual}}{\text{ROAS}_{target}} \times 50 + \frac{\text{Margin}_{net}}{0.40} \times 30 + \text{InventoryHealthScore} \times 20\right)$$

---

## 3. Confidence Score Thresholds & Operational Routing

```mermaid
graph TD
    ScoreCalc[Calculate Recommendation Confidence Score S] --> ThresholdCheck{Score Range Evaluation}

    ThresholdCheck -- "S >= 85 (High Confidence)" --> DirectAction[Route to Direct Execution / Quick-Approve UI]
    ThresholdCheck -- "60 <= S < 85 (Medium Confidence)" --> ModalAction[Require Explicit User Approval Card]
    ThresholdCheck -- "S < 60 (Low Confidence)" --> RejectAction[Reject Recommendation & Trigger Re-Analysis]
```

---

## 4. References to Related Documents
- [14_AGENT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/14_AGENT_SYSTEM.md)
- [16_AI_EVALUATION_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/16_AI_EVALUATION_ENGINE.md)
- [18_SELF_REFLECTION_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/18_SELF_REFLECTION_ENGINE.md)
