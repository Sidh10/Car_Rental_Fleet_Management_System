# Design System Strategy: Fleet Intelligence System

This document defines the exact design system, color palette, typography, layout, and component specifications extracted from the Stitch MCP for the Car Rental Fleet Management Simulator project.

---

## 1. Overview & Creative North Star
The design system is engineered for high-utility enterprise environments where data density and clarity are paramount. The brand personality is authoritative, reliable, and precise, functioning as a "mission control" for fleet operations.

The visual style follows a **Modern Corporate** aesthetic. It prioritizes a flat architecture to reduce cognitive load but utilizes subtle depth and high-contrast borders to define functional zones. The interface is characterized by a "Sidebar-Heavy" layout, where the dark navigational core provides a grounding anchor for the vibrant, data-rich main stage.

---

## 2. Color Strategy & Tonal Depth

The palette is rooted in a professional **Dark Navy (#0F172A)** used for primary navigation and branding elements, providing a high-contrast backdrop for white text and icons.

The main canvas uses a **Light Gray (#F8FAFC)** to minimize eye strain during long sessions. Status-driven accents are functional rather than decorative:
- **Emerald (#10B981)**: Indicates "Available" or "Optimal" status.
- **Amber (#F59E0B)**: Indicates "Rented" or "Warning" status.
- **Rose (#F43F5E)**: Indicates "Maintenance" or "Critical" status.

Neutral grays are used for borders (`#E2E8F0`) and secondary text (`#64748B`) to maintain a clean hierarchy.

### Exact Material design tokens
```yaml
name: Fleet Intelligence System
colors:
  surface: '#fcf8fa'
  surface-dim: '#dcd9db'
  surface-bright: '#fcf8fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3f5'
  surface-container: '#f0edef'
  surface-container-high: '#eae7e9'
  surface-container-highest: '#e4e2e4'
  on-surface: '#1b1b1d'
  on-surface-variant: '#45464d'
  inverse-surface: '#303032'
  inverse-on-surface: '#f3f0f2'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#0f172a'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839b'
  inverse-primary: '#bec6e0'
  secondary: '#10b981'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#f59e0b'
  on-tertiary: '#ffffff'
  tertiary-container: '#2a1700'
  on-tertiary-container: '#b87500'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#fcf8fa'
  on-background: '#1b1b1d'
  surface-variant: '#e4e2e4'
```

---

## 3. Typography: Editorial Authority

The typography system uses **Inter** for all UI elements to ensure maximum legibility across varying pixel densities. For the terminal-style log windows, **JetBrains Mono** is employed to provide clear character distinction for VINs, coordinates, and system timestamps.

### Typography Specifications
```yaml
typography:
  display:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  mono-code:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
```

*Scale adjustments:*
- On mobile devices, `display` and `headline-lg` should scale down by 15% to maintain screen real estate.
- Use `label-sm` for table headers and sidebar categories to create a clear structural distinction from interactive content.

---

## 4. Layout & Spacing

The layout uses a **Fixed-Fluid** hybrid model. A fixed-width sidebar (280px) houses the primary navigation, while the main content area utilizes a 12-column fluid grid.

**Breakpoints:**
- **Desktop (1440px+)**: 12 columns, 32px margins.
- **Tablet (768px - 1439px)**: 8 columns, 24px margins. Sidebar collapses to an icon-only rail (72px).
- **Mobile (Up to 767px)**: 4 columns, 16px margins. Sidebar transitions to an off-canvas drawer.

### Spacing Scale
Spacing follows an 8px geometric scale (`4`, `8`, `16`, `24`, `32`, `48`, `64`) to ensure mathematical harmony across all components.
```yaml
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  sidebar_width: 280px
  container_padding: 32px
  gutter: 24px
  card_padding: 20px
```

---

## 5. Elevation, Depth & Shapes

Depth is communicated through **Tonal Layering** and **Micro-Shadows**.
- **Level 0 (Background)**: `#fcf8fa` (The base canvas).
- **Level 1 (Cards/Tables)**: White (`#FFFFFF`) with a 1px solid border (`#E2E8F0`).
- **Level 2 (Interactive/Hover)**: White with a subtle ambient shadow (`Y: 4px, Blur: 6px, Opacity: 0.05, Color: #0F172A`).
- **Level 3 (Modals/Popovers)**: White with a focused shadow (`Y: 10px, Blur: 20px, Opacity: 0.1`).

*The sidebar does not use shadows; it relies on its dark fill to establish its position at the bottom of the visual stack (Level -1).*

### Corner Radii (Shapes)
The design system uses a **Soft (Level 1)** rounding logic.
- **Standard UI (Inputs, Buttons, Chips)**: 0.25rem (4px) corner radius to maintain a professional, sharp-edged feel.
- **Containers (Cards, Tables)**: 0.5rem (8px) corner radius to distinguish major layout sections.
- **Status Indicators**: Circular (full-round) for small availability dots, but 4px radius for status badges.
- **Terminal Windows**: Strict 4px radius to align with the technical nature of the content.

---

## 6. Component Specifications

- **Sidebar**: High-contrast dark background. Active states use a left-aligned 4px Emerald border and a subtle white opacity (10%) highlight.
- **KPI Cards**: White background, 8px radius. Features a large `headline-lg` value and a small `label-sm` trend indicator (up/down).
- **Data Tables**: Flat header with a light gray fill (`#F1F5F9`). Rows have a 1px bottom border (`#E2E8F0`). Hover states use a very light tint (`#F8FAFC`).
- **Terminal Logs**: A specialized component with a dark slate background (`#020617`) and monospace green or white text. Minimal padding (12px) to maximize content.
- **Buttons**:
  - *Primary*: Navy background, white text.
  - *Success/Warning/Danger*: Used sparingly for destructive or status-changing actions.
- **Input Fields**: 1px border (`#CBD5E1`). On focus, the border changes to Navy (`#0F172A`) with a 2px soft outer glow.
- **Chips/Badges**: Low-saturation backgrounds with high-saturation text for readability (e.g., Light Emerald background with Dark Emerald text).
