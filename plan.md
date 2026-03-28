## Plan: Admin Figma to Angular 18 Migration

Translate the five TSX admin screens into five Angular pages under the pages feature structure, while preserving visual parity and applying strict Angular 18 architecture (container/presentational split, standalone + OnPush + signals, layered data flow via facade/service/repository). The recommended approach is to build shared UI primitives first, then implement each page as a thin container orchestrating presentational components, and verify parity page-by-page against the TSX source.

**Steps**
1. Phase 0 - Baseline, constraints, and acceptance definition
2. Phase 1 - Feature architecture and folder blueprint
3. Phase 2 - Domain models, constants, and typing foundation
4. Phase 3 - Data layer (Repository -> Service -> Facade)
5. Phase 4 - Shared UI primitives and admin shell composition
6. Phase 5 - Page 1 implementation: Dashboard
7. Phase 6 - Page 2 implementation: Pharmacy Validation
8. Phase 7 - Page 3 implementation: Statistics
9. Phase 8 - Page 4 implementation: System Rules
10. Phase 9 - Page 5 implementation: User Management
11. Phase 10 - Routing integration and lazy loading
12. Phase 11 - Pixel parity hardening and responsive tuning
13. Phase 12 - Verification matrix (functional, visual, accessibility, quality)
14. Phase 13 - Final cleanup, documentation, and handoff

**Phase 0 - Baseline, constraints, and acceptance definition**
1. Create a migration checklist from the five source files in admin-figma and list every visual/interaction element that must exist in Angular output.
2. Define hard acceptance criteria for each page:
3. Visual parity target: spacing, typography, color, border radius, icon sizing, hover/focus states.
4. Behavior parity target: search/filter behavior, status updates, modal open/close logic, mobile table-to-card fallback.
5. Architectural target: no business logic in presentational components; all state and mutations through facade.
6. Confirm final route map and URL contract:
7. /admin/dashboard
8. /admin/pharmacies
9. /admin/statistics
10. /admin/rules
11. /admin/users
12. Confirm explicit non-goals for this batch:
13. No backend integration (mock/local data only in repository layer).
14. No unit tests (explicit user instruction).
15. No redesign or UX reinterpretation.
16. Capture known repository risk before implementation starts: existing style budget issue in legal-document styles is unrelated and should not be treated as regression from admin work.

**Phase 1 - Feature architecture and folder blueprint**
1. Create admin feature folders under pages and keep structure feature-based, not type-based.
2. Define page-level container vs presentational boundaries for each admin route.
3. For each page, list child components and classify them:
4. Container component: owns page signal state, calls facade methods, composes dumb components.
5. Presentational component: input/output only, no service injection, no business logic.
6. Define shared cross-page components once and reuse everywhere:
7. Admin page header block (title + subtitle)
8. Alert banner (success/warning/error)
9. Stat/KPI card
10. Search + filter toolbar
11. Status badge
12. Empty state panel
13. Confirmation modal
14. Decide where to place admin-specific reusable pieces:
15. shared/components/admin for generic reusable admin UI primitives.
16. pages/admin/<feature>/components for feature-private presentational blocks.
17. Keep root singleton utilities and data orchestrators under core/admin.
18. Define naming convention for consistency:
19. <feature>-page.component.ts for containers.
20. <feature>-<block>.component.ts for presentational components.
21. *.model.ts for model files.
22. *.facade.ts, *.service.ts, *.repository.ts for layered logic.

**Phase 2 - Domain models, constants, and typing foundation**
1. Create dedicated model files under core/admin/models with zero any/Object usage.
2. Split models by concern to keep SRP and file readability:
3. pharmacy.model.ts
4. user.model.ts
5. statistics.model.ts
6. system-rule.model.ts
7. admin-shared-ui.model.ts (badge/card/filter DTOs)
8. Define strict unions/enums for fixed fields:
9. PharmacyStatus: pending | approved | rejected
10. UserRole: pharmacien | patient
11. FilterMode variants for page filters
12. Create constants files for hardcoded labels and magic values:
13. admin-routes.constants.ts
14. admin-status.constants.ts
15. admin-chart-colors.constants.ts
16. admin-typography.constants.ts (if needed for repeated typography tokens)
17. Add mapping functions at boundary (DTO -> model) even with local mock data to preserve future backend compatibility.
18. Add utility pure pipes for display transformation where needed:
19. Date formatting pipe.
20. Status label pipe.
21. Role label pipe.
22. Keep all pipes pure and standalone.

