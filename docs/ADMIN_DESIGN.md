# Admin Design System & Architecture Guide

This document defines the visual tokens, layout guidelines, accessibility patterns, and component standards for the **BBA Easy Notes** administrative portal (`/admin`).

All styles are strictly scoped to `.admin-root` or admin-specific components to ensure complete isolation from public-facing pages, adhering to `frontend/docs/DESIGN_FREEZE.md`.

---

## 1. Brand & Color Tokens

### 1.1 Core Palette
The admin interface is built upon a refined executive navy theme with purposeful yellow accents:

| Token | Hex Value | CSS Variable | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Navy** | `#12264F` | `--admin-primary` | Primary buttons, headers, active tabs |
| **Deep Navy** | `#0E1E45` | `--admin-sidebar` | Sidebar navigation background, high-contrast dark surfaces |
| **Accent Yellow** | `#F5B82E` | `--admin-accent` | Active navigation indicator, primary CTAs, highlight badges |
| **Page Background** | `#F4F6FB` | `--admin-bg-page` | Admin root page background (canvas) |
| **Surface** | `#FFFFFF` | `--admin-bg-surface` | Cards, modals, drawers, input backgrounds |
| **Border Subtle** | `#E6EAF3` | `--admin-border-subtle` | Dividers, card borders, subtle gridlines |
| **Text Main** | `#101828` | `--admin-text-main` | High-contrast headings and primary text |
| **Text Subtle** | `#667085` | `--admin-text-subtle` | Subtitles, helper text, labels |

### 1.2 Semantic Metric Colors & Soft Tints
Each primary data domain uses a distinct semantic tint for badges, icon chips, and sparklines:

| Domain | Base Color | Tint Background | CSS Variable |
| :--- | :--- | :--- | :--- |
| **Subjects (Content)** | Blue `#2563EB` | `#EAF1FF` | `--admin-metric-blue` / `--admin-metric-blue-tint` |
| **Units (Success/Verified)** | Green `#0E9F6E` | `#E3F5EE` | `--admin-metric-green` / `--admin-metric-green-tint` |
| **Review & Moderation** | Orange `#D9780A` | `#FFF1E0` | `--admin-metric-orange` / `--admin-metric-orange-tint` |
| **Messages & Alerts** | Rose `#D6336C` | `#FDE9F0` | `--admin-metric-rose` / `--admin-metric-rose-tint` |
| **Visitors & Analytics** | Violet `#6D4AFF` | `#EFEBFF` | `--admin-metric-violet` / `--admin-metric-violet-tint` |

### 1.3 Radii & Elevation
- **Cards & Modals**: `14px` (`var(--admin-radius-card)`)
- **Controls & Inputs**: `10px` (`var(--admin-radius-input)`)
- **Pills & Badges**: Full rounded (`9999px`)
- **Base Shadow**: `0 1px 2px rgba(16, 24, 40, 0.04)` (`--admin-shadow-sm`)
- **Hover Elevation**: Card lifts `-2px` with a deeper diffused shadow (`0 8px 16px -4px rgba(16, 24, 40, 0.08)`).

---

## 2. Dark Mode Specification

Dark mode is fully supported with seamless zero-FOUC initialization via a synchronous pre-paint script in `src/app/admin/layout.js`. Preferences are stored in `localStorage` under `admin-theme` (`light`, `dark`, or `system`).

| Token | Light Theme | Dark Theme |
| :--- | :--- | :--- |
| Canvas Background | `#F4F6FB` | `#0B1220` |
| Card & Surface | `#FFFFFF` | `#121A2B` |
| Borders | `#E6EAF3` | `#1F2A44` |
| Primary Text | `#101828` | `#F8FAFC` |
| Secondary Text | `#667085` | `#94A3B8` |

---

## 3. Shell Architecture (`AdminShell.js`)

1. **Sidebar Navigation**:
   - Fixed width of `264px` in expanded state; collapses to `76px` with tooltip badges.
   - Smooth animated drawer on mobile viewports (< `1024px`).
   - Grouped sections: *Overview*, *Content*, *Inbox*, and *System*.
   - Active navigation item style: Soft translucent yellow background (`bg-[#F5B82E]/15`), white text, and a `3px` solid `#F5B82E` indicator bar on the left edge.
   - Header contains the real logo mark (`/bbaeasynoteslogo.png`), "BBA Easy Notes" wordmark, and an amber "ADMIN" badge.
2. **Top Navigation Bar**:
   - Sticky with subtle backdrop blur (`backdrop-blur-md`).
   - Dynamic breadcrumb trail with link navigation.
   - Command palette trigger (`Ctrl+K` / `Cmd+K`).
   - Live notification dropdown with unread messages and pending review item counters.
   - One-click Theme toggle (Light / Dark).
   - Administrator avatar menu ringed in yellow with fast links to Account, View Site, and Logout.

