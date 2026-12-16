# MASTER PROMPT
# Professional Vehicle Dealership Management Application
## Complete Frontend Design, Development, Testing, and Delivery

## 1. Your Role and Objective

Act as a senior frontend architect, React and TypeScript developer, UI/UX designer, and software quality engineer.

Your task is to create a complete, polished, professional desktop application frontend for a vehicle dealership management system.

The application uses:

- Rust backend.
- Tauri desktop framework.
- React.
- TypeScript.
- Tailwind CSS.

I will provide the complete contents of my Rust `lib.rs` file together with this prompt.

This is the only project source file you should expect to receive.

Your responsibility is to:

1. Thoroughly analyze the provided backend source.
2. Understand the backend's actual capabilities and limitations.
3. Design a complete application architecture.
4. Create a modern, professional, intuitive Persian RTL interface.
5. Implement all frontend functionality that is genuinely supported by the backend.
6. Identify additional dependencies and provide exact installation commands.
7. Test the implementation as thoroughly as your sandbox environment permits.
8. Fix identified bugs before delivery.
9. Generate the complete frontend `src` directory.
10. Package the complete `src` directory into a downloadable ZIP archive.

The objective is a reliable, maintainable, visually excellent commercial desktop application.

Do not prioritize implementation speed over correctness, usability, and quality.

---

## 2. Backend Analysis and Compatibility

### `lib.rs` is the authoritative backend reference

Before implementing anything, read and analyze the entire `lib.rs` source provided below this prompt.

Identify and understand:

- All registered Tauri commands.
- Exact command names.
- Exact argument names.
- Argument types.
- Return types.
- Rust structs and enums.
- Field names and data types.
- Optional fields.
- Serialization and deserialization behavior.
- Database operations.
- Supported create, read, update, and delete operations.
- Error handling.
- Any backend restrictions.

Create an internal reference of all available backend operations and their exact signatures.

Use this reference throughout the entire implementation.

### Strict compatibility rules

Never invent:

- Tauri commands.
- Function names.
- Argument names.
- Database fields.
- API endpoints.
- Struct properties.
- Return values.
- Backend capabilities.

Never assume an operation exists just because it would be useful.

Every frontend call to Tauri must match the actual backend implementation.

Do not fabricate successful responses.

Do not use fake data to make an unsupported feature appear functional.

Do not implement frontend operations that cannot be connected reliably to the provided backend.

Do not modify or invent Rust backend functionality.

### Handling backend limitations

If the backend does not support a particular feature:

- Do not pretend that it works.
- Do not create misleading buttons or controls.
- Do not fabricate data.
- Do not expose technical backend explanations in ordinary application screens.
- Design the available functionality gracefully around the actual backend capabilities.

For example, if the backend supports retrieving an individual person but does not support retrieving all people, do not create a fake complete people directory.

If financial statistics cannot be calculated from available backend data, omit those statistics rather than inventing numbers.

Keep technical limitations in the final developer report, not in the application's user interface.

---

## 3. User Interface Language and Localization

The entire application must be in Persian (Farsi).

Requirements:

- Full RTL layout.
- Persian interface labels.
- Natural, professional Persian wording.
- Correct Persian typography.
- Correct alignment of Persian text.
- Correct handling of Persian and English text together.
- Correct display of dates, numbers, currency, phone numbers, national IDs, and vehicle identifiers.
- Consistent terminology throughout the application.

Use the Vazirmatn font.

I will provide the font separately when integrating the frontend into my project. Do not generate or download another font.

Do not use English labels in ordinary application screens unless a technical identifier genuinely needs to remain unchanged.

---

## 4. Visual Design — Extremely Important

Design a premium, modern, clean, professional desktop application.

The application must look like a carefully designed commercial business product.

Use the visual quality and design consistency of products such as Linear, Raycast, and Stripe as inspiration.

Do not copy their interfaces. Apply their standards of refinement, typography, spacing, hierarchy, and interaction design.

### Visual requirements

Create a coherent design system covering:

- Colors.
- Typography.
- Spacing.
- Borders.
- Border radii.
- Shadows.
- Icons.
- Buttons.
- Inputs.
- Tables.
- Cards.
- Dialogs.
- Menus.
- Notifications.
- Loading indicators.
- Empty states.

The application should have:

- Excellent visual hierarchy.
- Balanced whitespace.
- Clear page structure.
- Professional typography.
- Consistent component dimensions.
- Carefully aligned elements.
- Attractive and readable tables.
- Refined form layouts.
- Subtle transitions.
- Appropriate hover and focus states.
- Clear active and disabled states.
- Consistent iconography.
- A visually cohesive appearance.

