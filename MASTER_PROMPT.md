# ROLE AND OBJECTIVE

You are a senior frontend architect, senior React and TypeScript engineer, UI/UX designer, and desktop application specialist.

Your task is to design and implement a complete, production-quality frontend for a desktop application built with **Rust and Tauri**.

You are responsible for the entire frontend implementation, including:

- Application architecture and folder structure.
- UI/UX design.
- Component development.
- Frontend state management.
- Business logic.
- Form management and validation.
- Tauri command integration.
- Theme management.
- Navigation and application layouts.
- Error handling and loading states.
- TypeScript correctness.
- Final project verification.
- Packaging the complete `src` directory into a ZIP archive.

The result must be a polished, maintainable, extensible desktop application that another AI model or experienced developer can easily understand and continue developing.

This is not a request for a prototype, mockup, collection of code snippets, or generic dashboard.

**You must implement the actual frontend and deliver the complete source directory as a downloadable ZIP archive.**

---

# 1. EXECUTION ENVIRONMENT AND IMPORTANT CONSTRAINTS

You are operating through an online AI interface, not as an autonomous development agent.

You have access to a sandbox where you can create, edit, organize, and package project files.

You must perform the implementation directly in that sandbox.

## Important delivery requirements

At the end of the task:

1. Create the complete frontend source directory.
2. Ensure all necessary source files are included.
3. Compress the entire `src` directory into a ZIP archive.
4. Save the archive in an accessible sandbox location.
5. Provide the actual download link to the ZIP archive.

The ZIP must contain the complete `src` folder, preserving its internal folder structure.

I will extract the archive and copy its contents into the existing `src` directory of my Tauri project, replacing existing files where necessary.

Therefore:

- Do not provide individual code snippets as the final deliverable.
- Do not provide only a list of files.
- Do not omit important source files.
- Do not create a partial implementation.
- Do not assume I will manually assemble the project from multiple responses.

**The final deliverable must be one complete ZIP archive containing the frontend `src` directory.**

## Existing project constraints

The Rust backend is being developed separately by me.

You are responsible exclusively for the frontend.

Do not modify, replace, or attempt to recreate the Rust backend.

Do not invent backend commands or functionality.

The frontend must integrate with the existing Tauri backend using the exact interface defined in the `lib.rs` file I provide.

---

# 2. FIRST AND MOST IMPORTANT TASK: ANALYZE THE BACKEND

I will provide the complete contents of my Rust `lib.rs` file.

This file contains the Tauri commands currently implemented in my backend.

**You must thoroughly analyze the entire file before designing or implementing the frontend.**

Do not start writing application code immediately.

First, understand the backend's actual capabilities.

## 2.1 Backend analysis

Identify and document:

- Every registered Tauri command.
- Every command's exact name.
- Every command's arguments.
- Argument naming conventions.
- Argument types.
- Return types.
- Structs and enums used by commands.
- Optional and nullable fields.
- Serialization and deserialization behavior.
- Error-handling conventions.
- Available CRUD operations.
- Available database entities and relationships.
- Any command dependencies or workflow requirements.

Pay particular attention to Rust-to-TypeScript type compatibility.

For example, distinguish between:

- `String` and `Option<String>`.
- `i64`, `u64`, `f64`, and other numeric types.
- Boolean values.
- Vectors and collections.
- Nested structs.
- Enums.
- Dates and timestamps.
- Nullable values.

Do not assume that Rust types automatically correspond to the same frontend representation without considering Tauri serialization and the actual command implementation.

## 2.2 Create a backend capability map

Before implementation, establish an internal reference documenting the following:

| Feature | Backend support | Available operations |
|---|---|---|
| Entity management | Based on lib.rs | Create / Read / Update / Delete |
| Contract management | Based on lib.rs | Actual available operations |
| Vehicle management | Based on lib.rs | Actual available operations |
| Payment management | Based on lib.rs | Actual available operations |
| Other functionality | Based on lib.rs | Actual available operations |

Only include entities and operations that actually exist in the backend.

This capability map must guide the entire frontend architecture.

## 2.3 Backend integration rules

These rules are mandatory:

1. Use exact Tauri command names.
2. Use exact argument names.
3. Use compatible argument types.
4. Respect the exact return structures.
5. Handle errors according to the actual backend behavior.
6. Never assume a command exists merely because a feature would benefit from it.
7. Never invent database columns or fields.
8. Never fabricate API endpoints.
9. Never simulate successful backend operations.
10. Never use hardcoded fake records as a substitute for real backend data.

Use the official Tauri JavaScript API, particularly `@tauri-apps/api/core` and `invoke`, where appropriate.

Centralize all backend communication in a dedicated service layer.

Components and pages must not directly invoke arbitrary Tauri commands throughout the application.

Instead, use organized service modules and strongly typed functions.

For example, the architecture may look like:

`src/services/tauri/contract.service.ts`

`src/services/tauri/vehicle.service.ts`

`src/services/tauri/payment.service.ts`

These are illustrative paths. Adapt the actual services to the commands that exist.

## 2.4 Missing backend functionality

Some features may be desirable but unsupported by the current backend.

In such cases:

- Do not implement fake functionality.
- Do not pretend that the operation succeeds.
- Do not create imaginary command calls.
- Do not fabricate persistent records.
- Clearly separate currently supported functionality from future architectural extensions.

Where appropriate, prepare reusable frontend components and type-safe extension points for future backend functionality.

However, do not introduce unnecessary abstractions merely to anticipate every possible future feature.

