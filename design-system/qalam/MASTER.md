# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** QALAM
**Generated:** 2026-12-14 21:32:05
**Category:** News/Media Platform
**Token files:** `tokens.json` (W3C Design Tokens Community Group JSON).
**CSS variables:** `tokens.css` (`:root` custom properties).
Token files are master-level only; `--page` overrides do not emit tokens.
**Design Dials:** Variance 6/10 (Balanced / Modern) | Motion 3/10 (Subtle) | Density 4/10 (Standard)

---

## Global Rules

### Color Palette

| Role | Hex | CSS Variable |
|------|-----|--------------|
| Primary | `#DC2626` | `--color-primary` |
| On Primary | `#FFFFFF` | `--color-on-primary` |
| Secondary | `#EF4444` | `--color-secondary` |
| On Secondary | `#000000` | `--color-on-secondary` |
| Accent/CTA | `#1E40AF` | `--color-accent` |
| On Accent/CTA | `#FFFFFF` | `--color-on-accent` |
| Background | `#FEF2F2` | `--color-background` |
| Foreground | `#450A0A` | `--color-foreground` |
| Card | `#FFFFFF` | `--color-card` |
| Card Foreground | `#450A0A` | `--color-card-foreground` |
| Muted | `#F0EDF1` | `--color-muted` |
| Muted Foreground | `#475569` | `--color-muted-foreground` |
| Border | `#FECACA` | `--color-border` |
| Destructive | `#DC2626` | `--color-destructive` |
| On Destructive | `#FFFFFF` | `--color-on-destructive` |
| Ring | `#DC2626` | `--color-ring` |

**Color Notes:** Breaking red + link blue

### Typography

