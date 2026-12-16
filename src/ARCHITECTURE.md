# معماری فرانت‌اند — سامانه مدیریت معاملات خودرو

Persian-first (RTL) React + TypeScript frontend for a Tauri 2 desktop
application that manages vehicle purchase/sale contracts for a dealership.
Employees transcribe paper agreements into the app; the Rust backend
(`lib.rs`) is the single source of truth.

This document explains the architecture, the exact backend contract, the
state conventions, and how to extend the app.

---

## 1. Required project configuration (outside `src`)

The source assumes the surrounding Vite + Tauri project provides:

| Requirement | Where |
|---|---|
| `@` path alias → `./src` | `tsconfig.json` (`compilerOptions.paths`) and `vite.config.ts` (`resolve.alias`) |
| Tailwind CSS v4 with `@tailwindcss/vite` | `vite.config.ts` plugins |
| `index.html` with `<html lang="fa" dir="rtl">` and `<div id="root">` | project root (the app also enforces lang/dir at runtime) |
| Fonts: `@fontsource-variable/vazirmatn` (already in package.json) | imported in `main.tsx` |

Dependencies used by `src` (add any that are missing):

- react, react-dom (19.x)
- react-router-dom ^7 (hash router)
- @tanstack/react-query ^5
- zustand ^5
- react-hook-form ^7, zod ^4, @hookform/resolvers ^5
- @tauri-apps/api ^2
- @radix-ui/react-{dialog, direction, dropdown-menu, label, radio-group, select, separator, slot, tabs, tooltip}
- class-variance-authority, clsx, tailwind-merge
- lucide-react, motion, sonner
- tailwindcss ^4, @tailwindcss/vite (dev)

A reference `package.json` / `tsconfig.json` / `vite.config.ts` ships next to
this archive.

---

## 2. Folder organization

```
src/
├── app/                     # application wiring
│   ├── App.tsx              # ErrorBoundary + providers + router
│   ├── providers/           # query client, RTL direction, theme
│   ├── router/              # route table (createHashRouter) + crumbs
│   └── config/              # app name, navigation items
├── components/
│   ├── ui/                  # shadcn-style primitives (button, dialog, select…)
│   ├── common/              # page header, states, confirm dialog, stat tile
│   ├── forms/               # domain inputs: amount, Jalali date, time, national id…
│   └── layout/              # sidebar, header, theme menu, preview banner
├── features/                # feature-oriented modules
│   ├── dashboard/
│   ├── contracts/           # the core workflow (schemas, forms, detail…)
│   ├── people/
│   ├── vehicles/
│   └── payments/            # reusable payment architecture
├── hooks/                   # cross-feature hooks (shortcuts, clipboard)
├── layouts/                 # root application shell
├── lib/
│   ├── utils.ts             # cn()
│   ├── formatters/          # digits, number, money, persian-words, jalali…
│   └── constants/           # labels, the nine contract conditions
├── services/tauri/          # THE ONLY layer that talks to Tauri
│   ├── commands.ts          # typed invokeCommand gateway
│   ├── types.ts             # exact mirrors of the Rust DTOs
│   ├── errors.ts            # error taxonomy + Persian messages
│   ├── *.service.ts         # domain wrappers (person/car/contract/payment)
│   └── preview/             # DEV-ONLY in-memory sample backend
├── stores/                  # zustand (theme, ui, directory cache)
├── styles/                  # globals.css, themes.css (design tokens), fonts.css
├── types/                   # shared primitives (IsoDate, limits…)
├── ARCHITECTURE.md          # this file
└── main.tsx                 # entry: fonts, styles, lang/dir, theme pre-paint
```

Rules of thumb:

1. **Layering:** `features/*` components never call `invoke` directly; they
   use `services/tauri/*` (or feature hooks that use them).
2. **Feature modules** own their schemas/types/utils; cross-feature reuse
   flows one way (contracts → payments/people/vehicles, never the reverse).