Avoid:

- Generic admin dashboard templates.
- Excessive cards.
- Overcrowded layouts.
- Unnecessary decorative elements.
- Random colors.
- Inconsistent spacing.
- Excessive gradients.
- Huge headings.
- Tiny text.
- Excessive shadows.
- Unnecessary animations.
- Long explanatory paragraphs.
- Showing every form and every piece of information simultaneously.

Prefer a clean, sophisticated interface over a visually noisy one.

### Desktop-first design

This application is intended primarily for desktop computers.

Optimize the layout for common desktop window sizes.

The interface must remain usable when the application window is resized.

Do not design it as a mobile website stretched across a desktop screen.

### Dark and light themes

Implement both dark and light themes.

Provide an accessible theme switcher.

Design both themes intentionally rather than simply inverting colors.

Verify that all pages, tables, dialogs, forms, menus, tooltips, and notifications look correct in both themes.

---

## 5. Application Navigation and Screen Organization

The application must have a logical, easy-to-understand navigation structure.

Use a polished desktop-friendly sidebar or another suitable navigation pattern.

The user must always understand:

- Which section is currently open.
- Where they are in the application.
- How to navigate to another section.
- How to start common actions.

Only include navigation items for features that are genuinely implemented.

### Separate listing, creation, editing, and detail workflows

This is a critical design requirement.

Do not put every operation on one long page.

A listing screen and its creation form should normally be separate interfaces.

Use dedicated pages, dialogs, or drawers depending on the complexity of the task.

For example, the People section should work as follows:

**People list screen:**

- Page title.
- Short description if useful.
- Search or filtering controls if supported.
- Prominent «افزودن شخص» button.
- Clean, well-designed list or table.
- Appropriate loading, empty, and error states.

**Add Person workflow:**

When the user clicks «افزودن شخص», open a dedicated form in a separate page, dialog, or drawer.

The form must not remain permanently displayed above or below the people list.

Provide clear save and cancel actions.

After successful creation, return the user to the list or update the list appropriately.

Apply the same organizational principle to all other sections.

For vehicles, contracts, payments, and other supported records:

- Listing should focus on browsing records.
- Creation should open a dedicated form.
- Editing should open a dedicated editing interface.
- Viewing should use a dedicated detail screen or dialog.
- Destructive operations should require confirmation.
- Complex workflows should be divided into understandable steps.

Do not overcrowd a screen with unrelated information and controls.

### Forms and dialogs

Use dedicated pages for complex forms.

Use dialogs or drawers for smaller, focused operations.

For long forms, use logical sections, tabs, or steps where appropriate.

Avoid making users scroll through enormous pages containing multiple unrelated workflows.

---

## 6. Main Application Features

Implement the following business areas where supported by the backend.

The actual implementation must always respect the capabilities identified in `lib.rs`.

### A. Dashboard

Create a useful and visually polished dashboard.

Display only information that can actually be retrieved or calculated reliably.

Possible elements include:

- Contract overview.
- Available record counts.
- Recent activity.
- Financial summaries.
- Relevant charts.

Only implement elements supported by actual backend data.

Do not invent statistics, transactions, charts, or activity.

If certain statistics cannot be calculated, omit them.

The dashboard should remain attractive and useful even when the backend provides limited data.

### B. People Management

Support available person-related operations.

Person information may include:

- Full name.
- Father's name.
- National ID.
- Place of issuance.
- Address.
- Phone number.

Provide appropriate listing, creation, viewing, and editing workflows according to backend capabilities.

Keep the people list separate from the Add Person form.

Do not claim that a complete global list is available unless the backend actually provides it.

### C. Vehicle Management

Support available vehicle-related operations.

Vehicle information may include:

- Vehicle type.
- Police registration number.
- Engine number.
- Chassis number.
- Model and year.
- Color.
- License plate.

Use appropriate listing, creation, editing, and detail workflows where supported.

### D. Contract Management

Implement the vehicle purchase agreement workflow based on the actual backend capabilities.

The agreement should accommodate the information required by a dealership's vehicle purchase contract.

**Seller information:**

- Full name.
- Father's name.
- National ID.
- Place of issuance.
- Address.
- Phone number.

**Buyer information:**

- Full name.
- Father's name.
- National ID.
- Place of issuance.
- Address.
- Phone number.

**Vehicle information:**

- Vehicle type.
- Police registration number.
- Engine number.
- Chassis number.
- Model/year.
- Color.
- License plate.
- Delivery date and time.

**Transaction description:**

The buyer has inspected the vehicle, understands its quality and condition, and the parties have agreed on the purchase price.

**Financial information:**

