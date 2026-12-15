# Theming & Component Styling (HeroUI v3)

This template uses **HeroUI v3** (Tailwind CSS v4 + React Aria). v3 is **CSS-first**: there is
no `heroui()` Tailwind plugin, no `tailwind.config.ts`, and **no provider** — you import the
styles and customize via CSS variables and classes.

## Setup (already wired)

`app/globals.css`:

```css
@import 'tailwindcss';
@import '@heroui/styles'; /* order matters — tailwindcss first */
```

Dark mode is `next-themes` (`ThemeProvider attribute="class"` in `app/layout.tsx`); HeroUI
reads the `.dark` class automatically. The `<body>` carries `bg-background text-foreground`.

## The one central place: `app/globals.css`

`app/globals.css` is the single source of truth, organized into labeled sections:
**1. Colors**, **2. Radius**, **3. Spacing & component tweaks**. Change the look here.

### Colors

Override HeroUI's semantic tokens (OKLCH). The template sets the **accent** (brand orange)
for light and dark:

```css
:root, [data-theme='light'] {
  --accent: oklch(0.705 0.191 41.6);   /* brand orange */
  --accent-foreground: oklch(0.985 0 0);
  --focus: var(--accent);
}
.dark, [data-theme='dark'] {
  --accent: oklch(0.705 0.191 41.6);
  --accent-foreground: oklch(0.985 0 0);
}
```

Key tokens (backgrounds have no suffix; text uses `-foreground`): `--background`,
`--foreground`, `--surface` (cards), `--overlay` (popovers), `--muted`, `--default`,
`--accent`, `--success`, `--warning`, `--danger`, `--border`, `--separator`, `--focus`.
Use them as Tailwind classes: `bg-surface`, `text-muted`, `bg-accent`,
`text-accent-foreground`, `border-border`, `text-danger`, etc. There are **no numbered
scales** (`-100/-500`); use opacity modifiers (`bg-accent/10`, `bg-foreground/5`).

### Radius — one knob for the whole app

By default HeroUI fans components across different multipliers of its base `--radius`
(buttons ×3, chips/menus ×2, inputs ×1.5), so they never match. We collapse them onto a
**single knob** — change `--app-radius` and the entire app (buttons, inputs, cards, modals,
menus, popovers, pagination, tabs, sidebar) reshapes:

```css
:root, .dark {
  --app-radius: 0.5625rem;           /* ← THE knob (9px, = the input field) */

  /* Retune the derived tokens so var()-based components (card, popover, modal,
     tooltip) follow the knob automatically. Unlayered so it beats HeroUI's theme. */
  --field-radius: var(--app-radius);
  --radius-xl:  var(--app-radius);
  --radius-2xl: var(--app-radius);
  --radius-3xl: var(--app-radius);
}
```

HeroUI ships **pre-compiled** CSS, so components built with `@apply rounded-3xl` have the
value inlined and can't see the retune. Those (`.button`, `.pagination__link`, `.chip`,
`.tabs__tab`, `.tabs__indicator`, `.toggle-button`) are pinned explicitly in
`@layer components` — kept in that layer so per-instance `rounded-full` utilities (e.g. the
circular sidebar toggle) still win. Menu/listbox items get `calc(var(--app-radius) - 4px)`
so their corners nest concentrically inside the popover's 4px padding. `--radius` itself is
left small (0.375rem) for tiny controls (checkbox, scrollbar) only.

### Custom colors

```css
:root { --info: oklch(0.6 0.15 210); --info-foreground: oklch(0.98 0 0); }
@theme inline { --color-info: var(--info); --color-info-foreground: var(--info-foreground); }
/* → use bg-info text-info-foreground */
```

## Styling components

1. **Per-instance:** pass `className` (Tailwind). All components accept it.
2. **App-wide (centralized):** BEM classes in `@layer components` in `app/globals.css` —
   e.g. `.button { @apply font-medium }`. Each component's docs page lists its class list.
3. **State styling:** data attributes — `.button[data-hovered="true"] { … }`.
4. **Reusable variants:** `tv({ extend: buttonVariants })` from `@heroui/styles`.

## Compatibility aliases

`app/globals.css` maps a few shadcn-style names our components still use (`bg-card`,
`text-muted-foreground`, `text-primary`, `bg-sidebar`) onto v3 tokens via `@theme inline`,
so those classes keep working. Prefer the native v3 names in new code.

## Compound components

v3 components are compound: `Card.Header/Content/Footer`, `Modal.Container/Dialog/Header/
Body/Footer`, `Tabs.List/Tab/Panel`, `Dropdown.Popover/Menu/Item`, `Table.*`, etc. See each
component's migration guide and `docs/DefaultPages.md` for live examples.