**Phase 3 - Data layer (Repository -> Service -> Facade)**
1. Implement Repository layer under core/admin/repositories:
2. admin-dashboard.repository.ts (reads dashboard/statistics datasets)
3. pharmacy-validation.repository.ts (pharmacy list and update actions)
4. user-management.repository.ts (user list + active toggle)
5. system-rules.repository.ts (rules list + save)
6. Repository responsibility: data read/write abstraction only, no UI state.
7. Implement Service layer under core/admin/services:
8. Apply business rules and transformations.
9. Enforce immutability on updates.
10. Handle potential async errors at source using RxJS catchError (even if mocked via of()).
11. Expose typed methods only.
12. Implement Facade layer under core/admin/facades:
13. One facade per feature page (dashboard, pharmacies, statistics, rules, users).
14. Hold state via signal(), computed(), and derived selectors.
15. Expose readonly state signals to containers.
16. Expose command methods for user actions (approve/reject, save rules, toggle user).
17. Add explicit loading/error/success state signals for every operation.
18. Ensure containers consume facade only; containers must not directly call repository/service.
19. Use inject() everywhere for dependency injection.
20. Ensure providedIn root for shared singleton facades/services unless narrower scope is justified.

**Phase 4 - Shared UI primitives and admin shell composition**
1. Reuse existing AuthHeader component directly by extending input contract only if strictly required for admin title/badge variants.
2. Do not duplicate header component logic; adapt with additional optional inputs or wrapper composition.
3. Build shared admin presentational primitives in shared/components/admin:
4. admin-page-header component (title, subtitle)
5. admin-alert-banner component (type, message, icon)
6. admin-stat-card component (icon, value, label, trend optional)
7. admin-status-badge component (tokenized status styles)
8. admin-search-filter-bar component (search + selectable chips/buttons)
9. admin-confirm-modal component (title, text, confirm/cancel)
10. admin-empty-state component (icon + message)
11. Keep all shared components standalone and OnPush.
12. Use signal-based input()/output() API consistently.
13. Use @if and @for only in templates and always include track in @for.
14. Move non-trivial formatting out of templates into pure helpers or pipes.
15. Create admin-shell page container for layout composition:
16. Header region (reused AuthHeader).
17. Main content region with router outlet.
18. Optional side navigation region only if present in source design requirements.
19. Keep shell free of feature business logic.

**Phase 5 - Page 1 implementation: Dashboard**
1. Create container: dashboard-page.component.ts under pages/admin/dashboard.
2. Wire dashboard facade signals for KPI data, monthly chart, top medications, pending pharmacies.
3. Build feature-presentational components:
4. dashboard-kpi-grid component.
5. dashboard-monthly-activity-card component.
6. dashboard-top-medications-card component.
7. dashboard-pending-pharmacies component.
8. Reproduce exact section order and hierarchy from source TSX.
9. Implement pending list conditional rendering with @if.
10. Add navigation output from pending widget to pharmacies page via container route command.
11. Keep chart configuration centralized in constants/service for maintainability.
12. Verify mobile and desktop breakpoints replicate the source behavior.

**Phase 6 - Page 2 implementation: Pharmacy Validation**
1. Create container: pharmacy-validation-page.component.ts.
2. Manage local UI state with signals:
3. Search term signal.
4. Status filter signal.
5. Selected pharmacy signal.
6. Reject modal visibility and reason signal.
7. Action feedback banner state signal.
8. Compute filtered list using computed() based on facade list + current filters.
9. Build presentational components:
10. pharmacy-filter-toolbar component.
11. pharmacy-table-desktop component.
12. pharmacy-list-mobile component.
13. pharmacy-detail-modal component.
14. pharmacy-reject-modal component.
15. Use status badge shared primitive and avoid duplicated status CSS logic.
16. Delegate approve/reject commands to facade methods only.
17. Replace any setTimeout behavior with RxJS timer in facade/service for message auto-clear.
18. Ensure modal keyboard behavior and focus management are accessible.
19. Ensure empty-state branch appears when filtered list is empty.