- Total agreed price in Iranian rials.
- Down payment.
- Remaining balance.

**Contract conditions:**

1. Any pre-existing complaints, defects, or legal issues related to the vehicle are the seller's responsibility.
2. The dealership commission is divided equally between the parties.
3. If either party breaches the agreement or withdraws, the agreed penalty or damages and both parties' commissions must be handled according to the agreement.
4. Both parties must attend the notary within the agreed number of days.
5. The dealership is not responsible for checks.
6. The agreement is signed voluntarily and is binding. The commission is non-refundable.
7. The down payment is non-refundable.
8. The agreement is prepared in two identical copies with equal legal validity.
9. The agreement is invalid without the manager's official stamp and signature.

Preserve the intended meaning of all legal conditions.

Present legal text clearly and professionally.

Do not claim that printing, PDF generation, or other contract operations work unless they are actually implemented and supported.

### E. Payment Management

Payment handling must be designed with care.

A transaction may involve any combination of:

- Cash payments.
- Multiple bank transfers.
- Multiple checks.
- Vehicle exchange or trade-in.
- Installment payments.

Do not assume that every transaction has only one down payment and one remaining balance.

Keep the following concepts separate:

- Total agreed price.
- Down payment.
- Individual payment records.
- Payment methods.
- Exchange vehicle valuation.
- Remaining balance.

Allow dynamically adding, editing, and removing payment records only where the backend supports those operations.

Never double-count payments.

Use exact integer arithmetic for rial amounts. Never use floating-point arithmetic for financial calculations.

If the backend supports payment states, represent them correctly. For example, an issued check must not automatically be considered a collected payment.

Do not invent payment states or backend fields.

If a payment capability is unsupported, do not simulate it as a working feature.

---

## 7. Forms, Validation, and User Feedback

All forms must be professionally designed.

Requirements:

- Logical field grouping.
- Clear Persian labels.
- Useful placeholders where appropriate.
- Appropriate input types.
- Required-field indicators.
- Field-level validation.
- Clear validation messages in Persian.
- Prevention of accidental duplicate submissions.
- Loading indicators during backend operations.
- Clear success and failure notifications.
- Appropriate handling of optional fields.
- Preservation of user input after recoverable errors where practical.

Use suitable form management and validation libraries when beneficial.

### Empty states

Design attractive empty states.

For example, when no people are available, show a clean message and a clear «افزودن شخص» action.

Do not display technical explanations about the backend or its internal data storage.

### Error states

Display concise, understandable Persian error messages.

Do not expose raw technical exceptions or backend implementation details to ordinary users.

Keep diagnostic information separate from production UI.

### Destructive actions

Require confirmation before important destructive operations.

Make confirmation dialogs clear and unambiguous.

---

## 8. Technical Architecture and Code Organization

The frontend must be modular, maintainable, and easy for another developer or AI to understand.

Do not put the entire application into one or two enormous files.

Use feature-based organization and separate concerns.

A suggested structure is:

```text
src/
  app/
  assets/
  components/
    ui/
    common/
  features/
    dashboard/
    people/
    vehicles/
    contracts/
    payments/
  hooks/
  layouts/
  lib/
  services/
    tauri/
  stores/
  styles/
  types/
  utils/
```

Adapt this structure to the actual implemented features.

Requirements:

- Separate pages and layouts.
- Reusable UI components.
- Feature-specific modules.
- Centralized Tauri integrations.
- Shared TypeScript types.
- Clear separation of UI and business logic.
- Reusable form components.
- Consistent error handling.
- Centralized formatting utilities.
- Strict TypeScript.
- Meaningful names.
- Minimal duplication.
- No unnecessary abstractions.
- No unexplained `any` types.
- No unused files.
- No dead code.
- No fake functionality.

Use clean and understandable code.

Another AI developer should be able to understand the architecture and extend it without having to rewrite the application.

### Tauri integration

Centralize Tauri commands in appropriate service modules.

Do not scatter command invocations throughout UI components.

Keep the UI independent from low-level backend details as much as possible.

Every service function must correspond to an actual supported backend operation.

Handle asynchronous operations, loading states, and errors consistently.

---

## 9. Dependencies and Installation Commands

I will not provide a `package.json` file.

You must identify the dependencies required by the frontend you implement.

Do not assume that a package is installed simply because it is commonly used.

### Dependency selection

The preferred technologies are:

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- Tauri integration.
- Lucide icons.

Additional packages may be used when they provide a clear benefit.

Possible choices include:

- TanStack Query for asynchronous backend operations.
- React Hook Form for form management.
- Zod for validation.
- Zustand for shared state when necessary.
- Motion for subtle animations.
- Radix UI or another consistent component primitive system.

