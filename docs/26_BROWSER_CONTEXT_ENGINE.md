# METAOS Master System Architecture Specification: Browser Context Engine

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-26-BROWSER-CONTEXT`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Headless Visual Auditing & Web Inspection Architecture Standard  

---

## 1. Executive Summary
The Browser Context Engine (`@metaos/browser-context`) provides automated, headless web browsing and visual inspection capabilities for METAOS. Utilizing headless browser automation pools (Playwright / Puppeteer), the engine audits merchant landing pages, inspects ad destination URLs, extracts visual elements, verifies promotional promo code consistency, checks page load speed, and captures screenshots for multimodal AI analysis.

---

## 2. Headless Browsing & Auditing Architecture

```mermaid
graph TD
    AuditRequest[Audit Trigger: Inspect Destination URL for Ad #441] --> PoolManager[Headless Browser Pool Manager]
    PoolManager --> BrowserInstance[Playwright Headless Chromium Instance]

    BrowserInstance --> LoadPage[Navigate to Destination Landing Page]
    LoadPage --> InspectDOM[Extract DOM, Headings & Promo Text]
    LoadPage --> CaptureScreenshot[Capture Full-Page Visual Screenshot]
    LoadPage --> InspectNetwork[Analyze Network Latency & Load Time]

    InspectDOM --> MultimodalEngine[Multimodal Visual Analysis Engine]
    CaptureScreenshot --> MultimodalEngine
    InspectNetwork --> AuditReport[Landing Page Audit Scorecard]
```

---

## 3. Core Inspection Capabilities & Security Limits

1. **Promo Code Consistency Check**: Matches discount codes advertised in Meta Ad Creative copy against visible text elements on the destination landing page.
2. **Page Load Speed Audit**: Measures First Contentful Paint (FCP) and Largest Contentful Paint (LCP). If LCP > 3.5s, flags a high bounce-rate risk to the Media Buyer Agent.
3. **Sandboxed Execution**: Headless instances run in isolated, disposable Docker containers with strict egress network policies preventing access to internal private IPs (`10.0.0.0/8`, `192.168.0.0/16`).

---

## 4. References to Related Documents
- [27_MULTIMODAL_INTELLIGENCE_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/27_MULTIMODAL_INTELLIGENCE_ENGINE.md)
- [30_FILE_PROCESSING.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/30_FILE_PROCESSING.md)