**Phase 7 - Page 3 implementation: Statistics**
1. Create container: statistics-page.component.ts.
2. Bind to read-only facade signals/datasets.
3. Build presentational chart cards:
4. statistics-kpi-grid component.
5. statistics-reservation-area-chart component.
6. statistics-status-distribution component.
7. statistics-city-activity-chart component.
8. statistics-top-medications-chart component.
9. statistics-weekly-activity-chart component.
10. Extract shared chart options into constants to avoid duplication and preserve visual consistency.
11. Ensure legend, tooltip, and axis style values match source design tokens.
12. Validate chart responsiveness at small widths and avoid overflow clipping.

**Phase 8 - Page 4 implementation: System Rules**
1. Create container: system-rules-page.component.ts.
2. Build typed Reactive Form with FormGroup and typed FormControl<number> for rule values.
3. Keep validation at form level (min 0 and numeric integrity).
4. Build presentational pieces:
5. rules-form-card component.
6. rule-row-input component.
7. save-confirm-modal component (or shared confirm modal variant).
8. Delegate save action to facade and model loading/success/error explicitly.
9. Replace setTimeout success hide with RxJS timer in facade/service.
10. Keep max-width layout and spacing equivalent to source.

**Phase 9 - Page 5 implementation: User Management**
1. Create container: user-management-page.component.ts.
2. Manage search and role filter via signals + computed filtered list.
3. Build presentational components:
4. user-summary-cards component.
5. user-filter-toolbar component.
6. user-table-desktop component.
7. user-list-mobile component.
8. Reuse shared status and role badges where possible.
9. Implement active toggle action via facade command with immutable update.
10. Preserve disabled/inactive opacity and table/card visual parity.
11. Ensure empty-state display when filter returns no users.

**Phase 10 - Routing integration and lazy loading**
1. Create pages/admin/admin.routes.ts with child routes and default redirect to dashboard.
2. Register top-level lazy route in app.routes.ts using loadChildren.
3. Ensure each page route lazy-loads page component via loadComponent where applicable.
4. Keep route names aligned with final URL contract.
5. Add fallback redirect strategy inside admin routes if invalid child path.
6. Confirm no regressions for existing auth routing paths.
7. Ensure explicit admin route creation as requested.

**Phase 11 - Pixel parity hardening and responsive tuning**
1. Build a parity checklist per page referencing each source TSX section.
2. Compare typography values precisely (font size, visual weight, line-height).
3. Match spacing scale (section gaps, card paddings, row heights).
4. Match border radius and border color intensity.
5. Match icon container sizes and icon stroke visual density.
6. Match hover/focus/active states for buttons, rows, and controls.
7. Match modal dimensions, backdrop opacity, and corner radius.
8. Match table header styles and row separators.
9. Match mobile breakpoints and card/table switch behavior.
10. Keep component-scoped styling using :host and avoid leaking styles globally.
11. Use CSS custom properties for tokenized colors to keep theme consistency.