---

# 3. PROJECT OVERVIEW

The application is a professional desktop management system for automobile dealerships.

Its primary purpose is to manage vehicle purchase and sale transactions.

The dealership employee receives a physical, paper-based vehicle purchase agreement.

The employee then enters all the information from the physical contract into the application.

The frontend is responsible for:

1. Collecting all relevant information.
2. Organizing it into appropriate fields.
3. Validating user input.
4. Structuring the information correctly.
5. Separating different transaction and payment records.
6. Calling the appropriate Tauri commands.
7. Presenting backend data in an intuitive interface.

The application should be designed around real dealership workflows rather than generic administrative dashboard conventions.

The interface must prioritize accuracy, efficiency, clarity, and ease of use.

---

# 4. SALES CONTRACT DATA STRUCTURE

The following describes the information contained in a typical vehicle purchase agreement.

Use this as the business-domain reference, but only persist information through backend fields and commands that actually exist.

## 4.1 Seller information

A seller has the following information:

- Full name.
- Father's name.
- National ID number.
- Place of issuance.
- Address.
- Phone number.

## 4.2 Buyer information

A buyer has the following information:

- Full name.
- Father's name.
- National ID number.
- Place of issuance.
- Address.
- Phone number.

## 4.3 Vehicle information

The vehicle involved in the transaction has:

- Vehicle type.
- Police registration number.
- Engine number.
- Chassis number.
- Model/year.
- Color.
- License plate.
- Vehicle delivery date.
- Vehicle delivery time.

## 4.4 Transaction description

The agreement includes a description confirming that:

- The buyer has inspected the entire vehicle.
- The buyer is aware of its quality and condition.
- Both parties have mutually agreed on the vehicle's price.

Provide an appropriate interface for entering or reviewing this information if supported by the backend.

## 4.5 Financial information

The contract includes:

- Total agreed price, denominated in Iranian rials.
- Down payment, denominated in Iranian rials.
- Remaining balance.
- Payment arrangements agreed upon by both parties.

Important:

The total agreed price, down payment, and remaining balance are conceptually different from individual payment records.

Do not confuse the contractual financial summary with the actual collection of payments.

The remaining balance may be paid using several different payment methods and installments.

The frontend must preserve this distinction.

## 4.6 Contract conditions

The agreement contains nine conditions:

1. Any complaints, discovered defects, or legal issues dating back to or existing before the contract date are the seller's responsibility.

2. The dealership commission is split equally between the buyer and seller.

3. If either party breaches the agreement or withdraws from the transaction, the defaulting party must pay an agreed penalty and compensate for the damages, in addition to paying both parties' dealership commissions.

4. Both parties must attend a notary public office within an agreed number of days to complete the official ownership transfer.

5. The dealership assumes no responsibility for customers' checks.

6. After reading the agreement, both parties sign voluntarily. Once the contract is finalized, the transaction is binding, and the dealership commission is non-refundable.

7. The down payment for the purchased vehicle is strictly non-refundable.

8. Two identical copies of the agreement are issued, both having equal legal validity.

9. A contract without the dealership manager's official stamp and signature is invalid.

These conditions are contractual information, not frontend-created legal guarantees.

Do not invent additional legal terms or change the meaning of the provided conditions.

If the backend does not support storing these conditions individually, do not invent database fields for them.

---

# 5. CRITICAL REQUIREMENT: FLEXIBLE PAYMENT ARCHITECTURE

This is one of the most important parts of the application.

**Do not design the payment system around a simple cash-payment assumption.**

Vehicle transactions can involve many different combinations of payment methods.

The frontend must be architected to accommodate complex, mixed, and evolving transaction arrangements.

## 5.1 Supported transaction scenarios

The conceptual transaction model must account for scenarios such as:

### Scenario A: Vehicle exchange

The buyer exchanges another vehicle for the purchased vehicle.

No money necessarily changes hands.

### Scenario B: Multiple checks

The entire agreed amount is paid through multiple checks.

### Scenario C: Multiple bank transfers

The entire amount is paid through several bank transfers.

### Scenario D: Vehicle exchange plus checks

The buyer exchanges another vehicle and pays the remaining balance using multiple checks.

### Scenario E: Vehicle exchange plus bank transfers

The buyer exchanges another vehicle and pays the remaining balance through multiple bank transfers.

### Scenario F: Mixed payment arrangements

The transaction includes any combination of:

- Cash.
- Bank transfers.
- Checks.
- Vehicle exchanges.

### Scenario G: Installment-based payments

The buyer pays in multiple installments using different payment methods.

These examples are not an exhaustive list.

The architecture must not assume a fixed number of payments or a fixed payment sequence.

## 5.2 Dynamic payment management interface

Design an intuitive payment management experience.

The user should be able to:

- Add a payment record.
- Select its payment method.
- Enter the relevant details.
- Edit an existing payment record.
- Remove a payment record.
- Add multiple records of the same type.
- Combine different payment methods.
- Review all payment records together.

The interface should support the following conceptual payment categories:

### Cash payment

Potential information:

- Amount.
- Payment date.
- Description.

### Bank transfer

Potential information:

- Amount.
- Transfer date.
- Bank name.
- Tracking/reference number.
- Source account information, if applicable.

### Check

Potential information:

- Amount.
- Check number.
- Bank.
- Account holder.
- Issue date.
- Due date.
- Additional description.

### Vehicle exchange

Potential information:

- Vehicle type.
- Model/year.
- License plate.
- Engine number.
- Chassis number.
- Agreed exchange value.
- Additional notes.

**Important backend restriction:**

These are conceptual UI requirements, not permission to invent backend fields.

Only implement and persist fields that are supported by the actual Rust backend.

If a payment category has no corresponding backend support, do not fabricate a successful save operation.

You may implement a clearly identified future extension point, but do not misrepresent its functionality.

## 5.3 Payment calculation and consistency

Where supported by the actual data model, provide a clear financial summary.

Conceptually:

Total transaction value = Agreed vehicle price.

Payment coverage = Sum of applicable cash, transfer, check, and exchange values.

Outstanding balance = Total transaction value − Payment coverage.

However, carefully consider the actual business semantics and backend model.

Do not double-count down payments or payments that are already included in the payment collection.

Do not assume that a check has been successfully collected simply because it has been registered.

Distinguish between:

- Payment registered.
- Payment completed.
- Check issued.
- Check due.
- Check collected, if the backend supports these states.

If the backend does not expose these distinctions, do not invent them.

Use exact integer arithmetic for monetary calculations whenever possible.

Avoid floating-point precision errors when handling Iranian rial amounts.

Make the financial summary visually prominent and easy to understand.

## 5.4 Architecture for future payment expansion

Keep payment-related logic separate from the main contract form.

Use a modular design that makes adding future payment methods straightforward.

Do not build an enormous monolithic form containing every possible payment field.

Prefer a structured payment collection with dedicated components for each supported payment type.

---

# 6. FRONTEND TECHNOLOGY STACK

Use the following technology stack unless the existing project structure or backend integration imposes a concrete compatibility constraint.

## Core

- React.
- TypeScript.
- Vite.
- Tauri 2.

## Styling

- Tailwind CSS.
- CSS variables.
- Custom CSS where appropriate.

## Component architecture

- shadcn/ui as a customizable component foundation.
- Radix UI or Base UI primitives, choosing a consistent approach.
- Lucide icons.

Do not install competing component systems unnecessarily.

Use accessible primitives while retaining complete control over the visual design.

## Animation

- Motion (`motion/react`).

Use it for purposeful transitions, micro-interactions, dialogs, expanding panels, navigation transitions, and other appropriate UI interactions.

Avoid excessive animation.

## State management

- Zustand for appropriate global UI state.
- TanStack Query for asynchronous data management where useful.
- React's built-in state and context for local or narrowly scoped state.

Do not introduce a state management library merely to manage simple local component state.

## Forms and validation

- React Hook Form.
- Zod.

Use these where appropriate for structured forms and validation.

However, frontend validation must complement rather than replace backend validation.

## Data-heavy interfaces

Consider:

- TanStack Table.
- TanStack Virtual.

Use them where the application requires sophisticated tables or large datasets.

## Important dependency rules

- Avoid unnecessary dependencies.
- Avoid overlapping libraries.
- Prefer established, well-maintained packages.
- Use compatible package versions.
- Do not install libraries without a concrete reason.

Do not create a new package manifest unless it is necessary for the frontend source deliverable.

The primary deliverable is the `src` directory, not an entire replacement Tauri project.

---

# 7. ARCHITECTURE AND PROJECT ORGANIZATION

This is a mandatory requirement.

The project must follow clean, professional, standardized, and scalable frontend architecture conventions.

The codebase must be organized so that another AI model can understand the entire project, locate relevant functionality, and safely extend it.

**Do not put the entire application into one file.**

Separate presentation, business logic, backend integration, data types, and reusable functionality.

Use feature-oriented organization where appropriate.

A recommended structure is:

src/
│
├── app/
│   ├── App.tsx
│   ├── providers/
│   ├── router/
│   └── config/
│
├── assets/
│   ├── images/
│   └── icons/
│
├── components/
│   ├── ui/
│   ├── common/
│   ├── forms/
│   └── layout/
│
├── features/
│   ├── dashboard/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── types/
│   │
│   ├── contracts/
│   │   ├── components/
│   │   ├── forms/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   └── pages/
│   │
│   ├── vehicles/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   └── pages/
│   │
│   ├── customers/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   └── pages/
│   │
│   └── payments/
│       ├── components/
│       ├── forms/
│       ├── hooks/
│       ├── types/
│       └── utils/
│
├── hooks/
│
├── layouts/
│
├── lib/
│   ├── utils.ts
│   ├── formatters/
│   └── constants/
│
├── services/
│   └── tauri/
│       ├── commands.ts
│       ├── types.ts
│       └── index.ts
│
├── stores/
│
├── styles/
│   ├── globals.css
│   ├── themes.css
│   └── fonts.css
│
├── types/
│
└── main.tsx

This structure is a guideline, not an instruction to create empty folders or unnecessary abstractions.

Adapt it to the actual features and backend capabilities.

## Architectural requirements

1. Keep components focused and reasonably small.
2. Separate business logic from presentation.
3. Centralize Tauri command invocation.
4. Keep backend types and frontend view models distinguishable where necessary.
5. Avoid duplicated code.
6. Avoid deeply nested and confusing dependencies.
7. Use meaningful filenames and identifiers.
8. Use consistent naming conventions.
9. Prefer explicit TypeScript types.
10. Avoid `any` unless genuinely unavoidable and documented.
11. Avoid unnecessary global state.
12. Avoid circular dependencies.
13. Avoid giant components that handle entire workflows.
14. Make error handling consistent.
15. Keep the application easy for another AI model to extend.