---

## 4. UI Components & Illustrations

### 4.1 Custom Inline Brand Illustrations (`AdminIllustrations.js`)
All illustrations are pure inline SVG components matching brand navy and yellow tokens. No external image CDNs, stock photos, or emojis are permitted:
- `EmptyChartIllustration`: Displayed in analytics charts when no traffic data has been recorded yet. Includes zero-axis baseline with a "Copy site link" action.
- `NoMessagesIllustration`: Clean letter envelope illustration for an empty message inbox.
- `AllCaughtUpIllustration`: Celebratory shield checkmark indicating zero items requiring moderation.
- `NoSubjectsIllustration`: Open book motif for empty subject catalog states.
- `AdminErrorIllustration`: Non-alarming warning octagon for network retry states.

### 4.2 Interactive Elements
- **StatCard**: Full non-truncated wrapping labels, smooth count-up cubic animation (auto-disabled under `prefers-reduced-motion`), trend comparison pills, and mini sparkline graphs.
- **AnalyticsAreaChart**: Monotone curved recharts area graph with linear gradients, custom dark/light tooltips, 7D/30D/90D range switching, and series toggles for Page Views and Visitors.
- **Settings Layout**: Left-hand vertical sub-menu with 2-column grouped sections, real live preview for the top announcement banner, and a floating sticky bottom bar (`Save` / `Discard`) whenever form inputs are modified.

---

## 5. Developer Guide: Building New Screens (Task X3)

When building new admin management screens in Task X3 (e.g. detailed subject editors, notice composers, or question paper uploaders), always separate the Next.js Server Page from the Client Interaction Component. The Server Page (`page.js`) runs in Next.js App Router, retrieves HTTP-only cookie headers via `getAdminCookieHeader()`, pre-fetches initial data using `adminApi.js`, and wraps the view in a `<Suspense fallback={<ScreenSkeleton />}>` boundary. All mutations must use the safe `adminApi.js` methods which never throw exceptions, sanitize status errors, and return normalized `{ data, error, status }` objects.

Client components should use the design tokens via Tailwind classes (`rounded-[var(--admin-radius-card)]`, `bg-[var(--admin-bg-surface)]`, `border-[var(--admin-border-subtle)]`). Form fields should be paired with `FormField`, `Input`, and `Switch` components, with client-side validation errors displayed inline. Always provide an explicit dirty state for destructive actions, optimistic toggle switches, and responsive table views using `DataTable` or card stacks on mobile devices.

### Starter Template for a New Admin Screen

```jsx
// src/app/admin/(protected)/example/page.js
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdminCookieHeader } from "@/lib/adminServer";
import { getAdminMe } from "@/lib/adminApi";
import Skeleton from "@/components/admin/ui/Skeleton";
import ExampleClient from "@/components/admin/ExampleClient";

export const metadata = {
  title: "Example Management | Admin | BBA Easy Notes",
};

function ScreenSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-96 rounded-[var(--admin-radius-card)]" />
    </div>
  );
}

async function ScreenContent() {
  const cookieHeader = await getAdminCookieHeader();
  const meRes = await getAdminMe({ cookieHeader, redirectOnAuthError: false });

  if (meRes.status === 401 || meRes.status === 403) {
    redirect("/admin/login");
  }

  return <ExampleClient />;
}

export default function ExamplePage() {
  return (
    <Suspense fallback={<ScreenSkeleton />}>
      <ScreenContent />
    </Suspense>
  );
}
```

```jsx
// src/components/admin/ExampleClient.js
"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { useToast } from "@/components/admin/Toast";
import Input from "@/components/admin/ui/Input";

export default function ExampleClient() {
  const toast = useToast();
  const [query, setQuery] = useState("");

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-[var(--admin-border-subtle)]">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight">
            Example Management
          </h1>
          <p className="text-xs sm:text-sm text-[var(--admin-text-subtle)] mt-1">
            Manage your resources with consistent admin tokens and typography.
          </p>
        </div>

        <button
          type="button"
          onClick={() => toast.success("Action triggered")}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[var(--admin-radius-input)] bg-[#F5B82E] hover:bg-[#e0a623] text-[#12264F] text-xs font-bold transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Item</span>
        </button>
      </div>

      {/* Main Surface Card */}
      <div className="rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] p-5 sm:p-6 shadow-[var(--admin-shadow-sm)]">
        <div className="relative max-w-sm mb-4">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search items..."
            className="pl-9"
          />
          <Search className="w-4 h-4 text-[var(--admin-text-subtle)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <div className="text-xs text-[var(--admin-text-subtle)]">
          Table or grid content goes here.
        </div>
      </div>
    </div>
  );
}
```
