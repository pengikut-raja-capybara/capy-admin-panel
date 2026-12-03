---
name: capy-admin-panel
description: Initialize and extend React 19 + Vite 8 + TypeScript 7 + Bun web admin panels using the Capy Admin Panel starter pack (Executive Slate & Teal, Tailwind v4, AG-Grid v36+ Balham, Redux Toolkit, i18next, Day.js, ExcelJS, jsPDF). Use when creating a new admin panel project or adding modules, tables, forms, dashboards, or reports to an existing Capy Admin Panel app.
---

# Capy Admin Panel Skill

Starter repository: `https://github.com/pengikut-raja-capybara/capy-admin-panel`

Always prefer cloning/scaffolding from the starter repository instead of generating boilerplate from scratch.

## 1. Initialize a New Project

When asked to create a new web admin panel project:

1. **Scaffold from starter** (no git history):
   ```bash
   bunx degit pengikut-raja-capybara/capy-admin-panel <project-name>
   cd <project-name>
   bun install
   bun update
   ```
   (Fallback if `degit` is unavailable: `git clone --depth 1 https://github.com/pengikut-raja-capybara/capy-admin-panel.git <project-name>` and remove `.git`. If the user explicitly asks for the newest major versions of all packages, run `bun update --latest` and verify with `bun run lint && bun run build`.)
2. **Apply project branding**:
   - `package.json`: set `"name"` to `<project-name>`.
   - `src/config/themeConfig.ts`: set `appName` (single source of truth for app name across UI, tab title, and exports).
   - `index.html`: update `<title>` to match `appName`.
   - `src/utils/storage.ts`: update `localforage.config({ name })` to a unique app key.
   - `public/favicon.svg`: keep the Capybara logo or replace if the user supplies custom branding. Do not revert to letter badges.
   - `src/locales/id/translation.json` & `src/locales/en/translation.json`: sync `app.name`.
3. **Prune unused example modules** (only if the new project is a different domain and the user wants a clean slate):
   - Core modules to keep: `auth`, `dashboard`, `users`, `roles`, `activityLogs`, `settings`, plus all `components/`, `layouts/`, `styles/`, and `utils/`.
   - Example business modules you may replace or remove: `products`, `sales`, `targets`, `reports` (remember to clean corresponding entries in `src/app/store.ts`, `src/routes/AppRoutes.tsx`, `src/components/navigation/Sidebar.tsx`, and `src/features/roles/rolesTypes.ts`).

## 2. Rules When Adding or Modifying Modules

Follow the full architecture specification in `references/admin-template-guide.md` (or `admin-template-guide.md`). Key non-negotiable conventions:

- **Form Pattern by Complexity**:
  - 2–8 fields → Modal (`[Module]Modal.tsx` + `[Module]ImportModal.tsx`) opened with a `key` prop.
  - > 8 fields or line items → Full pages (`[Module]FormPage.tsx`, `[Module]DetailPage.tsx` with `Aksi ▾` dropdown, `[Module]ImportPage.tsx`). Always auto-fetch in `useEffect` and show `<Spinner />` when opened directly via deep-link/refresh while Redux state is empty.
  - Read-only audit/log → Table without `onAdd` + view-only detail modal.
- **Status Field (`isActive: 'Y' | 'N'`)**:
  - Never include `isActive` in Create/Edit forms.
  - Toggle via lock button (`IoLockClosedOutline` / `IoLockOpenOutline`) with SweetAlert2 confirmation in the pinned right Actions column and Detail dropdown.
- **Page Headers & Dynamic Title**:
  - Every page must render **exactly one `<h1>`** (from `TablePageHeader` or 68px tinted header `border-l-4 border-l-teal-600`). `DocumentTitleSync` in `src/App.tsx` automatically formats `document.title` as `<Page h1> - <appName>`.
- **AG-Grid (`DataGrid.tsx`)**:
  - Fixed `themeBalham` (Light/Dark via Theming API). Never add theme switchers.
  - Hide funnel filter buttons, use `createDateFilterProps` for dates and `createSelectFilterProps` for fixed-option columns.
  - Colored pills only for `isActive` (and order status). Support `onRowDoubleClick`.
- **Forms, Validation & Feedback**:
  - Freeze all inputs during save with `<fieldset disabled={isSaving}>` (also disable `<Select>` and Cancel button).
  - Use `validation.ts` helpers (`INPUT_LIMITS`, `INPUT_PATTERNS`, `sanitizeIntegerInput`, `sanitizeSku`).
  - Use non-blocking toasts (`void toastSuccess(...)`) before navigating or closing modals.
- **Currency & Visuals**:
  - Format all monetary amounts with `formatIdrByUnit` / `formatSignedIdrByUnit` from `src/utils/currency.ts` and chart series with `scaleIdrForChart`. Never hard-code `Rp ${n.toLocaleString()}`.
  - For distributions/shares (order status, product share), use a single 100% stacked bar + legend, not per-item progress bars.
- **i18n (`id` & `en`)**:
  - Zero hard-coded UI or export strings. Every new translation key must be added to both `src/locales/id/translation.json` and `src/locales/en/translation.json`.
- **Linting (`oxlint`) & Security**:
  - Avoid synchronous `setState` in `useEffect` (use `key` props). Never use `dangerouslySetInnerHTML`.
  - Verify with `bun run lint` and `bun run build`.
