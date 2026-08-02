# METAOS Master System Architecture Specification: Notification & Alerting System

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-40-NOTIFICATIONS`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Multi-Channel Alerting & Notification Architecture Standard  

---

## 1. Executive Summary
The Notification & Alerting System (`@metaos/notifications`) manages real-time event alerts, campaign anomaly warnings, budget exhaustion notifications, human-in-the-loop (HITL) approval requests, and system health status updates across METAOS. Supporting multi-channel dispatch (In-App Toast & Drawer, WebSockets, Email, Slack, Discord, SMS), the engine provides per-user channel routing, notification preference management, and deduplication throttling.

---

## 2. Notification Dispatch Architecture

```mermaid
graph TD
    SystemEvent[Trigger Event: Ad Fatigue / HITL Approval / Anomaly] --> NotificationRouter[Notification Dispatch Router]
    
    NotificationRouter --> UserPrefs[User Notification Preferences Store]
    UserPrefs --> ChannelFilter{Channel Selection Filter}

    ChannelFilter -- "In-App WS" --> WSGateway[WebSocket Edge Server Gateway]
    ChannelFilter -- "Email" --> EmailAdapter[Email Adapter - Resend / SendGrid]
    ChannelFilter -- "Slack" --> SlackAdapter[Slack Webhook Adapter]
    ChannelFilter -- "Discord" --> DiscordAdapter[Discord Webhook Adapter]

    WSGateway --> InAppToast[Workspace UI Toast & Drawer]
```

---

## 3. Notification Severity Levels & Channels

| Severity Level | Example Trigger Scenario | Default Channels | Throttling Rules |
| :--- | :--- | :--- | :--- |
| **CRITICAL** | Ad Account Suspended, Budget Overrun, Kill-Switch | In-App, Email, Slack, SMS | No Throttle (Immediate) |
| **HIGH** | HITL Approval Required, Ad Fatigue Index > 0.70 | In-App, Slack, Email | Max 1 alert / 15 mins per campaign |
| **MEDIUM** | ROAS Goal Achieved, Inventory Low (<15 units) | In-App, Slack | Max 1 alert / 1 hour per SKU |
| **LOW** | Routine Sync Completed, Weekly Report Ready | In-App Drawer | Daily Digest Summary |

---

## 4. References to Related Documents
- [19_AI_SAFETY_AND_GUARDRAILS.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/19_AI_SAFETY_AND_GUARDRAILS.md)
- [34_UI_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/34_UI_ARCHITECTURE.md)
