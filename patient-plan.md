## Patient Angular Execution Checklist

Build the patient interface in Angular with behavioral and visual parity against Figma-Pharmalink-patient-app-main, excluding /welcome and /login replication. The reference folder is read-only.

### Execution Rules
- Use layered architecture: Presentation -> Facade -> Service -> Repository.
- Use standalone + OnPush components.
- Use signal-based local/shared state.
- Keep existing auth/admin routes working.
- Do not generate tests unless explicitly requested.

### Task Checklist
- [x] T01 Route scaffold for /patient with lazy-loaded route tree.
- [x] T02 Feature skeleton for src/app/pages/patient and src/app/core/patient.
- [x] T03 Patient shell with desktop sidebar, mobile top bar/drawer, and bottom nav.
- [x] T14 Login handoff wiring to route patient users to /patient/home.
- [x] T17 Initial compile validation with ng build.
- [ ] T04 Token parity in styles.scss, _variables.scss, and _mixins.scss.
- [ ] T05 Typed patient models + mock repository boundary.
- [ ] T06 Signal facades for search/reservation/notification/scan workflows.
- [ ] T07 Shared patient presentational component library.
- [ ] T08 Home page parity implementation.
- [ ] T09 Search + Search Results parity implementation.
- [ ] T10 Pharmacies parity implementation.
- [ ] T11 Scan flow parity implementation.
- [ ] T12 Reserve + Reservation Detail parity implementation.
- [ ] T13 History + Notifications + Profile parity implementation.
- [ ] T15 Accessibility and keyboard pass.
- [ ] T16 Angular guardrails compliance pass.
- [ ] T18 Full responsive parity QA and stabilization.

### Routes In Scope
- /patient/home
- /patient/search
- /patient/search-results
- /patient/pharmacies
- /patient/scan
- /patient/reserve/:pharmacyId
- /patient/reservation/:reservationId
- /patient/history
- /patient/notifications
- /patient/profile

### Guardrails
- Do not edit Figma-Pharmalink-patient-app-main/**.
- Use @if/@for with track in touched templates.
- Use inject()-based DI in touched files.
- Use typed reactive forms only.
- No any/Object typing in touched patient code.
- No uncaught observable errors in service/repository layer.

### Definition Of Done
- All in-scope patient routes match reference behavior and responsiveness.
- Patient login lands on /patient/home.
- Admin/auth flows remain functional.
- Reference folder remains unchanged.
