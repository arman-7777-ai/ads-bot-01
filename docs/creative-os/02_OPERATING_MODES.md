# Creative OS — Operating Modes Architecture

**Document ID**: `docs/creative-os/02_OPERATING_MODES.md`  
**Classification**: Frontend Architecture Specification  
**Status**: Approved Official Blueprint  

---

## 1. Operating Mode Concept & Strategy

METAOS features a **Dual Operating Mode Architecture**. Rather than separating features into distinct applications or standalone dashboards, the application supports two native operating environments:

1. **METAOS Mode**: Business Command Center for campaign management, financial analytics, Shopify ecommerce metrics, Meta ad account scaling, workflow automation, and executive reporting.
2. **Creative OS Mode**: Autonomous Creative Studio for product intelligence, trend research, storyboarding, frame-by-frame video editing, captioning, quality inspection, and ad creative publishing.

---

## 2. Mode Specifications & Design System

```
┌───────────────────────────────────────┬───────────────────────────────────────┐
│ PROPERTY                              │ METAOS MODE                           │ CREATIVE OS MODE                      │
├───────────────────────────────────────┼───────────────────────────────────────┼───────────────────────────────────────┤
│ Core Purpose                          │ Business Intelligence & Automation   │ Creative Production & Editing Studio  │
│ Primary Accent Color                  │ Warm Orange (`#F97316`)               │ Neon Cyan (`#00F0FF`)                 │
│ Secondary Accent Color                │ Amber Glow (`#F59E0B`)               │ Electric Blue (`#3B82F6`) / Ice Blue  │
│ Visual Aesthetic                      │ Professional Executive Dashboard      │ Dark Glassmorphism, Apple/Linear style│
│ Surface Panel Style                   │ Solid Dark Slate (`#18181B`)          │ Frosted Glass (`backdrop-blur-md`)    │
│ Primary Navigation                    │ • Dashboard                           │ • Projects                            │
│                                       │ • Campaigns                           │ • Research                            │
│                                       │ • Analytics                           │ • Assets                              │
│                                       │ • Meta Ads                            │ • Creative Memory                     │
│                                       │ • Shopify                             │ • Templates                           │
│                                       │ • Automation                          │ • Exports                             │
│                                       │ • Agents                              │ • Publishing                          │
│                                       │ • Settings                            │ • Settings                            │
└───────────────────────────────────────┴───────────────────────────────────────┴───────────────────────────────────────┘
```

---

## 3. Operating Mode Context & Switcher Architecture

### 3.1 State Context (`OperatingModeContext`)

Operating mode state is managed globally in `apps/web/app/workspace/operating-mode-context.tsx`:

```typescript
export type OperatingMode = 'METAOS' | 'CREATIVE_OS';

export interface IOperatingModeContext {
  mode: OperatingMode;
  setMode: (mode: OperatingMode) => void;
  toggleMode: () => void;
  isCreativeMode: boolean;
  themeTokens: {
    accentPrimary: string;
    accentGlow: string;
    bgFrosted: string;
    borderGlow: string;
  };
}
```

### 3.2 Seamless Mode Switcher Component

The workspace header renders an interactive mode switcher toggle bar (`METAOS` ⇄ `Creative OS`):

```tsx
export function OperatingModeSwitcher() {
  const { mode, setMode } = useOperatingMode();

  return (
    <div className="relative flex items-center p-1 rounded-full bg-zinc-900/80 border border-zinc-800 backdrop-blur-md">
      <button
        onClick={() => setMode('METAOS')}
        className={`relative px-4 py-1.5 text-xs font-semibold rounded-full transition-all duration-300 ${
          mode === 'METAOS' ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
        }`}
      >
        {mode === 'METAOS' && (
          <motion.div
            layoutId="modeIndicator"
            className="absolute inset-0 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full shadow-lg shadow-orange-500/20"
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
          />
        )}
        <span className="relative z-10 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5" />
          METAOS Mode
        </span>
      </button>

      <button
        onClick={() => setMode('CREATIVE_OS')}
        className={`relative px-4 py-1.5 text-xs font-semibold rounded-full transition-all duration-300 ${
          mode === 'CREATIVE_OS' ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
        }`}
      >
        {mode === 'CREATIVE_OS' && (
          <motion.div
            layoutId="modeIndicator"
            className="absolute inset-0 bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 rounded-full shadow-lg shadow-cyan-500/30"
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
          />
        )}
        <span className="relative z-10 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          Creative OS
        </span>
      </button>
    </div>
  );
}
```

### 3.3 Preserved State Across Mode Switching

Switching modes **never reloads the page**, **never resets Clerk authentication**, and **never clears workspace memory**:
- User session & organization context (`ITenantContext`) remain active.
- Chat histories and active conversation threads persist seamlessly.
- Active project context and memory vector stores stay linked.
- Local storage and user settings store store the active mode choice for session recovery.