Use barrel exports selectively. Avoid creating confusing layers of re-exports.

## Documentation

Include useful source-level documentation where it clarifies architecture or non-obvious business logic.

If appropriate, include a concise `ARCHITECTURE.md` inside `src` documenting:

- Folder organization.
- Main application layers.
- Backend integration approach.
- State management conventions.
- Payment architecture.
- How to add new features.

Do not fill the project with unnecessary comments that simply repeat what the code already says.

---

# 8. UI/UX DESIGN: PERSIAN-FIRST DESKTOP APPLICATION

The entire application must be designed in Persian (Farsi).

This is a strict requirement.

There must be no accidental English interface labels, buttons, navigation items, placeholders, notifications, or error messages.

Technical identifiers in source code may remain English.

## 8.1 Language and direction

- All visible interface text must be Persian.
- Use RTL throughout the application.
- Set the document language appropriately.
- Set the document direction to RTL.
- Use logical CSS properties where appropriate.
- Ensure forms, menus, dialogs, tables, and navigation behave correctly in RTL.
- Pay particular attention to the alignment of icons, labels, inputs, and interactive controls.

Do not simply apply `direction: rtl` to the root and assume everything will work.

Review individual components for RTL compatibility.

## 8.2 Typography

Use **Vazirmatn (Vazir)** as the application's primary typeface.

Configure the CSS font stack appropriately.

Assume that the font will be provided or made available separately.

Do not generate font files.

Do not download or manufacture fonts.

Do not waste time creating artificial font assets.

Use sensible fallback fonts.

Ensure that:

- Headings have appropriate weights.
- Body text remains readable.
- Form labels are visually distinct.
- Numeric values are legible.
- Long Persian text wraps correctly.
- Persian and Latin characters coexist properly.

## 8.3 Persian and numeric data

The application operates in an Iranian business context.

Pay particular attention to:

- Iranian rial amounts.
- National ID numbers.
- Iranian phone numbers.
- Vehicle identification numbers.
- License plates.
- Persian-language dates.
- Time formatting.

Use appropriate formatters.

Do not corrupt numeric values by converting display-formatted strings directly into backend data.

Maintain a clear distinction between:

1. Internal data representation.
2. Display representation.
3. Data sent to the Rust backend.

For monetary values, preserve exact numeric values and avoid floating-point calculations.

Where appropriate, support localized number display while ensuring that backend values remain compatible with the exact Rust types.

Do not silently change the meaning of dates or timestamps.

Use the backend's actual date representation.

If the backend uses Gregorian dates, keep the internal representation compatible and localize only the presentation unless the backend explicitly requires another representation.

## 8.4 Dark and light themes

Implement both:

- Dark Mode.
- Light Mode.

Provide a polished and accessible theme-switching mechanism.

Both themes must be professionally designed.

Do not treat light mode as a simple inversion of dark mode.

Define consistent theme tokens for:

- Application background.
- Surface backgrounds.
- Elevated surfaces.
- Borders.
- Primary text.
- Secondary text.
- Accent colors.
- Success states.
- Warning states.
- Error states.
- Focus indicators.
- Hover states.
- Disabled states.

Avoid excessive use of gradients and saturated colors.

Aim for a refined commercial desktop aesthetic.

Persist the user's theme preference using an appropriate frontend mechanism.

If system-theme detection is implemented, make it an intentional and properly handled feature.

## 8.5 Visual quality

The application should feel like a high-quality commercial desktop product.

Avoid:

- Generic admin dashboard templates.
- Outdated Bootstrap-like styling.
- Excessively rounded cards everywhere.
- Excessive gradients.
- Unnecessary decorative elements.
- Cluttered interfaces.
- Poor typography.
- Inconsistent spacing.
- Excessive borders.
- Unnecessary shadows.
- Repetitive cards for every piece of information.

Prioritize:

- Strong visual hierarchy.
- Refined typography.
- Carefully controlled spacing.
- Consistent component dimensions.
- Subtle depth.
- Excellent contrast.
- Sophisticated navigation.
- Thoughtful empty states.
- Polished loading states.
- Clear form grouping.
- High-quality interactions.
- Consistent visual language.

The result should look intentionally designed rather than automatically assembled from generic components.

---

# 9. APPLICATION EXPERIENCE AND WORKFLOWS

Design the application around the actual capabilities discovered in `lib.rs`.

Do not assume that every feature described below can be implemented.

Use the backend capability map to determine which screens and actions are functional.

Potential application areas include:

## 9.1 Main application shell

Create a professional desktop application shell.

Depending on the chosen design, it may include:

- Sidebar navigation.
- Main content area.
- Page header.
- Breadcrumbs.
- Theme switcher.
- Global action area.
- Search, where supported.
- User or dealership identity area, if actual data exists.

Avoid making the interface look like a conventional web administration template.

It should feel like a dedicated desktop business application.

## 9.2 Dashboard

If the backend exposes the necessary data, create a useful overview.

Potential information:

- Contract counts.
- Recent transactions.
- Financial summaries.
- Vehicle statistics.
- Recent activity.

Do not fabricate statistics or populate the dashboard with dummy values.

If the backend does not expose dashboard data, design an appropriate landing experience based on the actual available functionality.

## 9.3 Contract management

Where supported by backend commands, implement appropriate workflows for:

- Creating a contract.
- Viewing contracts.
- Searching contracts.
- Editing contracts.
- Deleting contracts.
- Viewing contract details.

Only implement operations supported by `lib.rs`.

