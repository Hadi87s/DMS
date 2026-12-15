# Default Pages

This template ships with a set of ready-made pages so a freshly scaffolded app is useful
immediately and doubles as a live reference for the UI library. This document lists every
page, its route, its permission, and what it demonstrates — so the same pages can be
recreated in the **MUI** and **shadcn** templates for parity.

All app pages live under the `(home)` route group, which mounts `SidebarLayout` (see
`app/(home)/layout.tsx`). Routes are registered in two places:

- **`navigation/sidebarRoutes.ts`** — the sidebar entries (grouped into sections).
- **`lib/abilities/routeMap.ts`** — `routePermissions` (CASL) + `authenticatedOnlyRoutes`.

Every page below requires an authenticated user and `read` on the `Home` subject (so any
logged-in role can view them — see `lib/abilities/roles.ts`).

---

## Core pages

| Page | Route | File | Purpose |
|---|---|---|---|
| Dashboard | `/home` | `app/(home)/home/page.tsx` → `components/dashboard/AdminDashboard.tsx` | Landing dashboard: stat cards + charts (Area / Doughnut / HorizontalBar / ClusteredBar). |
| Data Table | `/data-table` | `app/(home)/data-table/page.tsx` | The polished `DataTable` "pro" component: search, sort, pagination, row selection, column toggle, custom cells. See `docs/DataTable.md`. |
| Profile | `/profile` | `app/(home)/profile/page.tsx` | Example profile page (tabs, cards, avatar, form fields). |

## Auth / system pages

| Page | Route | File | Purpose |
|---|---|---|---|
| Login | `/login` | `app/login/page.tsx` | RHF + Yup login form (public route). |
| Unauthorized | `/unauthorized` | `app/unauthorized/page.tsx` | Shown when CASL denies a route (public route). |
| Landing | `/` | `app/page.tsx` → `components/landing/PlaceholderLandingPage.tsx` | Marketing landing page (public route). |

---

## Component showcase pages

A **"Components"** section in the sidebar links to five live galleries. Each page groups
demos in titled `Card`s and uses only the themed barrel (`@/components/ui`) + layout
primitives (`Container` / `Stack` / `Grid`), so every example reflects the app's real theme.

| Page | Route | File | Components shown |
|---|---|---|---|
| Buttons & Actions | `/components/buttons` | `app/(home)/components/buttons/page.tsx` | Button (colors, variants, sizes, loading, icon-only, start/end content), ButtonGroup, Chip, Snippet, Kbd, Link. |
| Form Controls | `/components/inputs` | `app/(home)/components/inputs/page.tsx` | Input (variants, label/description/error, password), Textarea, Select, Autocomplete, Checkbox + group, Radio group, Switch, Slider, NumberInput. |
| Data Display | `/components/data-display` | `app/(home)/components/data-display/page.tsx` | Card, Avatar + group, Badge, User, Chip statuses, static Table, Skeleton, Divider, Code, Image. |
| Feedback & Overlays | `/components/feedback` | `app/(home)/components/feedback/page.tsx` | Alert, Progress, CircularProgress, Spinner, Modal, Drawer, Tooltip, Popover, Toast (`addToast`). |
| Navigation | `/components/navigation` | `app/(home)/components/navigation/page.tsx` | Tabs, Accordion, Breadcrumbs, Pagination, Dropdown, Listbox. |

> Toasts require a `ToastProvider`, mounted once in `core/theme/ThemeComponent.tsx`.

---

## Recreating these in MUI / shadcn

1. **Create the page files** at the same routes under each template's `(home)` group,
   swapping the UI layer for that library's components (MUI components / shadcn primitives)
   but keeping the same structure and demos.
2. **Register the routes identically** in that template's `navigation/sidebarRoutes.ts`
   (a "Components" section with the same 5 links) and `lib/abilities/routeMap.ts`
   (`routePermissions` + `authenticatedOnlyRoutes`).
3. Keep the core/auth pages (Dashboard, Data Table, Profile, Login, Unauthorized, Landing)
   aligned across templates so switching UI libraries is a like-for-like comparison.
4. In MUI the DataGrid showcase can use `@mui/x-data-grid`; in shadcn use its data-table
   recipe; in HeroUI it's the custom `DataTable` built from free components.
