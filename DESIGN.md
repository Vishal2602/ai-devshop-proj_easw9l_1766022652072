# Time Zoo - Design System

## Design Rationale

Time Zoo transforms mundane timers into a living ecosystem of creatures. The design follows a **"Soft Dusk Terrarium"** philosophy: the UI acts as a calm, neutral terrarium where colorful creatures come alive. We use warm evening tones (deep lavender, twilight blue) as the backdrop, allowing each creature's personality colors to pop without visual chaos. The rounded, organic shapes reinforce that this is a living space—not a dashboard. Users should feel like they're tending a cozy zoo at dusk, not managing a factory floor.

---

## Color Palette

### Core Palette

| Role | Name | Hex | Usage |
|------|------|-----|-------|
| **Primary** | Twilight Plum | `#6B5B7A` | Brand color, headers, key UI elements |
| **Secondary** | Soft Coral | `#E8A87C` | CTAs, warmth accents, highlights |
| **Background** | Dusk Canvas | `#1E1B2E` | Main app background (dark mode default) |
| **Surface** | Terrarium Glass | `#2A2640` | Cards, containers, elevated surfaces |
| **Surface Elevated** | Soft Smoke | `#363152` | Modals, dropdowns, hovered cards |
| **Text Primary** | Moonlight | `#F4F1F8` | Main readable text |
| **Text Secondary** | Muted Lavender | `#9E96B0` | Subtle labels, hints, timestamps |
| **Text Tertiary** | Faded Dusk | `#6B6580` | Disabled states, placeholders |
| **Accent** | Warm Glow | `#FFB86C` | Buttons, links, active states |
| **Border** | Glass Edge | `#3D3760` | Card borders, dividers |

### Semantic Colors

| Role | Name | Hex | Usage |
|------|------|-----|-------|
| **Success** | Sprout Green | `#7EC8A3` | Completed timers, streaks, wins |
| **Warning** | Soft Amber | `#F0C674` | Escalating reminders, nudges |
| **Error** | Gentle Rose | `#E88B8B` | Streak lost, timer abandoned |
| **Info** | Sky Mist | `#82B1D0` | Tooltips, helpful hints |

### Creature Accent Colors

Each creature has a signature color for its mood ring and card accents:

| Creature | Accent Color | Hex |
|----------|-------------|-----|
| **Focus Turtle** | Forest Sage | `#7A9E7E` |
| **Chef** | Paprika | `#D46A43` |
| **Washing Machine** | Bubbly Blue | `#6BA3D6` |
| **Boxer** | Knockout Red | `#D6555A` |
| **Study Owl** | Midnight Violet | `#8B7BB5` |
| **Life Goblin** | Goblin Gold | `#C9A84C` |

---

## Typography

### Font Families

- **Headings:** `Nunito` (700, 800)
- **Body:** `Nunito` (400, 500, 600)
- **Mono/Numbers:** `JetBrains Mono` (500) — for timer displays

*Why Nunito?* Its rounded terminals feel friendly and organic, matching our creature theme. It's highly legible at small sizes (important for stacked timer cards) while maintaining warmth.

### Type Scale

| Element | Size | Weight | Line Height | Letter Spacing |
|---------|------|--------|-------------|----------------|
| **Display** | 40px / 2.5rem | 800 | 1.1 | -0.02em |
| **H1** | 32px / 2rem | 700 | 1.2 | -0.01em |
| **H2** | 24px / 1.5rem | 700 | 1.25 | 0 |
| **H3** | 20px / 1.25rem | 600 | 1.3 | 0 |
| **H4** | 16px / 1rem | 600 | 1.4 | 0 |
| **Body Large** | 18px / 1.125rem | 400 | 1.6 | 0 |
| **Body** | 16px / 1rem | 400 | 1.5 | 0 |
| **Body Small** | 14px / 0.875rem | 400 | 1.5 | 0 |
| **Caption** | 12px / 0.75rem | 500 | 1.4 | 0.01em |
| **Timer Display** | 48px / 3rem | 500 | 1 | -0.02em |

---

## Spacing & Layout

### Spacing Scale

Based on 4px grid with organic progression:

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | 4px | Tight internal padding |
| `--space-sm` | 8px | Icon gaps, small margins |
| `--space-md` | 16px | Standard component padding |
| `--space-lg` | 24px | Section spacing |
| `--space-xl` | 32px | Card gaps, major sections |
| `--space-2xl` | 48px | Page margins |
| `--space-3xl` | 64px | Hero spacing |

### Border Radius

Organic, rounded shapes throughout:

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | 8px | Buttons, inputs, small elements |
| `--radius-md` | 12px | Tags, badges, small cards |
| `--radius-lg` | 20px | Timer cards, containers |
| `--radius-xl` | 28px | Modal windows, large surfaces |
| `--radius-full` | 9999px | Pills, mood rings, avatars |

### Shadows

Soft, diffused shadows that feel like ambient lighting:

| Token | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 2px 8px rgba(0,0,0,0.15)` | Subtle lift |
| `--shadow-md` | `0 4px 16px rgba(0,0,0,0.2)` | Cards at rest |
| `--shadow-lg` | `0 8px 32px rgba(0,0,0,0.25)` | Elevated/active cards |
| `--shadow-glow` | `0 0 20px rgba(232,168,124,0.3)` | Active creature glow |

---

## Component Styles

### Buttons

**Primary Button**
- Background: `var(--color-accent)` (#FFB86C)
- Text: `var(--color-background)` (#1E1B2E)
- Border radius: `var(--radius-sm)` (8px)
- Padding: 12px 24px
- Font: Nunito 600, 16px
- Hover: brightness(1.1), subtle scale(1.02)
- Active: brightness(0.95), scale(0.98)

**Secondary Button**
- Background: transparent
- Border: 2px solid `var(--color-border)`
- Text: `var(--color-text-primary)`
- Hover: background `var(--color-surface-elevated)`

**Ghost Button**
- Background: transparent
- Text: `var(--color-text-secondary)`
- Hover: text `var(--color-text-primary)`, subtle underline

**Creature Button** (for adding timers)
- Circular or pill shape
- Uses creature's accent color as border/glow
- Icon centered, creature silhouette

### Inputs

- Background: `var(--color-surface)`
- Border: 1px solid `var(--color-border)`
- Border radius: `var(--radius-sm)`
- Padding: 12px 16px
- Focus: border color `var(--color-accent)`, glow shadow
- Placeholder: `var(--color-text-tertiary)`

### Timer Cards

The heart of the UI. Each creature lives on a card.

- Background: `var(--color-surface)` with creature accent as subtle gradient overlay
- Border radius: `var(--radius-lg)` (20px)
- Padding: `var(--space-md)` (16px)
- Shadow: `var(--shadow-md)`, elevates to `--shadow-lg` on hover
- Height: ~120px (stackable, scannable)
- Contains:
  - Creature avatar (48px, left)
  - Timer display (JetBrains Mono, center)
  - Mood ring (progress indicator, right)
  - Action buttons (bottom or swipe)

**Card States:**
- Resting: Standard shadow
- Active/Running: Creature accent glow (`--shadow-glow` tinted with creature color)
- Paused: Desaturated, reduced opacity
- Completed: Success green border pulse, celebration animation

### Mood Rings

Circular progress indicators that replace traditional bars:

- Size: 56px diameter
- Stroke width: 6px
- Background stroke: `var(--color-border)`
- Progress stroke: Creature's accent color
- Center: Creature emoji or mood state icon
- Animation: Smooth rotation, color shifts based on progress

### Navigation

**Bottom Tab Bar**
- Background: `var(--color-surface)` with blur backdrop
- Height: 64px + safe area
- Icons: 24px, `var(--color-text-secondary)`
- Active icon: `var(--color-accent)` with subtle glow dot

**Tabs:** Home (zoo icon), Add (+ creature), Stats (chart), Settings (cog)

### Floating Action Button (Add Timer)

- Size: 56px
- Background: `var(--color-accent)`
- Icon: + sign, `var(--color-background)`
- Shadow: `var(--shadow-lg)` with subtle glow
- Position: Bottom right, above tab bar
- Animation: Gentle pulse when no timers active

---

## Motion & Animation

### Timing

| Type | Duration | Easing |
|------|----------|--------|
| Micro (hover, tap) | 150ms | ease-out |
| Standard (expand, slide) | 250ms | ease-in-out |
| Expressive (celebrations) | 400ms | cubic-bezier(0.34, 1.56, 0.64, 1) |
| Ambient (mood rings) | 1000ms+ | linear |

### Key Animations

- **Card enter:** Fade up + scale from 0.95 to 1
- **Card fling (snooze):** Swipe with momentum, snap back or dismiss
- **Mood ring progress:** Smooth stroke-dashoffset transition
- **Creature idle:** Subtle breathing/bobbing animation (CSS or Lottie)
- **Completion celebration:** Scale pop + confetti particles + color burst
- **Turtle shell hide:** Retract animation when leaving app

---

## Ambient Sound Layer

Visual cues for sound state:

- Sound indicator: Small wave icon in header
- Active creatures contribute to soundscape (visual equalizer dots near each card)
- Mute state: Icon slashed, all wave indicators dim

---

## Accessibility

- Minimum contrast ratio: 4.5:1 for text, 3:1 for large text/icons
- All creature colors tested for colorblind-safe differentiation
- Mood rings include percentage text for screen readers
- Touch targets: minimum 44x44px
- Reduced motion preference: Disable ambient animations, simplify transitions

---

## Mood/Feel

**"A cozy evening in your personal terrarium—warm, alive, and gently productive."**

---

## Light Mode (Future)

The design system is dark-mode first (evening/dusk theme), but a light mode can be derived:

- Background: `#F8F6FB` (soft lavender white)
- Surface: `#FFFFFF`
- Surface Elevated: `#F0EDF5`
- Text Primary: `#2A2640`
- Text Secondary: `#6B6580`
- All accent/creature colors remain the same

---

## File Structure

```
src/
├── index.css          # CSS variables and base styles
├── components/
│   ├── Button/
│   ├── Card/
│   ├── TimerCard/
│   ├── MoodRing/
│   ├── Navigation/
│   └── ...
└── assets/
    └── creatures/     # Creature illustrations/animations
```