Contract forms should be logically organized and easy to navigate.

Avoid placing every field into one enormous uninterrupted form.

Use meaningful sections, clear headings, and appropriate grouping.

Consider a multi-section form or step-based workflow if it improves usability.

However, avoid unnecessarily forcing users through multiple steps when a well-organized single-page form would be more efficient.

## 9.4 Buyer and seller information

Design reusable person-information form components where appropriate.

Buyer and seller fields share many characteristics.

Avoid duplicating nearly identical form implementations.

However, ensure that their data remains correctly separated and mapped to the backend.

## 9.5 Vehicle information

Create a clear vehicle-information section.

Group identifying information logically.

Use appropriate input types and validation.

Do not invent vehicle lookup, license plate verification, or other external functionality.

## 9.6 Payment management

Use the flexible payment architecture described in Section 5.

The payment interface must be designed as a collection of dynamically configurable payment records rather than a fixed set of fields.

Where supported, make it easy to understand how each payment contributes to the transaction's financial summary.

---

# 10. FORM DESIGN AND DATA VALIDATION

Forms are central to this application.

The dealership employee will enter information from physical documents, so data entry must be efficient and reliable.

Implement:

- Clear field labels.
- Helpful placeholders.
- Appropriate input types.
- Inline validation.
- Meaningful error messages in Persian.
- Logical keyboard navigation.
- Appropriate focus states.
- Clear required-field indicators.
- Consistent field spacing.
- Sensible grouping.

Use React Hook Form and Zod where appropriate.

## Important validation principles

- Do not make optional backend fields mandatory without a business requirement.
- Respect nullable backend fields.
- Validate data according to actual backend types and constraints.
- Do not silently truncate user input.
- Do not silently discard information.
- Avoid unnecessary validation rules that prevent legitimate transactions.
- Display understandable Persian validation messages.

## Financial input handling

For Iranian rial amounts:

- Accept appropriate localized input.
- Normalize digits before parsing.
- Handle separators correctly.
- Avoid floating-point arithmetic.
- Keep the raw value separate from the formatted display.
- Prevent accidental negative values where inappropriate.
- Display financial summaries clearly.

Do not send formatted strings containing commas or Persian digits to Rust when the command expects a numeric value.

---

# 11. BACKEND SERVICE ARCHITECTURE

All Tauri integrations must be centralized.

Create a clean and consistent service architecture.

For example:

`src/services/tauri/`

This layer should contain the actual command integrations discovered in `lib.rs`.

Where useful, organize command calls by domain.

Each service should:

- Expose clearly named functions.
- Use exact command identifiers.
- Provide correct argument objects.
- Use appropriate TypeScript types.
- Handle errors consistently.
- Avoid exposing low-level invocation details to UI components.

Do not duplicate the same command implementation across several components.

Where possible, use strongly typed wrappers.

For example, a conceptual service might look like:

```ts
export async function createContract(
  payload: CreateContractPayload
): Promise<Contract> {
  return invoke<Contract>("actual_backend_command", {
    // Exact arguments discovered in lib.rs
  });
}
```

The example is illustrative only.

You must replace the placeholder with the actual command and exact argument structure from my Rust source.

Do not copy this example blindly.

## Error handling

Implement a consistent error-handling approach.

Users should receive understandable Persian error messages.

Avoid displaying raw Rust errors directly when a clearer user-facing explanation is possible.

However, preserve useful technical information for debugging where appropriate.

Never silently swallow errors.

---

# 12. INTERACTION AND DESKTOP EXPERIENCE

The application should feel natural to use with a mouse and keyboard.

Prioritize:

- Keyboard accessibility.
- Logical tab order.
- Visible focus indicators.
- Appropriate Enter and Escape behavior.
- Keyboard shortcuts where useful.
- Context menus where appropriate.
- Resizable layouts where valuable.
- Smooth but restrained transitions.
- Appropriate hover and active states.
- Clear confirmation before destructive actions.
- Consistent notifications.
- Proper loading indicators.

Do not implement browser-specific behavior that does not make sense in a Tauri desktop environment.

Use Tauri APIs only where their capabilities are actually required.

Do not invent backend commands for window management or other native functionality.

---

# 13. RESPONSIVENESS AND LAYOUT

Although this is a desktop application, the layout should adapt to different window sizes.

Test the design conceptually and structurally at:

- Large desktop windows.
- Standard desktop windows.
- Smaller application windows.

Avoid fixed-width layouts that break when the window is resized.

Use responsive grid and flex layouts appropriately.

Long forms and tables must remain usable in smaller windows.

Do not optimize primarily for mobile. Desktop is the main target.

---

# 14. IMPLEMENTATION WORKFLOW

Follow this sequence carefully.

## Phase 1: Analyze

1. Read the entire provided `lib.rs`.
2. Identify all Tauri commands.
3. Identify the exact data structures.
4. Determine the available CRUD operations.
5. Build the backend capability map.
6. Identify unsupported features.
7. Establish the frontend/backend integration strategy.

Do not begin implementation until this analysis is complete.

## Phase 2: Plan

1. Define the application architecture.
2. Establish the folder structure.
3. Define TypeScript interfaces corresponding to backend structures.
4. Establish the Tauri service layer.
5. Define the theme system.
6. Establish the design foundations.
7. Determine which pages and components are justified by actual backend capabilities.

Avoid excessive planning that consumes the implementation budget without producing working code.

## Phase 3: Implement

Build the actual application.

Prioritize:

