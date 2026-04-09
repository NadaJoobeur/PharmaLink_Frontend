─────────────────────────────────────────────────────────────
⚙️  ANGULAR 18 — CODE RULES, BEST PRACTICES & GUARDRAILS
        Apply ALL of the following rules without exception.
─────────────────────────────────────────────────────────────

━━━ ARCHITECTURE & STRUCTURE ━━━
DO:
* DO decompose into smart (container) and dumb (presentational) components
* DO think in layers: Presentation → Facade → Service → HTTP — never skip or reverse a layer
* DO apply the FACADE pattern for complex features — expose a single service API to the component layer
* DO use the REPOSITORY pattern for data access — abstract all HTTP calls behind a dedicated service layer
* DO keep your folder structure feature-based (features/user/) not type-based (components/, services/)
* DO use a shared/ folder for generic UI components and a core/ folder for singleton services

DO NOT:
* Do NOT generate monolithic components
* Do NOT let a child component know about its parent — use @Input / @Output / shared service
* Do NOT skip or reverse architectural layers

━━━ COMPONENTS ━━━
DO:
* DO use standalone: true for all components, directives, and pipes
* DO use OnPush change detection strategy by default on all components
* DO keep components small — if a template exceeds ~100 lines, split it
* DO use @if / @for (Angular 17+ control flow syntax) for all conditional and list rendering
* DO use track in @for on every list to avoid unnecessary DOM re-renders
* DO use input() / output() signal-based APIs instead of @Input/@Output decorators
* DO use @Input({ required: true }) for all mandatory inputs

DO NOT:
* Do NOT use *ngIf / *ngFor structural directives
* Do NOT use ngModules unless strictly necessary
* Do NOT put business logic inside components — delegate to services
* Do NOT use ComponentRef or ViewContainerRef for things achievable with conditional rendering

━━━ STATE MANAGEMENT & REACTIVITY ━━━
DO:
* DO use Angular Signals (signal(), computed(), effect()) for local and shared state
* DO write reactive, declarative code — prefer data streams over imperative assignments
* DO default to immutability — prefer const, readonly, and pure functions
* DO return new references when mutating state, never mutate in place

DO NOT:
* Do NOT directly mutate state — especially with signals
* Do NOT nest subscriptions — use switchMap, mergeMap, concatMap, or exhaustMap based on the use case
* Do NOT use setTimeout / setInterval in components — use RxJS timer() / interval() with proper cleanup

━━━ SERVICES, HTTP & DATA ━━━
DO:
* DO centralize all API calls inside dedicated feature services — never in components
* DO model your data explicitly — distinguish API response DTOs from internal app models, transform at the service boundary
* DO use HttpClient with typed responses: this.http.get<MyType>(url)
* DO cache and share repeated HTTP calls via shareReplay, BehaviorSubject, or signals
* DO handle all Observable errors at the source with catchError — never let errors bubble to the template
* DO always model loading / error / success states explicitly in the UI for every async operation
* DO treat every async operation as a potential failure — design the happy path and error path equally

DO NOT:
* Do NOT make the same HTTP request in multiple places
* Do NOT skip error handling in HTTP calls
* Do NOT let errors bubble uncaught to the template

━━━ DEPENDENCY INJECTION ━━━
DO:
* DO use the inject() function for all dependency injection in components, directives, and services
* DO default to providedIn: 'root' unless a narrower scope is explicitly justified

DO NOT:
* Do NOT inject services via constructor
* Do NOT use providedIn: 'any'

━━━ FORMS ━━━
DO:
* DO use typed Reactive Forms — FormGroup<T>, FormControl<T> — always
* DO validate all user inputs at the form level, not inside services or components after the fact

DO NOT:
* Do NOT use untyped forms

━━━ SUBSCRIPTIONS & CLEANUP ━━━
DO:
* DO use takeUntilDestroyed(this.destroyRef) for all subscription cleanup
* DO use the async pipe in templates where applicable

DO NOT:
* Do NOT subscribe manually without explicit cleanup
* Do NOT use ngOnDestroy + Subject pattern for unsubscription

━━━ TYPING & MODELS ━━━
DO:
* DO always type explicitly — use interfaces, generics, enums, or union types
* DO define all interfaces/models in dedicated .model.ts files
* DO use enums or union types for any field with a fixed set of values (status, roles, event types…)

DO NOT:
* Do NOT use any[], any, or Object types

━━━ TEMPLATES & PIPES ━━━
DO:
* DO use pure pipes for all display/formatting transformations — they are memoized and performant
* DO keep template expressions simple — move complex logic to the component class or a pipe

DO NOT:
* Do NOT write complex logic directly in templates

━━━ CSS & STYLING ━━━
DO:
* DO scope all styles at the component level using :host and Angular's view encapsulation
* DO use CSS custom properties for theming

DO NOT:
* Do NOT use global CSS for component-specific styles

━━━ REUSABILITY & DRY ━━━
DO:
* DO extract repeated template logic into reusable components or attribute directives
* DO extract shared logic into services, utils, or pure functions
* DO prefer composition over inheritance

DO NOT:
* Do NOT duplicate logic across components or services

━━━ CODE QUALITY & CONVENTIONS ━━━
DO:
* DO name files consistently: feature.component.ts / .service.ts / .model.ts / .routes.ts
* DO apply Single Responsibility Principle — one class, one clear job
* DO apply single-level-of-abstraction per function — a function either orchestrates OR executes, not both
* DO write self-documenting code — meaningful names, no magic values, no obvious comments
* DO use constants, enums, or config files for all hardcoded strings and magic values
* DO use environment files for all configuration values
* DO add JSDoc only where behavior is non-obvious

DO NOT:
* Do NOT use console.log in committed code — use a logging service or remove it
* Do NOT import from barrel files (index.ts) in a circular way — watch your dependency graph

━━━ ROUTING ━━━
DO:
* DO use lazy-loaded routes via loadComponent() for every feature

━━━ ACCESSIBILITY ━━━
DO:
* DO use semantic HTML, aria attributes, and ensure keyboard navigation support

━━━ MISCELLANEOUS ━━━
* Do NOT generate unit tests unless explicitly asked
─────────────────────────────────────────────────────────────