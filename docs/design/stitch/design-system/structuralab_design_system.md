---
name: "StructuraLab Precision System"
description: "A high-density, dark-first scientific simulation and adaptive learning design system built on deep navy tonal surfaces, cyan-blue primary actions, violet AI interpretation accents, and tabular technical typography."
---

## Overview

StructuraLab is a scientific experimentation, numerical simulation, and adaptive learning platform designed for university students, engineers, educators, and researchers. The visual language draws from professional CAE/CAD workspaces, finite-element post-processors, and modern research instruments: disciplined, dense without clutter, and uncompromisingly legible.

The default polarity is **deep navy dark mode** (`#0B1326` canvas, `#131B2E` and `#171F33` panels) to reduce eye strain during extended modeling and chart inspection, paired with a complete **light mode** (`#FAF8FF` canvas, `#FFFFFF` and `#F2F3FF` panels) for classroom projection and print-ready inspection.

Visual hierarchy relies on tonal surface stepping and crisp 1px hairlines rather than heavy drop shadows or decorative gradients. Every semantic hue carries strict domain meaning: **Cyan/Blue** for primary engineering actions, **Violet** exclusively for AI Tutor interpretation (never presented as the solver), **Orange** for physical loads and warnings, **Green** for validated solver convergence, and **Red** for instability, insufficient supports, or numerical errors.

## Colors

StructuraLab separates interface polarity (`light:` and `dark:`) from domain-invariant status indicators. Never use color alone to convey simulation status; always pair status hues with an icon, badge label, or unit-bearing readout.

- **Primary (Cyan / Blue):** Primary modeling actions, active viewport tools, solver execution triggers, and navigation selection.
- **Secondary (Violet):** Exclusively reserved for AI Tutor panels, contextual explanations, progressive hints, and AI-assisted interpretation—visually separating AI commentary from deterministic solver outputs.
- **Tertiary (Orange):** Physical loads (point loads, distributed loads, moments), boundary condition highlights, and non-fatal solver warnings.
- **Success (Green):** Validated solver convergence, equilibrium checks, and verified experimental results.
- **Error (Red):** Unstable models, insufficient supports, numerical convergence failures, and invalid parameter inputs.

```yaml
colors:
  light:
    primary: "#006194"
    on-primary: "#FFFFFF"
    primary-container: "#007BB9"
    on-primary-container: "#FDFCFF"
    secondary: "#6B38D4"
    on-secondary: "#FFFFFF"
    secondary-container: "#8455EF"
    on-secondary-container: "#FFFBFF"
    tertiary: "#994100"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#C05400"
    on-tertiary-container: "#FFFBFF"
    success: "#0D7A48"
    on-success: "#FFFFFF"
    success-container: "#D1FAE5"
    on-success-container: "#064E3B"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF8FF"
    on-background: "#131B2E"
    surface: "#FAF8FF"
    surface-dim: "#D2D9F4"
    surface-bright: "#FAF8FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F2F3FF"
    surface-container: "#EAEDFF"
    surface-container-high: "#E2E7FF"
    surface-container-highest: "#DAE2FD"
    on-surface: "#131B2E"
    surface-variant: "#DBE3EE"
    on-surface-variant: "#3F4850"
    outline: "#707881"
    outline-variant: "#BFC7D2"
    inverse-surface: "#283044"
    inverse-on-surface: "#EEF0FF"
    inverse-primary: "#93CCFF"
  dark:
    primary: "#93CCFF"
    on-primary: "#003351"
    primary-container: "#0284C7"
    on-primary-container: "#131313"
    secondary: "#D0BCFF"
    on-secondary: "#3C0091"
    secondary-container: "#571BC1"
    on-secondary-container: "#E9DDFF"
    tertiary: "#FFB690"
    on-tertiary: "#552100"
    tertiary-container: "#C45600"
    on-tertiary-container: "#060606"
    success: "#6EE7B7"
    on-success: "#003822"
    success-container: "#065F46"
    on-success-container: "#D1FAE5"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0B1326"
    on-background: "#DAE2FD"
    surface: "#0B1326"
    surface-dim: "#060E20"
    surface-bright: "#31394D"
    surface-container-lowest: "#060E20"
    surface-container-low: "#131B2E"
    surface-container: "#171F33"
    surface-container-high: "#222A3D"
    surface-container-highest: "#2D3449"
    on-surface: "#DAE2FD"
    surface-variant: "#3F4850"
    on-surface-variant: "#BFC7D2"
    outline: "#89929B"
    outline-variant: "#283044"
    inverse-surface: "#DAE2FD"
    inverse-on-surface: "#283044"
    inverse-primary: "#006398"
```

## Typography

StructuraLab pairs **Space Grotesk** for structural headings and laboratory titles, **Radio Canada Big** for high-legibility interface labels and explanations, and **Space Mono** for equations, numerical outputs, coordinates, units, and solver logs. All numerical readouts, table metrics, and coordinate axes must use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Radio Canada Big"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Space Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Space Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The platform uses a **desktop-first multi-panel workspace shell** (`min-h-screen` flex/grid) with a persistent 240px left navigation rail (collapsible to icon rail or drawer on smaller viewports), a 56px top context bar, and a 12-column fluid main content grid. Dense laboratory viewports subdivide into tool palette, interactive 2D/3D canvas, property inspector, and bottom/side results dock.

Spacing follows a strict **4px base unit** (`4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`). Internal component padding stays within `4px–16px`, while section and panel gaps use `16px–24px`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

StructuraLab uses **tonal surface layering** paired with **1px crisp low-contrast outlines** (`outline-variant`) instead of heavy shadows or glassmorphism.
- Base canvas sits on `surface` (`#0B1326` dark / `#FAF8FF` light).
- Primary navigation, sidebars, and docked panels sit on `surface-container-low` (`#131B2E` dark / `#F2F3FF` light).
- Interactive cards, parameter groups, and data tables sit on `surface-container` (`#171F33` dark / `#EAEDFF` light).
- Active toolbars, hover states, and elevated popovers step to `surface-container-high` (`#222A3D` dark / `#E2E7FF` light).
- 2D/3D simulation viewports sit on `surface-container-lowest` (`#060E20` dark / `#FFFFFF` light) to maximize contrast for vector diagrams, meshes, and plots.

## Shapes

Corner radii are restrained and technical, avoiding overly pill-shaped containers except for status badges and compact filter chips.

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, deterministic, and understated. Interactive controls respond immediately; drawers and inspector panels enter smoothly without bounce.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 140ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Precise, objective, and collegial—written like a senior research engineer. Avoid hype, marketing buzzwords, or conversational filler.
- **Capitalization:** Sentence case for all headings, navigation items, button labels, and table headers.
- **Scientific Integrity:** Clearly distinguish **Illustrative Sample Data** from **Validated Solver Output**. Always display units (`kN`, `MPa`, `mm`, `m³/s`, `rad/s`), coordinate frames, and model assumptions alongside numerical values.
- **Action Labels:** Use explicit verb-object labels (`Run Solver`, `Open Structural Lab`, `Compare Experiments`, `Ask AI Tutor`).
- **AI Framing:** AI Tutor outputs are labeled as **AI Interpretation** and cite the verified solver state or reference document they explain.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