3. **No `any`.** The few unavoidable path casts in reusable RHF field blocks
   (`PersonFields`, `CarFields`) are documented at their definition.
4. Barrel exports are limited to `services/tauri/index.ts` on purpose.

---

## 3. Backend integration (verified against lib.rs)

### 3.1 Command map

| Command | Args (camelCase on the wire) | Result | Errors |
|---|---|---|---|
| `list_contracts` | — | `ContractSummary[]` | `String` |
| `create_person` | `{ person: CreatePerson }` | `u32` | `String` |
| `create_car` | `{ car: CreateCar }` | `u32` | `String` |
| `create_contract` | `{ contract: CreateContract }` | `u32` | `String` |
| `create_payment` | `{ payment: CreatePayment }` | `u32` | `String` |
| `update_payment_status` | `{ paymentId, status }` | `null` | `String` |
| `update_contract_status` | `{ contractId, status }` | `null` | `String` |
| `get_person` | `{ id }` | `Person` | `String` |
| `get_car` | `{ id }` | `Car` | `String` |
| `get_contract` | `{ id }` | `Contract` | `String` |

Naming rules (all verified, do not "fix" them):

- Command parameter names are converted by Tauri v2 from snake_case to
  **camelCase** (`payment_id` → `paymentId`). Struct *fields* inside payload
  objects keep snake_case because serde has no rename attributes in lib.rs.
- Simple enums are plain strings with the exact Rust variant names:
  `"Purchase" | "Sale"`, `"Paid" | "Unpaid"`, `"Pending" | "Completed" | "Cancelled"`.
- `PaymentMethod` is serde **externally tagged**:
  `"Cash"` | `{ "BankTransfer": BankTransfer }` | `{ "Check": InstallmentCheck }`
  | `{ "CarExchange": { "car_id": number } }`.
- `NaiveDate` ↔ `"YYYY-MM-DD"`; `NaiveTime` ↔ `"HH:MM:SS"` (UI edits `HH:MM`,
  the mapper appends `:00`).
- `u64` amounts ↔ JS numbers; the app validates safe-integer range everywhere
  (`lib/formatters/number.ts`) and guards sums against overflow.
- All commands return `Result<T, String>`; failures arrive as strings like
  `person #3 not found` and are translated in `services/tauri/errors.ts`.

### 3.2 Backend capability map (what the UI may offer)

| Capability | Supported | Notes |
|---|---|---|
| Create person / car | ✅ | returns backend-assigned id |
| Read person / car by id | ✅ | `get_person` / `get_car` |
| List people / cars | ❌ | UI uses the local directory cache + id lookup |
| Create payment | ✅ | payment ids are attached to a contract at creation |
| Update payment status | ✅ | only status; amount/details are immutable |
| List payments / read payment by id | ❌ | details known only from the local cache |
| Create contract | ✅ | references must exist first |
| List contracts (summaries) | ✅ | backend-computed, may error if a reference is broken |
| Read contract by id | ✅ | includes payment id list |
| Update contract status | ✅ | only `Paid`/`Unpaid` |
| Update contract fields / attach payments later | ❌ | UI states this explicitly |
| Delete anything | ❌ | no delete commands exist |
| Store contract conditions / descriptions | ❌ | shown as static reference text |

### 3.3 The directory cache (`stores/directory.store.ts`)

Because the backend cannot list people/cars or read payments back, the app
keeps a **client-side cache of exact backend-shaped records** that were either
returned by `get_*` commands or reconstructed from the exact payload a
`create_*` command just accepted (the backend stores that payload verbatim and
only assigns the top-level id). It is persisted to localStorage and used to:

- offer entity pickers in the contract form,
- render payment details on the contract detail page,
- seed the people/vehicles pages.

Records created on another device will not appear here; those flows always
allow manual id entry with a real `get_*` verification.

### 3.4 Contract creation workflow

Ordered real commands (no simulation):

1. `create_person` seller — **or** `get_person` to verify an existing id
2. `create_person` buyer — **or** `get_person`
3. `create_car` — **or** `get_car`
4. `create_payment` × N (in collection order)
5. `create_contract` (with the payment id list)