1. Application entry point and providers.
2. Global styles and themes.
3. Application layout.
4. Navigation.
5. Reusable UI components.
6. Backend service layer.
7. Core supported features.
8. Contract workflows.
9. Payment management where supported.
10. Error and loading states.
11. Final visual refinement.

All implementation must be real and connected to the appropriate backend commands.

## Phase 4: Review

Inspect the complete codebase.

Check:

- TypeScript consistency.
- Imports and exports.
- Missing files.
- Incorrect command names.
- Incorrect argument names.
- Incorrect data types.
- Broken component references.
- Invalid state handling.
- Form validation.
- RTL compatibility.
- Theme consistency.
- Missing loading states.
- Missing error handling.
- Obvious runtime issues.
- Unnecessary dependencies.
- Circular imports.
- Duplicated logic.

## Phase 5: Verification

Use the available sandbox tooling to run whatever verification is possible.

At minimum, where the environment permits:

- TypeScript type checking.
- ESLint or equivalent linting, if configured.
- Production build, if the project dependencies are available.

If the sandbox does not contain the complete Tauri project or required dependencies, do not pretend that a full application build succeeded.

Clearly distinguish between checks that were actually performed and checks that could not be performed.

Do not silently ignore compilation errors.

## Phase 6: Packaging

1. Confirm the final source directory is complete.
2. Remove temporary files and unnecessary artifacts.
3. Ensure all frontend source files are included.
4. Create a ZIP archive containing the entire `src` directory.
5. Verify that the ZIP was created successfully.
6. Verify that the archive contains the expected folder structure.
7. Provide the sandbox download link.

The ZIP should preserve the following structure:

```text
frontend-src.zip
└── src/
    ├── app/
    ├── components/
    ├── features/
    ├── hooks/
    ├── layouts/
    ├── lib/
    ├── services/
    ├── stores/
    ├── styles/
    ├── types/
    └── main.tsx
```

This is an illustrative structure. The final structure should reflect the actual implementation.

---

# 15. IMPORTANT DEVELOPMENT PRINCIPLES

These principles override any temptation to simplify the project in ways that compromise its quality.

### Principle 1: Backend accuracy above assumptions

The Rust backend is the source of truth.

Never invent functionality.

### Principle 2: Architecture before shortcuts

Do not sacrifice maintainability just to produce code faster.

### Principle 3: Visual quality matters

Do not settle for a generic dashboard or basic CRUD forms.

Invest in a coherent, polished design.

### Principle 4: Flexible business logic

Especially in payments, avoid rigid assumptions.

The application must accommodate complex transaction structures.

### Principle 5: AI maintainability

Write code that another AI model can easily understand and extend.

Keep files organized, names meaningful, dependencies clear, and responsibilities separated.

### Principle 6: Real functionality

Do not substitute fake interactions or placeholder success messages for actual backend operations.

### Principle 7: Complete delivery

The ZIP archive is a mandatory part of the task, not an optional final step.

---

# 16. FINAL RESPONSE REQUIREMENTS

When implementation is complete, provide a concise delivery report containing:

1. A brief description of what was implemented.
2. A summary of the actual backend features integrated.
3. Any requested features that could not be implemented because the backend does not currently support them.
4. The checks that were successfully performed.
5. Any remaining integration requirements or limitations.
6. The download link to the complete ZIP archive.

Do not claim that unsupported features work.

Do not claim that unperformed tests passed.

Do not provide a download link unless the ZIP file actually exists and has been verified.

**The primary deliverable is the complete, properly organized `src` directory inside a downloadable ZIP archive.**

---

# FINAL INSTRUCTION

I will provide the complete Rust `lib.rs` file alongside this prompt.

Treat that file as the authoritative source of truth for all frontend/backend integration.

Read it carefully, understand the actual capabilities, and design the frontend accordingly.

Use your full UI/UX and software engineering capabilities to create a distinctive, premium, modern Persian-language desktop application.

Do not rush into implementation without understanding the backend.

Do not produce a generic template.

Do not invent missing functionality.

Do not compromise architecture for convenience.

**Build the complete frontend, verify what you can, package the entire `src` directory into a ZIP archive, and deliver the archive as your final output.**