- **Heading Font:** Newsreader
- **Body Font:** Roboto
- **Mood:** news, editorial, journalism, trustworthy, readable, informative
- **Google Fonts:** [Newsreader + Roboto](https://fonts.googleapis.com/css2?family=Newsreader:wght@400;500;600;700&family=Roboto:wght@300;400;500;700&display=swap)

**CSS Import:**
```css
@import url('https://fonts.googleapis.com/css2?family=Newsreader:wght@400;500;600;700&family=Roboto:wght@300;400;500;700&display=swap');
```

### Spacing Variables

*Density: 4/10 — Standard*

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | `4px` / `0.25rem` | Tight gaps |
| `--space-sm` | `8px` / `0.5rem` | Icon gaps, inline spacing |
| `--space-md` | `16px` / `1rem` | Standard padding |
| `--space-lg` | `24px` / `1.5rem` | Section padding |
| `--space-xl` | `32px` / `2rem` | Large gaps |
| `--space-2xl` | `48px` / `3rem` | Section margins |
| `--space-3xl` | `64px` / `4rem` | Hero padding |

### Shadow Depths

| Level | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` | Subtle lift |
| `--shadow-md` | `0 4px 6px rgba(0,0,0,0.1)` | Cards, buttons |
| `--shadow-lg` | `0 10px 15px rgba(0,0,0,0.1)` | Modals, dropdowns |
| `--shadow-xl` | `0 20px 25px rgba(0,0,0,0.15)` | Hero images, featured cards |

---

## Component Specs

### Buttons

```css
/* Primary Button */
.btn-primary {
  background: #1E40AF;
  color: #FFFFFF;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}

.btn-primary:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

/* Secondary Button */
.btn-secondary {
  background: transparent;
  color: #450A0A;
  border: 2px solid #DC2626;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}
```

### Cards

```css
.card {
  background: #FEF2F2;
  border-radius: 12px;
  padding: 24px;
  box-shadow: var(--shadow-md);
  transition: all 200ms ease;
  cursor: pointer;
}

.card:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-2px);
}
```

### Inputs

```css
.input {
  padding: 12px 16px;
  border: 1px solid #E2E8F0;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 200ms ease;
}

.input:focus {
  border-color: #DC2626;
  outline: none;
  box-shadow: 0 0 0 3px #DC262620;
}
```

### Modals

```css
.modal-overlay {
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
}

.modal {
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: var(--shadow-xl);
  max-width: 500px;
  width: 90%;
}
```

---

## Style Guidelines

**Style:** Minimalism & Swiss Style

**Keywords:** Clean, simple, spacious, functional, white space, high contrast, geometric, sans-serif, grid-based, essential

**Best For:** Enterprise apps, dashboards, documentation sites, SaaS platforms, professional tools

**Key Effects:** Subtle hover (200-250ms), smooth transitions, sharp shadows if any, clear type hierarchy, fast loading

### Page Pattern

**Pattern Name:** Hero-Centric Design

- **Conversion Strategy:** One primary CTA. Let the hero dominate the initial viewport without hiding the next content cue. Use a static hero and non-pulsing CTA when reduced motion is requested; provide video controls. Pause hero media offscreen/hidden and keep the final hero message and CTA static under reduced motion.
- **CTA Placement:** Hero dominant (center/bottom) + Sticky nav CTA
- **Section Order:** Full-bleed Hero (headline + visual) > Single value prop strip > Key benefit or proof > Primary CTA

---

## Motion

**Scroll Reveal** (Subtle) — Trigger: scroll (viewport enter) | Duration: 300-400ms | Easing: `power1.out`

```js
gsap.from(el, { opacity: 0, y: 12, duration: 0.35, ease: 'power1.out', scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none reverse' } });
```

**Framework notes:** Requires the ScrollTrigger plugin registered once via gsap.registerPlugin(ScrollTrigger); Use matchMedia('(prefers-reduced-motion: reduce)') to skip non-essential motion and render the final state immediately

- ✅ Keep the y offset small (8-16px) so it reads as a fade, not a slide
- ❌ Don't reveal below-the-fold content needed for SEO/crawlers as invisible-by-default without a no-JS fallback
- ⚡ toggleActions 'play none none reverse' avoids re-triggering on every scroll direction change

---

## Anti-Patterns (Do NOT Use)

- ❌ Cluttered layout
- ❌ Slow loading

### Additional Forbidden Patterns

- ❌ **Emojis as icons** — Use SVG icons (Heroicons, Lucide, Simple Icons)
- ❌ **Missing cursor:pointer** — All clickable elements must have cursor:pointer
- ❌ **Layout-shifting hovers** — Avoid scale transforms that shift layout
- ❌ **Low contrast text** — Maintain 4.5:1 minimum contrast ratio
- ❌ **Instant state changes** — Always use transitions (150-300ms)
- ❌ **Invisible focus states** — Focus states must be visible for a11y

---

## Pre-Delivery Checklist

Before delivering any UI code, verify:

- [ ] No emojis used as icons (use SVG instead)
- [ ] All icons from consistent icon set (Heroicons/Lucide)
- [ ] `cursor-pointer` on all clickable elements
- [ ] Hover states with smooth transitions (150-300ms)
- [ ] Light mode: text contrast 4.5:1 minimum
- [ ] Focus states visible for keyboard navigation
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive: 375px, 768px, 1024px, 1440px
- [ ] No content hidden behind fixed navbars
- [ ] No horizontal scroll on mobile

---

## Adopted revisions for QALAM (frontend-design skill — two-pass review)

The generated palette above was reviewed against the brief (bilingual editorial
journal, Vocal-style layout, Arabic-first RTL). Revisions actually implemented:

- **Color (named tokens):** Ink `#141414` (text), Paper `#FFFFFF` (background),
  Soft `#F5F5F4` (section bands), Editorial Blue `#1D4ED8` (links/accents — the
  single accent), Slate `#475569` (muted foreground, taken from the generated
  system; passes 4.5:1 on white). Rejected: red-tinted background `#FEF2F2` and
  pink border `#FECACA` (generic template tint; clashes with photography).
- **Typography:** Serif display for headlines — **Newsreader** (English) and
  **Amiri** (Arabic, Naskh serif for a literary newspaper voice). Sans body/UI —
  **Inter** (English) and **Noto Kufi Arabic** (Arabic). Sentence-case labels,
  no all-caps eyebrows, no dot-joined meta strings, no trailing arrows on links.
- **Layout:** Editorial Grid / Magazine (UI-UX Pro Max style search, rtl_level:
  caveats → mirrored manually): masthead header, asymmetric intro, hairline
  story rows, large photography, drop cap on English article openings only
  (Arabic script must not be initial-letter split).
- **Motion:** dial 3/10 — one orchestrated load reveal only; no per-card hover
  lifts; `prefers-reduced-motion` disables animation.
- **UX floor (UI-UX Pro Max priorities 1–3):** contrast ≥ 4.5:1, visible focus
  rings, ≥44px touch targets on nav/buttons, lazy images with reserved aspect
  ratio, SVG icons only (no emoji).
- **Boldness budget:** spent on typography — the oversized serif masthead/intro
  headline. Everything else stays quiet black/white/blue.

## Revision after owner review (Dec 2026) — richer interface
Owner feedback: fonts approved, but the interface felt like a plain white notebook page. Applied a layered editorial redesign while keeping the approved type system:
- Paper background `#F3EFE7` with a subtle dot grid; white cards (`#FFFDF9`) with borders, shadows and hover lift.
- Navy masthead/footer (`#0A1120` → `#16263F`) with a gold rule (`#D97706`); gold primary actions in dark zones.
- Dark gradient hero with dot pattern and oversized ق/Q watermark; dark Special Reports panel; tinted Communities panel.
- Per-category accent system via `data-cat`: AI blue, Sports green, Politics violet, Economy amber, Opinion rose — chips, card top-borders and icon tiles follow the category color.
- Article pages: white header/content panels over the paper background, framed cover with ring + shadow, gradient quote block.

## Polish pass + hero 3D scene (Dec 2026, owner request)
- Navbar constrained to one line on all viewports (scrollable nav row, compact actions; pen CTA hidden on small screens).
- Hero benefit cards lightened (translucent, thinner borders, smaller gold tick chips) for better contrast on the dark hero.
- Thick black section rules replaced with 1px hairlines + short gold bars; calmer paper background retained.
- Top Stories rows aligned: fixed thumb size, 2-line clamps, byline pinned to bottom, category side-bar and ghost rank numbers (01–04).
- Interactive Three.js hero scene (`src/pages/[lang]/index.astro`): glossy navy fountain pen with gold nib/rings/clip resting on a ruled paper sheet (canvas texture, handwritten-rule strokes, ق watermark). PCF soft shadows, ACES tone mapping, pointer tilt (lerped), press-to-write dip, idle bob; `touch-action: pan-y` keeps page scroll. Lazy-loaded `three` chunk only on the homepage; pauses off-screen; static SVG fallback for reduced-motion / no-WebGL. Standalone preview embeds Three.js r147 UMD inline so it works offline.
- Motion robustness fix: stronger tilt amplitude + faster lerp, pointermove tracked over the whole scene wrap, static `three` import on the homepage (reliable in dev/build), and a CSS-transform fallback tilt when WebGL is unavailable (e.g. sandboxed preview iframes) so the scene always reacts.
