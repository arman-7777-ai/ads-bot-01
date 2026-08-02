# METAOS Master System Architecture Specification: AI Evaluation Engine

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-16-EVAL-ENGINE`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: AI Quality Verification & Benchmark Evaluation Standard  

---

## 1. Executive Summary
The AI Evaluation Engine (`@metaos/evaluation-engine`) provides continuous automated testing, quality scoring, prompt regression detection, and accuracy benchmarking across all sub-agent execution outputs in METAOS. Utilizing LLM-as-a-Judge methodologies, deterministic schema validators, and historical golden datasets, the Evaluation Engine ensures that ad budget recommendations, performance diagnoses, and creative copy generations maintain high precision before reaching users or external platforms.

---

## 2. Evaluation Pipeline & Scoring Blueprint

```mermaid
graph TD
    subgraph Agent Execution Stream
        AgentOutput[Raw Sub-Agent Execution Output]
        InputContext[Assembled Input Context & Prompt]
    end

    subgraph Evaluation Pipeline
        SchemaValidator[Stage 1: Deterministic Schema Validator]
        FaithfulnessJudge[Stage 2: LLM Faithfulness Judge]
        RelevanceJudge[Stage 3: Context Relevance Judge]
        SafetyJudge[Stage 4: Compliance & Policy Judge]
    end

    subgraph Golden Dataset & Benchmarks
        GoldenSuite[Golden Test Suite - 500+ E-Com Scenarios]
        RegressionDetector[Prompt Drift & Regression Analyzer]
    end

    subgraph Score Aggregation
        MetricCalculator[Evaluation Score Aggregator]
        EvaluationReport[Evaluation Result Scorecard]
    end

    AgentOutput --> SchemaValidator
    InputContext --> SchemaValidator
    SchemaValidator --> FaithfulnessJudge
    FaithfulnessJudge --> RelevanceJudge
    RelevanceJudge --> SafetyJudge

    SafetyJudge --> MetricCalculator
    GoldenSuite --> RegressionDetector
    RegressionDetector --> MetricCalculator
    MetricCalculator --> EvaluationReport
```

---

## 3. Core Evaluation Metrics & Standards

| Evaluation Metric | Target Standard | Evaluation Methodology | Action on Failure |
| :--- | :---: | :--- | :--- |
| **JSON Schema Adherence** | 100% | Deterministic Zod / Pydantic Validation | Reject & Re-prompt Agent |
| **Data Faithfulness** | > 95% | Grounding Check vs Input Shopify/Meta Context | Flag Potential Hallucination |
| **Context Relevance** | > 90% | Vector Cosine Distance to User Query | Prune Irrelevant Tokens |
| **Ad Policy Compliance** | 100% | Rule Engine Regex + Meta Ad Standards LLM Check | Block Execution Instantly |
| **ROAS Calculation Accuracy** | 100% | Deterministic Math Verification | Override LLM Calculation with Exact Formula |

---

## 4. Continuous Golden Benchmarking & Prompt Regression

1. **Golden Dataset Repository**: Maintained in `packages/evaluation-engine/benchmarks/golden-dataset.json`. Contains 500+ curated e-commerce and media buying scenarios with verified expert baseline answers.
2. **CI/CD Integration**: Every prompt revision submitted in `PROMPT_REGISTRY.md` automatically triggers a GitHub Action workflow executing the evaluation suite against the golden dataset. Any regression in composite score (> 2% drop) fails the CI build.

---

## 5. References to Related Documents
- [14_AGENT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/14_AGENT_SYSTEM.md)
- [17_AI_SCORING_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/17_AI_SCORING_ENGINE.md)
- [18_SELF_REFLECTION_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/18_SELF_REFLECTION_ENGINE.md)
