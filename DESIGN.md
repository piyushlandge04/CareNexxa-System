---
version: 1.0
name: CareNexxa-Design-System
synthesized_from:
  - ../design-md/cal/DESIGN.md
  - ../design-md/stripe/DESIGN.md
  - ../design-md/vercel/DESIGN.md
description: >
  CareNexxa Hospital Management SaaS design system. Combines Cal.com's clean
  white-canvas scheduling SaaS clarity, in-card UI fragments, and dark anchor
  footer with Stripe's tabular financial precision and Vercel's crisp hairlines,
  paired with CareNexxa's medical teal accent.
---

# CareNexxa Design System (`DESIGN.md`)

## 1. Color Tokens
- **Canvas**: `#ffffff` (`--surface`), `#f8f9fa` (`--background` soft surface)
- **Ink**: `#111111` (`--secondary` headings/primary ink), `#374151` (`--text-main`), `#6b7280` (`--text-muted`)
- **Hairlines**: `#e5e7eb` (cards & dividers), `#f3f4f6` (subtle inner borders)
- **Brand Accent**: `#1abc9c` (`--primary`), `#0d9488` (`--primary-hover` accessible teal)
- **Dark Anchor Footer**: `#101010` surface, `#1a1a1a` elevated card, `#ffffff` / `#a1a1aa` text

## 2. Typography
- **Display & Brand**: `'Plus Jakarta Sans', 'Inter', sans-serif` — weight `700`, tight tracking (`-0.035em`)
- **Body & UI**: `'Inter', -apple-system, BlinkMacSystemFont, sans-serif` — weight `400` / `500` / `600`
- **Financial & IDs**: `font-variant-numeric: tabular-nums` on all INR (`₹`) amounts, totals, and KPI values

## 3. Elevation & Radius
- **Cards**: `12px` (`0.75rem`) to `16px` (`1rem`) radius, `1px solid #e5e7eb`, minimal ambient shadow
- **Buttons & Inputs**: `8px`–`10px` radius, `1px` crisp border, focus ring `2px solid #1abc9c`
- **Product Fragments**: Compact in-card UI previews (`#f8f9fa` surface, `1px solid #e5e7eb`) demonstrating patient IDs, IST visit slots, and INR (`₹`) billing lines directly on the landing page.
