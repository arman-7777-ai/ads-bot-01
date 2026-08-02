# METAOS Master System Architecture Specification: Plugin & Extension System

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-45-PLUGIN-SYSTEM`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Enterprise Plugin, Extension & Marketplace Architecture Standard  

---

## 1. Executive Summary
The Plugin & Extension System (`@metaos/plugin-engine`) makes METAOS fully extensible. It defines sandboxed plugin extension points allowing third-party developers and enterprise teams to introduce custom platform connectors, specialized sub-agents, custom tool definitions, workflow templates, prompt packages, and knowledge processors without modifying core system source code.

---

## 2. Plugin Architecture & Sandboxed Lifecycle

```mermaid
graph TD
    subgraph Core METAOS Kernel
        PluginManager[Plugin Manager Service]
        ExtensionRegistry[Extension Point Registry]
        SandboxRunner[Isolated VM / Worker Sandbox Runner]
    end

    subgraph Plugin Extension Packages
        CustomConnector[Third-Party Connector Plugin (e.g. Hyros / Triple Whale)]
        CustomAgent[Specialized Sub-Agent Plugin (e.g. CRO Specialist Agent)]
        CustomWorkflow[Custom Workflow Template Plugin]
    end

    PluginManager --> ExtensionRegistry
    ExtensionRegistry --> SandboxRunner
    SandboxRunner --> CustomConnector
    SandboxRunner --> CustomAgent
    SandboxRunner --> CustomWorkflow
```

---

## 3. Extension Point Classification

1. **Connector Extension Point**: Exposes custom API integration adapters implementing `IBaseConnector`.
2. **Tool Extension Point**: Registers new sub-agent tools (e.g. custom Google Sheet exporter, SMS trigger).
3. **Agent Extension Point**: Registers domain-specific sub-agents into the Supervisor Orchestrator.
4. **Workflow Template Extension Point**: Registers declarative XState state-machine templates.

---

## 4. Security, Sandboxing & Capability Scopes
- **V8 Isolated VM Sandbox**: Third-party plugin code runs in isolated Node.js worker threads or V8 Isolates with strict memory (128MB) and CPU time (500ms) caps.
- **Explicit Permission Scopes**: Plugins must declare requested capabilities (`network:egress`, `storage:read`) in `plugin.manifest.json`. Access to tenant DB keys or user sessions is strictly blocked.

---

## 5. References to Related Documents
- [08_CONNECTOR_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/08_CONNECTOR_ENGINE.md)
- [14_AGENT_SYSTEM.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/14_AGENT_SYSTEM.md)
- [31_WORKFLOW_ENGINE_AND_TEMPLATES.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/31_WORKFLOW_ENGINE_AND_TEMPLATES.md)