**Phase 12 - Verification matrix (functional, visual, accessibility, quality)**
1. Functional verification per route:
2. Dashboard loads KPI/charts/pending list and navigation to pharmacies works.
3. Pharmacy page supports search, status filters, approve/reject, detail modal, reject reason flow.
4. Statistics page renders all chart blocks without layout break.
5. Rules page validates numeric input, opens confirm modal, saves and shows feedback.
6. Users page supports search/filter/toggle and empty state.
7. Visual verification:
8. Side-by-side source TSX capture vs Angular page screenshot at mobile and desktop widths.
9. Check every major spacing/typography/color item against parity checklist.
10. Accessibility verification:
11. Keyboard navigation for all actionable controls.
12. Focus visibility on inputs/buttons.
13. Semantic headings and table semantics on desktop tables.
14. Modal close affordance and ARIA annotations.
15. Quality verification:
16. TypeScript compile check.
17. Lint check.
18. Manual route smoke test for auth + admin.
19. Confirm no console.log added.
20. Confirm no structural *ngIf/*ngFor usage remains; only @if/@for.
21. Confirm all repeated @for loops have track expressions.

**Phase 13 - Final cleanup, documentation, and handoff**
1. Remove dead code and duplicated style fragments after component extraction.
2. Verify all magic strings moved to constants where practical.
3. Document component tree and data flow briefly in root plan file for implementation traceability.
4. Provide a mapping table:
5. TSX source component section -> Angular page component.
6. Shared primitive reuse matrix.
7. Facade methods per page.
8. Capture deferred items (backend integration, guards, tests) as explicit next-scope notes.

**Relevant files**
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/admin-figma/AdminDashboard.tsx - source structure for dashboard parity
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/admin-figma/PharmacyValidation.tsx - source structure for pharmacy management page
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/admin-figma/Statistics.tsx - source structure for statistics charts and KPI cards
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/admin-figma/SystemRules.tsx - source structure for rules form and confirmation flow
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/admin-figma/UserManagement.tsx - source structure for user management table/cards
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/app.routes.ts - register lazy-loaded admin route group
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/pages/auth/auth.routes.ts - preserve existing auth route behavior while adding admin
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/components/auth-header/auth-header.component.ts - reuse existing header component contract
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/components/auth-header/auth-header.component.html - reused header template
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/components/auth-header/auth-header.component.scss - reused header styles
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/assets/styles/_variables.scss - color/spacing tokens alignment
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/assets/styles/_mixins.scss - responsive and shared style mixins
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/pages/admin/admin.routes.ts - new admin route definitions
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/pages/admin/admin-shell/admin-shell.component.ts - admin shell container
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/pages/admin/dashboard/dashboard-page.component.ts - dashboard container
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/pages/admin/pharmacy-validation/pharmacy-validation-page.component.ts - pharmacy page container
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/pages/admin/statistics/statistics-page.component.ts - statistics page container
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/pages/admin/system-rules/system-rules-page.component.ts - system rules page container
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/pages/admin/user-management/user-management-page.component.ts - user management page container
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/core/admin/facades - feature facades for container orchestration
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/core/admin/services - domain services layer
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/core/admin/repositories - data repositories layer
- c:/Users/yasmi/Downloads/PROJET PFE/MedFinder_Frontend/src/app/shared/components/admin - shared admin presentational primitives

**Verification**
1. Run local compile and ensure there are no TypeScript template errors.
2. Run lint and validate no any/Object usage and no disallowed patterns remain.
3. Confirm no *ngIf/*ngFor appears in new admin files; only @if/@for with track.
4. Verify each route renders:
5. /admin/dashboard
6. /admin/pharmacies
7. /admin/statistics
8. /admin/rules
9. /admin/users
10. Verify each page parity checklist is complete (desktop + mobile).
11. Validate interaction flows:
12. Pharmacy approve/reject and both modals.
13. Rules save confirmation flow.
14. User active/inactive toggle and empty state filtering.
15. Validate keyboard navigation and focus states for all controls and modals.
16. Confirm auth routes still work unchanged after admin route integration.

**Decisions**
- Root plan file should be replaced entirely by this migration plan.
- Admin pages must be implemented under dedicated admin routes.
- Existing AuthHeader component should be reused directly rather than recreated.
- Included scope: five admin pages with shared component decomposition and Angular 18 architecture guardrails.
- Excluded scope: backend wiring, role guard implementation details, automated unit tests.

**Further Considerations**
1. Chart engine choice for Angular parity: Option A ng2-charts with custom theme and wrappers (recommended) / Option B lightweight SVG custom charts / Option C alternative chart package if matching visuals becomes difficult.
2. Admin shell navigation depth: Option A minimal top header + page content only (recommended initial parity) / Option B full sidebar if required by an external Figma frame.
3. Route protection rollout: Option A leave public in this migration and add guards next iteration (recommended) / Option B include guard scaffolding now with mock role service.