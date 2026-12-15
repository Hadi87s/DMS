# DMS (dental clinic) — read first

This is a dental clinic management system built on the Starship template below.
DMS-specific rules that override the template:

- **One app**: pages and the API live together. API = route handlers in `app/api/**` using `route()` from
  `lib/server/http.ts` (auth, roles, yup validation). DB = Postgres via Drizzle (`db/schema.ts`, `db/index.ts`).
  `apiClient` base URL is `/api`. The MSW mock API and the external `/api` rewrite were removed.
- **Data hooks**: one file per feature in `lib/api/*.ts` (TanStack Query over `apiClient`). Response types in
  `lib/types.ts`. Validation schemas in `lib/validation.ts` are shared by forms and the API.
- **Language**: Arabic first (RTL). The server picks the language from the `dms_lang` cookie (`lib/serverLang.ts`).
  Translations are bundled: `locales/{ar,en}/<feature>.json`, registered in `core/configs/i18n.ts` — add every
  key to both languages. Keys are `t('<feature>.key')`. Never hardcode strings.
- **Icons: Lucide only** (`lucide:<name>`). Bundled offline by `scripts/build-icons.mjs` (runs before dev/build;
  run `npm run icons` after adding names). There is no Lucide tooth: use `components/brand/Logo` `TOOTH_PATH`.
- **Never use emoji** in the UI, translations or demo data.
- **Roles**: `admin` (doctor) and `staff` (assistant) — `lib/abilities/roles.ts`, routes in `routeMap.ts`,
  API roles via `route(handler, { roles: ['admin'] })`. A 403 with code `FORBIDDEN` does not log the user out.
- **Shared UI kit**: `components/kit/*` (fields, FormModal, ConfirmDialog, PatientPicker, CityPicker, ToothChart,
  Money, StatusChip, PageHeader, EmptyState, useNewParam for `?new=1`).
- **Look**: Launchfolio palette in `app/globals.css` (paper `#F7F6F2`, teal `#0F6B5C`, amber `#C2803A`),
  Fraunces/Geist + IBM Plex Sans Arabic. Use logical CSS (ms/me/start/end) so RTL works.
- **Money**: balance = billable treatments (`in_progress`, `done`) − payments. Planned treatments are a plan only.
- **Dates**: date columns are `YYYY-MM-DD` strings; timestamps are grouped in `CLINIC_TZ` (Asia/Hebron).

---

# CLAUDE.md — Project Guide