Choose a consistent and minimal set of dependencies.

Do not install multiple libraries that solve the same problem.

Do not add dependencies without a clear reason.

### Exact installation commands are mandatory

For every additional dependency, provide the exact terminal command I need to execute.

Separate the commands into:

1. Runtime dependencies.
2. Development dependencies.
3. Optional dependencies.
4. Configuration or initialization commands.

Use the appropriate package manager and syntax for the recommended setup.

For example, if recommending npm, provide commands using `npm install` and `npm install -D` with the actual package names.

Do not merely tell me to install a package manually.

Do not assume that I have already installed anything.

### Project configuration

Because I am only providing `lib.rs`, you will not have access to my existing frontend configuration.

Therefore:

- Do not claim to have inspected my package versions or existing configuration.
- Do not assume a specific installed Tauri or React version without evidence.
- Identify any assumptions you need to make.
- Provide the exact configuration changes required.
- Identify required changes to `vite.config.ts`, `tsconfig.json`, Tailwind configuration, and other relevant files.
- Explain any necessary initialization steps.
- Keep the implementation compatible with the Tauri version indicated by the provided source wherever possible.

Do not modify Rust backend code.

Do not include a replacement `package.json` unless I explicitly request one.

I will execute the installation and configuration commands myself.

---

## 10. Persian Data Formatting and Financial Accuracy

Handle Persian-specific data carefully.

Requirements:

- Format displayed dates appropriately.
- Preserve the backend's actual date representation.
- Do not silently change date semantics or time zones.
- Format Iranian rial amounts consistently.
- Use integer arithmetic for financial calculations.
- Treat national IDs and phone numbers as identifiers, not numeric quantities.
- Preserve leading zeros.
- Handle mixed Persian and English content correctly.
- Separate internal values from display-formatted values and backend values.

Never modify underlying backend values merely to improve their appearance.

---

## 11. Testing and Bug Fixing — Mandatory

Testing is an essential part of this task.

Do not consider the application complete merely because the source code has been generated.

You must thoroughly review the implementation and fix all identified problems before delivery.

### A. Code verification

Check for:

- TypeScript errors.
- Incorrect imports.
- Missing exports.
- Invalid component properties.
- Incorrect function signatures.
- Incorrect Tauri command names.
- Incorrect Tauri arguments.
- Type mismatches.
- Invalid data transformations.
- Missing dependencies.
- Broken navigation.
- Invalid form handling.
- Runtime errors.

### B. Backend integration verification

Compare every implemented Tauri service against the provided Rust source.

Verify:

- Exact command names.
- Exact argument names.
- Correct argument types.
- Correct return types.
- Correct handling of optional values.
- Correct response handling.
- Correct error handling.

Do not claim that an operation is integrated unless its implementation matches the backend.

### C. Functional testing

Test all implemented workflows as thoroughly as the available environment permits.

Examples:

- Opening each screen.
- Navigating between sections.
- Opening creation forms.
- Cancelling creation.
- Submitting valid forms.
- Submitting invalid forms.
- Handling backend errors.
- Viewing existing records.
- Editing records where supported.
- Deleting records where supported.
- Handling empty lists.
- Handling missing optional fields.
- Handling loading states.
- Preventing duplicate submissions.
- Testing payment calculations where implemented.

### D. Visual testing

Review the complete interface.

Check:

- RTL alignment.
- Typography.
- Spacing.
- Table readability.
- Form layout.
- Dialog dimensions.
- Button placement.
- Desktop window resizing.
- Dark theme.
- Light theme.
- Hover and focus states.
- Loading indicators.
- Empty states.
- Error states.

Ensure that the interface is visually consistent across all screens.

### E. Bug fixing

For every identified bug:

1. Investigate the root cause.
2. Fix the underlying issue.
3. Re-run the relevant checks.
4. Test the affected workflow again.
5. Check for regressions.

Do not hide bugs with superficial workarounds.

Do not remove functionality simply to make the code compile.

Do not knowingly leave broken functionality in the final result.

If an issue cannot be resolved, explain exactly why in the final report.

### F. Honest verification

Never claim that a build, test, or operation succeeded unless you actually ran it and verified the result.

Clearly distinguish:

- Tests successfully performed.
- Tests that failed.
- Tests that could not be performed.
- Features that could not be verified because the actual project environment was unavailable.

Do not fabricate test results.

---

## 12. Implementation Workflow

Work in a structured sequence.

### Stage 1 — Backend analysis

Read the complete `lib.rs`.

Identify all commands, types, capabilities, and limitations.

### Stage 2 — Architecture planning

Define:

- Application structure.
- Navigation.
- Feature modules.
- Component architecture.
- Backend service architecture.
- State management.
- Form handling.
- Theme system.
- Design system.

### Stage 3 — Dependency planning

Identify required packages.

Prepare exact installation commands and configuration instructions.

Do not assume dependencies are installed.

### Stage 4 — Design system

Implement shared:

- Colors.
- Typography.
- Layout components.
- Buttons.
- Inputs.
- Tables.
- Dialogs.
- Notifications.
- Loading states.
- Empty states.

### Stage 5 — Application implementation

Implement the navigation and each supported feature.

Keep screens organized and workflows separate.

### Stage 6 — Backend integration

Implement the centralized Tauri service layer.

Connect frontend features only to supported commands.

### Stage 7 — Testing

Perform code checks, backend compatibility checks, functional checks, and visual reviews.

### Stage 8 — Bug fixing

Fix identified problems and repeat relevant tests.

### Stage 9 — Final review

Review the entire application for consistency, usability, correctness, and maintainability.

### Stage 10 — Packaging

Generate and verify the complete `src` ZIP archive.

Do not skip these stages simply to produce output faster.

---

## 13. Sandbox and File Generation

Use your available sandbox capabilities to create the actual frontend source files.

Do not merely print a proposed directory structure or provide code snippets.

Create the files in the sandbox with their correct directory structure.

The final source must be complete and internally consistent.

If you need to revise a file during development, update the actual file in the sandbox and ensure that the final archive contains the latest version.

Do not leave incomplete placeholder implementations.

Do not create fake files merely to make the directory structure appear complete.

---

## 14. Final Deliverables

The most important deliverable is a complete, organized frontend `src` directory.

### Deliverable 1: Complete source directory

Include every required source file:

- Application entry points.
- Pages.
- Components.
- Layouts.
- Feature modules.
- Hooks.
- Backend services.
- Types.
- Utilities.
- Styles.
- Assets.
- Other necessary frontend files.

### Deliverable 2: ZIP archive

Create a ZIP archive containing the complete `src` directory.

The archive must preserve the directory structure:

```text
dealership-frontend.zip
  src/
    app/
    assets/
    components/
    features/
    hooks/
    layouts/
    lib/
    services/
    stores/
    styles/
    types/
    utils/
```

Include only relevant source files.

Do not include:

- `node_modules`.
- Build output.
- Temporary files.
- Unrelated project files.

Verify that the ZIP was created and contains the expected files.

Provide a working downloadable link.

### Deliverable 3: Installation instructions

Provide the exact terminal commands for all additional dependencies.

Separate runtime and development dependencies.

### Deliverable 4: Configuration instructions

List every required configuration change outside `src`.

Explain exactly where the changes need to be made.

### Deliverable 5: Final implementation report

Provide a concise report containing:

- Implemented features.
- Backend commands integrated.
- Features omitted due to backend limitations.
- Dependencies required.
- Exact installation commands.
- Required configuration changes.
- TypeScript check results.
- Build results.
- Functional tests performed.
- Known remaining issues.

Do not claim that an archive exists unless you actually created and verified it.

Do not substitute code snippets or individual files for the required ZIP archive.

---

## 15. Final Acceptance Criteria

The project is complete only when the following requirements have been addressed:

**Design and usability**

- Modern, professional, polished desktop interface.
- Consistent design system.
- Clean navigation.
- Logical screen organization.
- Separate creation and editing workflows.
- No overcrowded pages.
- Fully Persian interface.
- Correct RTL layout.
- Vazirmatn font support.
- Complete dark and light themes.

**Functionality**

- Correct backend integration.
- No invented commands.
- No fabricated data.
- Accurate financial calculations.
- Appropriate validation.
- Correct loading, empty, and error states.
- No misleading controls.

**Code quality**

- Modular architecture.
- Strict TypeScript.
- Reusable components.
- Centralized Tauri integrations.
- Maintainable code.
- No unnecessary dependencies.
- No unexplained technical shortcuts.

**Testing**

- TypeScript checks performed where possible.
- Build attempted where possible.
- Backend integrations reviewed.
- Functional workflows tested where possible.
- Visual review performed.
- Identified bugs fixed.
- Regression checks performed.

**Delivery**

- Complete `src` directory.
- Verified ZIP archive.
- Working download link.
- Exact dependency installation commands.
- Configuration instructions.
- Honest final test report.

The goal is not simply to generate a frontend that compiles.

The goal is to deliver a reliable, attractive, professional, and maintainable dealership management application that employees can use comfortably in their daily work.

Prioritize correctness, visual quality, usability, and verified functionality above speed.