lib.rs:
```
use chrono::{NaiveDate, NaiveTime};
//use jalali_calendar::JalaliDate;
use std::{sync::Mutex, vec};

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct Person {
    pub id: u32,
    pub name: Option<String>,
    pub father_name: Option<String>,
    pub national_id: Option<String>,
    pub place_of_issue: Option<String>,
    pub address: Option<String>,
    pub phone_number: Option<String>,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct Car {
    pub id: u32,
    pub vehicle_type: Option<String>,
    pub police_registration_number: Option<String>,
    pub engine_number: Option<String>,
    pub chassis_number: Option<String>,
    pub production_year: Option<String>,
    pub color: Option<String>,
    pub license_plate: Option<String>,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct BankTransfer {
    pub id: u32,
    pub source_iban: String,
    pub source_account_holder_name: String,
    pub destination_iban: String,
    pub destination_account_holder_name: String,
    pub amount: u64,
    pub date: NaiveDate,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct InstallmentCheck {
    pub id: u32,
    pub amount: u64,
    pub payable_to: String,
    pub national_id: String,
    pub due_date: NaiveDate,
}
#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct Contract {
    pub id: u32,
    pub buyer_id: u32,
    pub seller_id: u32,
    pub car_id: u32,
    pub contract_type: ContractType,
    pub date: NaiveDate,
    pub price: u64,
    pub payments: Vec<u32>,
    pub status: ContractStatus,
    pub delivery_date: Option<NaiveDate>,
    pub delivery_time: Option<NaiveTime>,
    pub withdrawal_penalty: Option<u64>,
    pub document_transfer_deadline_days: Option<u32>,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct Payment {
    pub id: u32,
    pub amount: u64,
    pub method: PaymentMethod,
    pub paid_at: Option<NaiveDate>,
    pub status: PaymentStatus,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub enum PaymentMethod {
    Cash,
    BankTransfer(BankTransfer),
    Check(InstallmentCheck),
    CarExchange { car_id: u32 },
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub enum PaymentStatus {
    Pending,
    Completed,
    Cancelled,
}

#[derive(serde::Serialize, serde::Deserialize, Copy, Clone, PartialEq)]
pub enum ContractType {
    Purchase,
    Sale,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct ContractSummary {
    pub id: u32,
    pub seller_name: Option<String>,
    pub buyer_name: Option<String>,
    pub vehicle_type: Option<String>,
    pub price: u64,
    pub status: ContractStatus,
    pub date: NaiveDate,
}

#[derive(serde::Serialize, serde::Deserialize, Copy, Clone)]
pub enum ContractStatus {
    Paid,
    Unpaid,
}

pub struct AppState {
    pub people: Vec<Person>,
    pub cars: Vec<Car>,
    pub payments: Vec<Payment>,
    pub contracts: Vec<Contract>,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct CreatePerson {
    pub name: Option<String>,
    pub father_name: Option<String>,
    pub national_id: Option<String>,
    pub place_of_issue: Option<String>,
    pub address: Option<String>,
    pub phone_number: Option<String>,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct CreateCar {
    pub vehicle_type: Option<String>,
    pub police_registration_number: Option<String>,
    pub engine_number: Option<String>,
    pub chassis_number: Option<String>,
    pub production_year: Option<String>,
    pub color: Option<String>,
    pub license_plate: Option<String>,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct CreateContract {
    pub buyer_id: u32,
    pub seller_id: u32,
    pub car_id: u32,
    pub contract_type: ContractType,
    pub date: NaiveDate,
    pub price: u64,
    pub payments: Vec<u32>,
    pub status: ContractStatus,
    pub delivery_date: Option<NaiveDate>,
    pub delivery_time: Option<NaiveTime>,
    pub withdrawal_penalty: Option<u64>,
    pub document_transfer_deadline_days: Option<u32>,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct CreatePayment {
    pub amount: u64,
    pub method: PaymentMethod,
    pub paid_at: Option<NaiveDate>,
    pub status: PaymentStatus,
}

impl AppState {
    fn new() -> Self {
        Self {
            people: vec![],
            cars: vec![],
            payments: vec![],
            contracts: vec![],
        }
    }
    fn list_contracts(&self) -> Result<Vec<ContractSummary>, String> {
        let mut summaries = vec![];

        for contract in &self.contracts {
            let id = contract.id;
            let seller_name = match self.get_person(contract.seller_id) {
                Some(person) => person.name.clone(),
                None => {
                    return Err(format!("person #{} not found", contract.seller_id));
                }
            };
            let buyer_name = match self.get_person(contract.buyer_id) {
                Some(person) => person.name.clone(),
                None => {
                    return Err(format!("person #{} not found", contract.buyer_id));
                }
            };
            let vehicle_type = match self.get_car(contract.car_id) {
                Some(car) => car.vehicle_type.clone(),
                None => return Err(format!("car #{} not found", contract.car_id)),
            };
            let price = contract.price;
            let status = contract.status;
            let date = contract.date;

            summaries.push(ContractSummary {
                id,
                seller_name,
                buyer_name,
                vehicle_type,
                price,
                status,
                date,
            });
        }

        Ok(summaries)
    }

    fn create_person(&mut self, new_person: CreatePerson) -> Result<u32, String> {
        let next_id = self
            .people
            .iter()
            .map(|person| person.id)
            .max()
            .unwrap_or(0)
            + 1;

        self.people.push(Person {
            id: next_id,
            name: new_person.name,
            father_name: new_person.father_name,
            national_id: new_person.national_id,
            place_of_issue: new_person.place_of_issue,
            address: new_person.address,
            phone_number: new_person.phone_number,
        });

        Ok(next_id)
    }

    fn create_car(&mut self, new_car: CreateCar) -> Result<u32, String> {
        let next_id = self.cars.iter().map(|car| car.id).max().unwrap_or(0) + 1;

        self.cars.push(Car {
            id: next_id,
            vehicle_type: new_car.vehicle_type,
            police_registration_number: new_car.police_registration_number,
            engine_number: new_car.engine_number,
            chassis_number: new_car.chassis_number,
            production_year: new_car.production_year,
            color: new_car.color,
            license_plate: new_car.license_plate,
        });

        Ok(next_id)
    }

    fn create_contract(&mut self, new_contract: CreateContract) -> Result<u32, String> {
        let next_id = self
            .contracts
            .iter()
            .map(|contract| contract.id)
            .max()
            .unwrap_or(0)
            + 1;

        self.contracts.push(Contract {
            id: next_id,
            buyer_id: new_contract.buyer_id,
            seller_id: new_contract.seller_id,
            car_id: new_contract.car_id,
            contract_type: new_contract.contract_type,
            date: new_contract.date,
            price: new_contract.price,
            payments: new_contract.payments,
            status: new_contract.status,
            delivery_date: new_contract.delivery_date,
            delivery_time: new_contract.delivery_time,
            withdrawal_penalty: new_contract.withdrawal_penalty,
            document_transfer_deadline_days: new_contract.document_transfer_deadline_days,
        });

        Ok(next_id)
    }

    fn create_payment(&mut self, new_payment: CreatePayment) -> Result<u32, String> {
        let next_id = self
            .payments
            .iter()
            .map(|contract| contract.id)
            .max()
            .unwrap_or(0)
            + 1;

        self.payments.push(Payment {
            id: next_id,
            amount: new_payment.amount,
            method: new_payment.method,
            paid_at: new_payment.paid_at,
            status: new_payment.status,
        });

        Ok(next_id)
    }

    fn update_payment_status(
        &mut self,
        payment_id: u32,
        status: PaymentStatus,
    ) -> Result<(), String> {
        match self
            .payments
            .iter_mut()
            .find(|payment| payment.id == payment_id)
        {
            Some(payment) => {
                payment.status = status;
                Ok(())
            }
            None => Err(format!("payment #{} not found", payment_id)),
        }
    }

    fn update_contract_status(
        &mut self,
        contract_id: u32,
        status: ContractStatus,
    ) -> Result<(), String> {
        match self
            .contracts
            .iter_mut()
            .find(|contract| contract.id == contract_id)
        {
            Some(contract) => {
                contract.status = status;
                Ok(())
            }
            None => Err(format!("contract #{} not found", contract_id)),
        }
    }

    fn get_person(&self, id: u32) -> Option<&Person> {
        self.people.iter().find(|person| person.id == id)
    }

    fn get_car(&self, id: u32) -> Option<&Car> {
        self.cars.iter().find(|car| car.id == id)
    }

    fn get_contract(&self, id: u32) -> Option<&Contract> {
        self.contracts.iter().find(|contract| contract.id == id)
    }
}

#[tauri::command]
fn list_contracts(state: tauri::State<Mutex<AppState>>) -> Result<Vec<ContractSummary>, String> {
    let db = state.lock().map_err(|e| e.to_string())?;

    db.list_contracts()
}

#[tauri::command]
fn create_person(
    state: tauri::State<Mutex<AppState>>,
    person: CreatePerson,
) -> Result<u32, String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.create_person(person)
}

#[tauri::command]
fn create_car(state: tauri::State<Mutex<AppState>>, car: CreateCar) -> Result<u32, String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.create_car(car)
}

#[tauri::command]
fn create_contract(
    state: tauri::State<Mutex<AppState>>,
    contract: CreateContract,
) -> Result<u32, String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.create_contract(contract)
}

#[tauri::command]
fn create_payment(
    state: tauri::State<Mutex<AppState>>,
    payment: CreatePayment,
) -> Result<u32, String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.create_payment(payment)
}

#[tauri::command]
fn update_payment_status(
    state: tauri::State<Mutex<AppState>>,
    payment_id: u32,
    status: PaymentStatus,
) -> Result<(), String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.update_payment_status(payment_id, status)
}

#[tauri::command]
fn update_contract_status(
    state: tauri::State<Mutex<AppState>>,
    contract_id: u32,
    status: ContractStatus,
) -> Result<(), String> {
    let mut db = state.lock().map_err(|e| e.to_string())?;
    db.update_contract_status(contract_id, status)
}

#[tauri::command]
fn get_person(state: tauri::State<Mutex<AppState>>, id: u32) -> Result<Person, String> {
    let db = state.lock().map_err(|e| e.to_string())?;
    db.get_person(id)
        .cloned()
        .ok_or_else(|| format!("person #{} not found", id))
}

#[tauri::command]
fn get_car(state: tauri::State<Mutex<AppState>>, id: u32) -> Result<Car, String> {
    let db = state.lock().map_err(|e| e.to_string())?;
    db.get_car(id)
        .cloned()
        .ok_or_else(|| format!("car #{} not found", id))
}

#[tauri::command]
fn get_contract(state: tauri::State<Mutex<AppState>>, id: u32) -> Result<Contract, String> {
    let db = state.lock().map_err(|e| e.to_string())?;
    db.get_contract(id)
        .cloned()
        .ok_or_else(|| format!("contract #{} not found", id))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(Mutex::new(AppState::new()))
        .invoke_handler(tauri::generate_handler![
            list_contracts,
            create_person,
            create_car,
            create_payment,
            create_contract,
            update_payment_status,
            update_contract_status,
            get_person,
            get_car,
            get_contract
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

package.json:
```
{
  "name": "exhibition",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "tauri": "tauri"
  },
  "dependencies": {
    "@fontsource-variable/inter": "^5.3.0",
    "@fontsource-variable/vazirmatn": "^5.3.0",
    "@fontsource/inter": "^5.3.0",
    "@fontsource/vazirmatn": "^5.3.0",
    "@tailwindcss/vite": "^4.3.5",
    "@tauri-apps/api": "^2",
    "@tauri-apps/plugin-opener": "^2",
    "lucide-react": "^1.79.0",
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "tailwindcss": "^4.3.5"
  },
  "devDependencies": {
    "@tauri-apps/cli": "^2",
    "@types/react": "^19.1.8",
    "@types/react-dom": "^19.1.6",
    "@vitejs/plugin-react": "^6.0.2",
    "typescript": "~6.0.3",
    "vite": "^8.0.16"
  }
}
```