Progress and partial-creation results are surfaced honestly: if a step fails,
the backend has no rollback, so the side panel lists exactly which records
were created and suggests switching those entries to "existing id" mode.

---

## 4. State management conventions

- **TanStack Query** owns all backend reads (`["contracts"]`,
  `["contract", id]`, `["person", id]`, `["car", id]`) with invalidation after
  mutations.
- **Zustand** owns UI state only: theme preference, sidebar collapse, and the
  directory cache (documented above).
- **React Hook Form + Zod** own forms. Form values are typed; normalized
  values enter the form (digits normalized in inputs), and payload mapping to
  backend shapes happens in `utils/*-mapping.ts` functions.
- No global state holds "server data" — that belongs to the query cache.

## 5. Payment architecture

`features/payments` is self-contained and reusable:

- `PaymentDraft` — flat form-side model with per-kind sub-objects.
- `payment-dialog.tsx` — one dialog, zod discriminated union per kind; only
  collects fields that actually exist in the backend:
  - Cash: amount, status, optional `paid_at`
  - BankTransfer: source/destination IBAN + holder names + amount + date
    (no tracking number / bank name — not in the backend)
  - Check: amount, payable_to, national_id, due_date
    (no check number / bank / issue date — not in the backend)
  - CarExchange: `car_id` of a registered vehicle + agreed value
- `payment-math.ts` — exact-integer coverage math; cancelled payments never
  count; registered ≠ collected (checks pending are shown separately).
- `draftToCreatePayment` sends nested method ids as `0` (the backend keeps
  client-provided nested ids verbatim) and synchronizes `Payment.amount` with
  the nested method amount by construction.

Adding a future payment method = extend the backend enum, add one entry to
`METHOD_META`, one union member in the dialog schema, one branch in
`draftToCreatePayment`/`describePaymentMethod`, and badges/labels. No other
layer changes.

## 6. Theming & RTL

- Design tokens live in `styles/themes.css` (light/dark HSL variables) and are
  mapped into Tailwind v4 tokens in `styles/globals.css` via `@theme inline`.
- Dark mode is a `.dark` class on `<html>`; `ThemeProvider` applies the
  persisted preference (`zustand` + localStorage, system option supported) and
  avoids first-paint flash by applying the theme in `main.tsx`.
- RTL: Radix is wrapped in `DirectionProvider dir="rtl"`; components use
  logical utilities (`ps-/pe-/start-/end-`); numeric/serial inputs are
  `dir="ltr"` with tabular digits; dates are Jalali everywhere in the UI while
  payloads stay Gregorian ISO.

## 7. Preview mode (dev-only)

`?preview=1` in a plain browser routes `invokeCommand` to
`services/tauri/preview/mock-backend.ts` — an in-memory implementation with
the same semantics as lib.rs and clearly labeled sample data. A persistent
banner marks preview mode. It is unreachable in production builds
(`import.meta.env.DEV` guard) and never fakes success inside the real app.

## 8. How to add a feature

1. Create `features/<name>/{pages,components,hooks,schemas,types,utils}`.
2. Add any new backend commands to `services/tauri/commands.ts` (`TauriCommands`
   + `TauriCommandArgs`) and a `<name>.service.ts` wrapper — only if the
   command actually exists in lib.rs.
3. Add the route (with Persian `handle.crumb`) and a nav entry if needed.
4. Reuse `components/ui` and `components/common`; keep labels in
   `lib/constants`.

## 9. Known backend limitations surfaced in the UI

- No delete / no field updates (besides the two status commands).
- No list commands for people/cars/payments; no `get_payment`.
- Payments can only be attached at contract creation.
- `list_contracts` fails entirely if any contract references a missing
  person/car (backend behavior) — the UI maps this to a clear error.
- Contract conditions, descriptions and check bank/check-number fields have
  no storage; the nine clauses are shown as static reference text.