This project was scaffolded with [create-starship](https://github.com/starshiplabs/Starship). Every system below is **already built and wired up**. Check this file before writing any new code — the feature you need likely already exists.

---

## Golden Rules

- **Never** create a custom Axios instance, auth context, permission guard, sidebar, or i18n setup — they already exist.
- **Never** install `axios`, `i18next`, `react-hook-form`, `yup`, or `@casl/ability` — they are already in `package.json`.
- **Always** check `core/hooks/`, `core/context/`, `components/ability/`, and `components/common/` before writing something new.

---

## 1. Authentication

Already available — do not reimplement.

**Hook:** `useAuth()` from `@/core/context/AuthContext`

```tsx
import { useAuth } from '@/core/context/AuthContext'

const { user, isAuthenticated, isLoading, login, signup, logout } = useAuth()

// Login
await login({ email: 'user@example.com', password: 'secret' }, (err) => {
  console.error(err)
})

// Logout
logout()
```

**HTTP Client:** `apiClient` from `@/core/clients/apiClient`

```tsx
import apiClient from '@/core/clients/apiClient'

// Bearer token is injected automatically
const { data } = await apiClient.get('/api/users')
await apiClient.post('/api/users', { name: 'Alice' })
```

- Token refresh on 401 (with request queuing) is handled automatically.
- Auto-logout on 403 is handled automatically.
- Base URL is set from `NEXT_PUBLIC_URL` in your `.env` file.
- Auth storage keys are in `core/configs/authConfig.ts`.

> **Never** use `fetch()` or create a new Axios instance. Always use `apiClient`.

---

## 2. Authorization (CASL)

Already available — do not reimplement.

**Roles (hierarchy):** `admin` > `manager` > `agent` > `viewer`

**Hooks:**

```tsx
import { useAbility, useCan } from '@/core/hooks/useAbility'

// Option 1: full ability object
const ability = useAbility()
if (ability.can('read', 'Users')) { /* ... */ }

// Option 2: simple boolean
const canManage = useCan('manage', 'Settings')
```

**Conditional rendering:**

```tsx
import Can from '@/components/ability/Can'

<Can do="read" this="Users">
  <UsersList />
</Can>

<Can not do="manage" this="Settings">
  <ReadOnlyView />
</Can>
```

**Protect a new route** — add one entry to `lib/abilities/routeMap.ts`:

```ts
{ pattern: '/dashboard/reports', action: 'read', subject: 'Reports' },
{ pattern: '/dashboard/users/[id]', action: 'manage', subject: 'Users' },
{ pattern: '/settings/*', action: 'manage', subject: 'Settings' },
```

The middleware enforces this automatically. No other changes needed.

**Add a new role** — edit `lib/abilities/roles.ts` and add the role name to `UserRole` in `lib/abilities/types.ts`.

> **Never** write custom middleware or manual permission checks. Use the hooks, `Can` component, and `routeMap.ts`.

---

## 3. Sidebar Layout

Already available — do not build a custom sidebar.

**Usage:**

```tsx
import SidebarLayout from '@/core/layouts/SidebarLayout'
import { sidebarRoutes } from '@/navigation/sidebarRoutes'

export default function Layout({ children }) {
  return (
    <SidebarLayout navItems={sidebarRoutes()} appName="My App">
      {children}
    </SidebarLayout>
  )
}
```

**Add a nav item** — edit `navigation/sidebarRoutes.ts`:

```ts
import { SidebarNavLink, SidebarSection, SidebarNavGroup } from '@/core/layouts/types'

// Single link (filtered by CASL automatically)
const item: SidebarNavLink = {
  type: 'link',
  title: 'Reports',
  path: '/dashboard/reports',
  icon: <Icon icon="tabler:chart-bar" />,
  action: 'read',
  subject: 'Reports',
}

// Collapsible group
const group: SidebarNavGroup = {
  type: 'group',
  title: 'Management',
  icon: <Icon icon="tabler:settings" />,
  children: [item],
}

// Section header
const section: SidebarSection = {
  type: 'section',
  title: 'Analytics',
  items: [item],
}
```

**Programmatic control:**

```tsx
import { useSidebar } from '@/core/layouts/SidebarLayout/SidebarContext'

const { isCollapsed, toggleCollapsed, setIsMobileOpen } = useSidebar()
```

**Favorites (pin items):**

```tsx
import { useFavorites } from '@/core/layouts/SidebarLayout/FavoritesContext'

const { pinItem, unpinItem, isPinned } = useFavorites()
```

> **Never** create a custom drawer or navigation component. Add items to the navigation config files.

---

## 4. Theme & Settings

This template uses **HeroUI v3** (Tailwind CSS **v4** + React Aria). v3 is **CSS-first**: no
`heroui()` plugin, no `tailwind.config.ts`, and **no provider**. See `docs/Theme.md` for the full guide.

- **Brand / tokens** (colors, radius, spacing) → CSS variables in **`app/globals.css`** (single central place, organized into labeled sections). Change `--accent` (light + `.dark`) to reskin; change **`--app-radius`** (one knob) to reshape roundness across the whole app — buttons, inputs, cards, menus, pagination, sidebar. See `docs/Theme.md`.
- **App-wide component styling** → BEM classes in `@layer components` in `app/globals.css` (e.g. `.button { @apply font-medium }`). Each component's docs page lists its classes.
- **Per-instance styling** → the `className` prop (Tailwind). Components are **compound** (`Card.Header/Content`, `Modal.Container/Dialog`, `Tabs.List/Tab/Panel`, `Dropdown.Popover/Menu/Item`, `Table.*`).
- **Import UI from** `@/components/ui` (re-exports `@heroui/react` v3) — plus `Box/Container/Stack/Grid`, `DataTable`, and replacements `UserCell`/`CodeBlock`/`CopySnippet` for components v3 removed.

**Tokens** (Tailwind classes): `bg-background`/`text-foreground`, `bg-surface` (cards), `bg-overlay` (popovers), `text-muted`, `bg-accent`/`text-accent-foreground` (brand), `border-border`, `bg-default`, `text-danger/success/warning`. No numbered scales — use opacity (`bg-accent/10`).

**Settings hook:**

```tsx
import { useSettings } from '@/core/hooks/useSettings'
const { settings } = useSettings()        // { mode, direction, language, themeColor }
```

**Toggle dark/light mode** (`next-themes` toggles the `.dark` class; HeroUI reads it):

```tsx
import { useToggleMode } from '@/core/hooks/useToggleMode'
const { mode, toggleMode } = useToggleMode()
<Button onPress={toggleMode}>Switch to {mode === 'dark' ? 'Light' : 'Dark'}</Button>
```

> **Never** re-add a `HeroUIProvider` (v3 needs none). `@mui/*` is present **only** to power the dashboard charts (`@mui/x-charts`) — do not use MUI for UI.

---

## 4b. Layout primitives, DataTable & KPIs

**Box / Container / Stack / Grid** (MUI-style, `gap`-based) — from `@/components/ui`. See `docs/LayoutPrimitives.md`.

```tsx
import { Container, Stack, Grid, GridItem, Box } from '@/components/ui'

<Container maxWidth="lg">
  <Stack direction="row" gap={2} align="center">…</Stack>
  <Grid cols={12} gap={4}>
    <GridItem colSpan={8}>main</GridItem>
    <GridItem colSpan={4}>aside</GridItem>
  </Grid>
</Container>
```

**DataTable** — a polished data grid built from free HeroUI components (sort, search, paginate, select, column toggle, pinned columns). See `docs/DataTable.md` and the live demo at `/data-table`.

```tsx
import { DataTable, type DataTableColumn } from '@/components/ui'
```

**KPI / KPIGroup** — metric cards (label + value + colored trend chip) with divided or
separated group layouts. See `docs/KPI.md` and the live demo at `/components/data-display`.

```tsx
import { KPI, KPIGroup } from '@/components/ui'

<KPIGroup>
  <KPI label="Total Revenue" value="$228,451" change={33} />
  <KPI label="Total Profit" value="$156,540" change={0} />
</KPIGroup>
```

**Timeline** — compound timeline with `start` / `alternate` / `split` variants, icon /
avatar / dot markers, chips, `opposite` timestamps, rich content, and `Timeline.Group`
headers. See `docs/Timeline.md` and the live demo at `/components/timeline`.

```tsx
import { Timeline } from '@/components/ui'

<Timeline>
  <Timeline.Item color="accent" title="Canary rollout started" opposite="09:34" />
</Timeline>
```

---

## 5. Internationalization (i18n)

Already available — do not install or configure i18next.

**Translate strings:**

```tsx
import { useTranslation } from 'react-i18next'

const { t } = useTranslation()
<p>{t('common.welcome', 'Welcome')}</p>
```

**Switch language:**

```tsx
import { useLanguage } from '@/core/hooks/useLanguage'

const { language, handleLanguageChange } = useLanguage()
// Switching to Arabic also sets direction to RTL automatically
handleLanguageChange('ar')
```

**Ready-made components:**

```tsx
import Translations from '@/components/common/Translations'
import LanguageDropdown from '@/components/common/LanguageDropdown'

<Translations text="common.home" />
<LanguageDropdown />
```

**Add translations** — add keys to the JSON files in `public/locales/en/` and `public/locales/ar/`.

> **Never** hardcode user-visible strings. Always use `t()` and add the key to both locale files.

---

## 6. Data Fetching (TanStack Query)

Already available — `QueryClientProvider` is set up in `providers/AppProviders.tsx`.

**Server/client data fetching:**

```tsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from '@/core/clients/apiClient'

// Fetch
const { data, isLoading, error } = useQuery({
  queryKey: ['users'],
  queryFn: () => apiClient.get('/api/users').then(r => r.data),
})

// Mutate
const queryClient = useQueryClient()
const { mutate } = useMutation({
  mutationFn: (payload) => apiClient.post('/api/users', payload),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
})
```

> **Never** use raw `fetch()` or a new Axios instance. Always compose `apiClient` with TanStack Query.

---

## 7. Forms (React Hook Form + Yup)

Already available.

```tsx
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'

const schema = yup.object({ email: yup.string().email().required() })

const { control, handleSubmit, formState: { errors } } = useForm({
  resolver: yupResolver(schema),
})
```

- See `components/auth/LoginForm.tsx` and `SignupForm.tsx` as reference implementations.
- Use `<FormFieldWrapper>` from `@/components/ui/FormFieldWrapper` for consistent label + input layout.

---

## 8. Icons

Already available — do not install a separate icon library.

```tsx
import Icon from '@/components/icon/Icon'

<Icon icon="tabler:home" />
<Icon icon="tabler:settings" fontSize={24} />
```

Uses [Iconify](https://icon-sets.iconify.design/) — any Iconify icon name works.

---

## 9. Shared Components & Utilities

| Component / Utility | Import | Purpose |
|---|---|---|
| `<Spinner />` | `@/components/loaders/Spinner` | Loading indicator |
| `<HydrationGate>` | `@/components/wrappers/HydrationGate` | Prevent SSR/client hydration mismatch |
| `<GradientText>` | `@/components/ui/GradientText` | Gradient-styled text |
| `<ErrorMessage>` | `@/components/ui/ErrorMessage` | Inline error alert |

---

## 10. Mock API (MSW)

Development mock handlers live in `lib/mocks/handlers/`. To add a new mock endpoint:

```ts
// lib/mocks/handlers/myFeature.ts
import { http, HttpResponse } from 'msw'

export const myHandlers = [
  http.get('/api/items', () => HttpResponse.json({ items: [] })),
]
```

Then register it in `lib/mocks/browser.ts`.

---

## File Structure Reference

```
app/                        # Next.js App Router pages
components/
  ability/Can.tsx           # Conditional render by permission
  auth/                     # LoginForm, SignupForm
  common/                   # Translations, LanguageDropdown, Direction
  icon/Icon.tsx             # Iconify wrapper
  loaders/Spinner.tsx
  ui/                       # ErrorMessage, GradientText, FormFieldWrapper
  wrappers/HydrationGate.tsx
core/
  clients/apiClient.ts      # Axios instance (use this for ALL requests)
  configs/                  # authConfig, i18n, clientConfig
  context/
    AuthContext.tsx          # useAuth()
    SettingsContext.tsx      # useSettings()
  hooks/
    useAbility.ts            # useAbility(), useCan()
    useLanguage.ts           # useLanguage()
    useToggleMode.ts         # useToggleMode()
  layouts/
    SidebarLayout/           # Full sidebar system
    types.ts                 # SidebarNavLink, SidebarNavGroup, etc.
lib/
  abilities/
    roles.ts                 # Role → abilities mapping
    routeMap.ts              # Route → permission mapping (add new routes here)
    types.ts                 # UserRole, Subjects, Actions types
  mocks/                     # MSW mock setup
navigation/
  sidebarRoutes.ts           # Static nav items (add new sidebar items here)
  dynamicRoutes.ts           # Async/dynamic nav items
providers/
  AppProviders.tsx           # All providers composed here
public/locales/              # Translation JSON files (en/, ar/)
```
