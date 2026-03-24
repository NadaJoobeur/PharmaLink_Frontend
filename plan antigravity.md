# 📋 Plan — Admin Figma → Angular 18 Migration

> **Goal:** Convert the 5 TSX pages in `admin-figma/` into production-quality Angular 18 pages,
> pixel-perfect to the Figma designs, following ALL Angular 18 code rules listed in the brief.

---

## 🗺️ Overview of Pages to Build

| TSX File | Angular Route | Page Purpose |
|---|---|---|
| `AdminDashboard.tsx` | `/admin/dashboard` | KPI cards + Line chart + Top meds + Pending pharmacies |
| `PharmacyValidation.tsx` | `/admin/pharmacies` | Table with search/filters + detail modal + reject modal |
| `Statistics.tsx` | `/admin/statistics` | 4 KPI cards + 5 charts (area, pie, bar x3) |
| `SystemRules.tsx` | `/admin/rules` | Editable search-radius rules + confirm modal |
| `UserManagement.tsx` | `/admin/users` | User table with search/toggle, role filters |

---

## 🏗️ Target Folder Structure (to be created)

```
src/app/
├── core/                                      ← singleton services (one per app boot)
│   └── admin/
│       └── admin-data.service.ts             ← mock data provider (replaces mock-data.ts)
│
├── shared/
│   └── components/                           ← already exists, add new shared components here
│       ├── password-rules/                   ← already exists
│       ├── stat-card/                        ← NEW – reusable KPI card
│       │   ├── stat-card.component.ts
│       │   ├── stat-card.component.html
│       │   └── stat-card.component.scss
│       ├── status-badge/                     ← NEW – reusable colored status pill
│       │   ├── status-badge.component.ts
│       │   ├── status-badge.component.html
│       │   └── status-badge.component.scss
│       └── confirm-modal/                    ← NEW – reusable confirmation modal
│           ├── confirm-modal.component.ts
│           ├── confirm-modal.component.html
│           └── confirm-modal.component.scss
│
├── pages/
│   ├── auth/                                 ← already exists, do NOT touch
│   └── admin/                               ← NEW feature folder
│       ├── admin-shell/                     ← NEW layout shell (sidebar + header + router-outlet)
│       │   ├── admin-shell.component.ts
│       │   ├── admin-shell.component.html
│       │   └── admin-shell.component.scss
│       ├── dashboard/                       ← Page 1
│       │   ├── dashboard.component.ts       ← smart / container
│       │   ├── dashboard.component.html
│       │   ├── dashboard.component.scss
│       │   └── components/
│       │       ├── kpi-cards/
│       │       │   ├── kpi-cards.component.ts
│       │       │   ├── kpi-cards.component.html
│       │       │   └── kpi-cards.component.scss
│       │       ├── monthly-chart/
│       │       │   ├── monthly-chart.component.ts
│       │       │   ├── monthly-chart.component.html
│       │       │   └── monthly-chart.component.scss
│       │       ├── top-medications/
│       │       │   ├── top-medications.component.ts
│       │       │   ├── top-medications.component.html
│       │       │   └── top-medications.component.scss
│       │       └── pending-pharmacies-list/
│       │           ├── pending-pharmacies-list.component.ts
│       │           ├── pending-pharmacies-list.component.html
│       │           └── pending-pharmacies-list.component.scss
│       ├── pharmacy-validation/             ← Page 2
│       │   ├── pharmacy-validation.component.ts
│       │   ├── pharmacy-validation.component.html
│       │   ├── pharmacy-validation.component.scss
│       │   └── components/
│       │       ├── pharmacy-filter-bar/
│       │       ├── pharmacy-table/
│       │       ├── pharmacy-mobile-list/
│       │       ├── pharmacy-detail-modal/
│       │       └── pharmacy-reject-modal/
│       ├── statistics/                      ← Page 3
│       │   ├── statistics.component.ts
│       │   ├── statistics.component.html
│       │   ├── statistics.component.scss
│       │   └── components/
│       │       ├── stats-kpi-row/
│       │       ├── reservations-evolution-chart/
│       │       ├── status-distribution-chart/
│       │       ├── city-activity-chart/
│       │       ├── top-medications-chart/
│       │       └── weekly-activity-chart/
│       ├── system-rules/                    ← Page 4
│       │   ├── system-rules.component.ts
│       │   ├── system-rules.component.html
│       │   ├── system-rules.component.scss
│       │   └── components/
│       │       └── rule-row/
│       ├── user-management/                 ← Page 5
│       │   ├── user-management.component.ts
│       │   ├── user-management.component.html
│       │   ├── user-management.component.scss
│       │   └── components/
│       │       ├── user-filter-bar/
│       │       ├── user-summary-cards/
│       │       ├── user-table/
│       │       └── user-mobile-list/
│       └── admin.routes.ts                  ← lazy-loaded child routes
```

---

## 📦 Phase 0 — Project Audit & Dependencies Setup

### Step 0.1 — Install chart library

The TSX pages use `recharts`. The Angular equivalent is **`ng2-charts`** (wraps Chart.js).
Run in the project root:

```bash
npm install ng2-charts chart.js
```

> ⚠️ Check `package.json` first — if `ng2-charts` is already present, skip installation.

### Step 0.2 — Verify Angular version

Open `package.json`, confirm `"@angular/core"` is `^18.x.x`. If it is 17, the `@if / @for` syntax still works (introduced in 17), so proceed.

### Step 0.3 — Audit existing global CSS variables

Open `src/styles.scss`. The TSX uses Tailwind utility classes like `text-teal-600`, `bg-success-bg`, `text-warning`, `text-danger`, etc.
You must map these to CSS custom properties. Add to `src/styles.scss`:

```scss
:root {
  --color-teal-50: #f0fdfa;
  --color-teal-100: #ccfbf1;
  --color-teal-500: #14b8a6;
  --color-teal-600: #0d9488;
  --color-teal-700: #0f766e;
  --color-blue-50: #eff6ff;
  --color-blue-600: #2563eb;
  --color-blue-700: #1d4ed8;
  --color-gray-50: #f9fafb;
  --color-gray-100: #f3f4f6;
  --color-gray-200: #e5e7eb;
  --color-gray-300: #d1d5db;
  --color-gray-400: #9ca3af;
  --color-gray-500: #6b7280;
  --color-gray-900: #111827;
  --color-success: #16a34a;
  --color-success-bg: #f0fdf4;
  --color-warning: #d97706;
  --color-warning-bg: #fffbeb;
  --color-danger: #dc2626;
  --color-danger-bg: #fef2f2;
  --color-orange-200: #fed7aa;
  --color-green-200: #bbf7d0;
  --color-red-200: #fecaca;
}
```

---

## 📦 Phase 1 — Data Models & Core Service

> All mock data from the TSX files (pharmacies, users, stats) must be extracted into typed Angular models and a single mock data service. No component should ever hold raw data.

### Step 1.1 — Create model files

Create the folder `src/app/core/admin/`. Inside it, create:

**`admin.models.ts`**

Define ALL interfaces and types used across all 5 pages:

```typescript
// Enums
export type PharmacyStatus = 'pending' | 'approved' | 'rejected';
export type UserRole = 'pharmacien' | 'patient';
export type FilterAll = 'all';

// Pharmacy
export interface Pharmacy {
  readonly id: string;
  readonly name: string;
  readonly owner: string;
  readonly city: string;
  readonly phone: string;
  readonly email: string;
  readonly address: string;
  readonly openingHours: string;
  readonly documentsCount: number;
  readonly createdAt: string;           // ISO date string
  status: PharmacyStatus;
}

// User
export interface AppUser {
  readonly id: string;
  readonly prenom: string;
  readonly nom: string;
  readonly email: string;
  readonly telephone?: string;
  readonly adresse?: string;
  readonly role: UserRole;
  readonly createdAt: string;           // ISO date string
  isActive: boolean;
}

// Dashboard KPI
export interface AdminStats {
  readonly activePharmacies: number;
  readonly pendingPharmacies: number;
  readonly totalPatients: number;
  readonly totalReservations: number;
  readonly confirmationRate: number;
}

// Charts
export interface MonthlyStatPoint {
  readonly month: string;
  readonly reservations: number;
  readonly pharmacies: number;
}

export interface TopMedication {
  readonly name: string;
  readonly searches: number;
}

export interface ReservationStatPoint {
  readonly day: string;
  readonly reservations: number;
  readonly confirmees: number;
  readonly refusees: number;
}

// System Rules
export interface SystemRule {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  value: number;
  readonly unit: string;
}

// Shared UI
export interface KpiCard {
  readonly label: string;
  readonly value: number | string;
  readonly icon: string;          // lucide icon name as string key
  readonly colorClass: string;
  readonly bgColorClass: string;
  readonly borderColorClass: string;
}

export interface StatusColors {
  readonly bg: string;
  readonly text: string;
}
```

### Step 1.2 — Create the mock data service

Create `src/app/core/admin/admin-data.service.ts`.

This service:
- Is `providedIn: 'root'`
- Uses `inject()` (no constructor injection)
- Holds all mock data in private `signal()`s
- Exposes readonly computed signals and methods for mutations

```typescript
import { Injectable, signal, computed } from '@angular/core';
import { Pharmacy, AppUser, AdminStats, MonthlyStatPoint, TopMedication, ReservationStatPoint, SystemRule, PharmacyStatus } from './admin.models';

@Injectable({ providedIn: 'root' })
export class AdminDataService {

  // --- Private writable signals ---
  private readonly _pharmacies = signal<Pharmacy[]>(MOCK_PHARMACIES);
  private readonly _users = signal<AppUser[]>(MOCK_USERS);
  private readonly _rules = signal<SystemRule[]>(INITIAL_RULES);

  // --- Public readonly computed signals ---
  readonly pharmacies = computed(() => this._pharmacies());
  readonly users = computed(() => this._users());
  readonly rules = computed(() => this._rules());
  readonly adminStats = computed<AdminStats>(() => ({
    activePharmacies: this._pharmacies().filter(p => p.status === 'approved').length,
    pendingPharmacies: this._pharmacies().filter(p => p.status === 'pending').length,
    totalPatients: this._users().filter(u => u.role === 'patient').length,
    totalReservations: 1248,
    confirmationRate: 78,
  }));

  // --- Mutations (return new references, never mutate in-place) ---
  approvePharmacy(id: string): void {
    this._pharmacies.update(list =>
      list.map(p => p.id === id ? { ...p, status: 'approved' as PharmacyStatus } : p)
    );
  }

  rejectPharmacy(id: string): void {
    this._pharmacies.update(list =>
      list.map(p => p.id === id ? { ...p, status: 'rejected' as PharmacyStatus } : p)
    );
  }

  toggleUserActive(id: string): void {
    this._users.update(list =>
      list.map(u => u.id === id ? { ...u, isActive: !u.isActive } : u)
    );
  }

  saveRules(updated: SystemRule[]): void {
    this._rules.set([...updated]);
  }

  // Static chart data (immutable — no signals needed)
  readonly monthlyStats: ReadonlyArray<MonthlyStatPoint> = MONTHLY_STATS;
  readonly topMedications: ReadonlyArray<TopMedication> = TOP_MEDICATIONS;
  readonly reservationStats: ReadonlyArray<ReservationStatPoint> = RESERVATION_STATS;
}

// ---- Paste all mock data arrays below as const ----
// (copy from admin-figma TSX files: mockPharmacies, mockUsers, etc.)
const MOCK_PHARMACIES: Pharmacy[] = [ /* ... */ ];
const MOCK_USERS: AppUser[] = [ /* ... */ ];
const INITIAL_RULES: SystemRule[] = [
  { id: 'r1', label: 'Rayon maximal de recherche', description: 'Distance maximale pour la recherche de pharmacies par les patients', value: 50, unit: 'km' },
  { id: 'r2', label: 'Rayon minimal de recherche', description: 'Distance minimale pour la recherche de pharmacies par les patients', value: 1, unit: 'km' },
  { id: 'r3', label: 'Limite de résultats de recherche', description: 'Nombre maximal de pharmacies affichées dans les résultats de recherche', value: 20, unit: 'résultats' },
];
const MONTHLY_STATS: MonthlyStatPoint[] = [ /* ... */ ];
const TOP_MEDICATIONS: TopMedication[] = [ /* ... */ ];
const RESERVATION_STATS: ReservationStatPoint[] = [ /* ... */ ];
```

### Step 1.3 — Create utility pipes

Create `src/app/shared/pipes/format-date.pipe.ts`:

```typescript
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'formatDate', standalone: true, pure: true })
export class FormatDatePipe implements PipeTransform {
  transform(value: string): string {
    return new Date(value).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  }
}
```

Create `src/app/shared/pipes/pharmacy-status-label.pipe.ts`:

```typescript
import { Pipe, PipeTransform } from '@angular/core';
import { PharmacyStatus } from '../../core/admin/admin.models';

@Pipe({ name: 'pharmacyStatusLabel', standalone: true, pure: true })
export class PharmacyStatusLabelPipe implements PipeTransform {
  private readonly LABELS: Record<PharmacyStatus, string> = {
    pending: 'En attente',
    approved: 'Approuvée',
    rejected: 'Rejetée',
  };
  transform(status: PharmacyStatus): string {
    return this.LABELS[status] ?? status;
  }
}
```

---

## 📦 Phase 2 — Shared Reusable Components

> These components appear in multiple pages and must be built ONCE and reused.

### Step 2.1 — `StatCardComponent` (reusable KPI card)

**Location:** `src/app/shared/components/stat-card/`

**Files to create:** `stat-card.component.ts`, `.html`, `.scss`

**Inputs (signal-based):**
- `label = input.required<string>()`
- `value = input.required<string | number>()`
- `trend = input<string>()` — optional trend badge ("+12%", "+4")
- `colorClass = input<string>()` — CSS class for icon color
- `bgColorClass = input<string>()` — CSS class for icon bg
- `borderColorClass = input<string>()` — CSS class for card border

**Template structure:** Replicates the exact card layout from `Statistics.tsx` lines 41–80 and `AdminDashboard.tsx` lines 37–46.

**Rule:** Use `ChangeDetectionStrategy.OnPush`. No business logic — purely presentational.

### Step 2.2 — `StatusBadgeComponent` (reusable status pill)

**Location:** `src/app/shared/components/status-badge/`

**Inputs:**
- `status = input.required<PharmacyStatus | 'active' | 'inactive'>()`
- `size = input<'sm' | 'md'>('md')`

**Template:** A single `<span>` with dynamic CSS classes. Renders the colored pill (e.g. "En attente" in orange, "Approuvée" in green, "Rejetée" in red).

**Rule:** Pure presentational, `OnPush`, no service injection.

### Step 2.3 — `ConfirmModalComponent` (reusable modal)

**Location:** `src/app/shared/components/confirm-modal/`

**Inputs:**
- `title = input.required<string>()`
- `message = input.required<string>()`
- `confirmLabel = input<string>('Confirmer')`
- `cancelLabel = input<string>('Annuler')`
- `variant = input<'danger' | 'warning'>('warning')`

**Outputs:**
- `confirmed = output<void>()`
- `cancelled = output<void>()`

**Template:** Replicates the modal shell from `SystemRules.tsx` lines 93–121. Fixed overlay + white card + icon + title + message + two buttons.

---

## 📦 Phase 3 — Admin Shell Layout

> The admin panel needs a persistent layout: a left sidebar (navigation), a top header bar, and a `<router-outlet>` for the page content.

### Step 3.1 — Analyze what the shell needs

Looking at the 5 TSX pages: each page starts with `<div className="space-y-6">`, meaning they expect to be inside a parent layout that provides padding and the sidebar. The sidebar is referenced via `navigate('/admin/...')` links in the TSX.

The sidebar must have links to:
- Dashboard (`/admin/dashboard`)
- Pharmacies (`/admin/pharmacies`)
- Utilisateurs (`/admin/users`)
- Statistiques (`/admin/statistics`)
- Règles système (`/admin/rules`)

### Step 3.2 — Create `AdminShellComponent`

**Location:** `src/app/pages/admin/admin-shell/`

**`admin-shell.component.ts`**

```typescript
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-shell.component.html',
  styleUrl: './admin-shell.component.scss',
})
export class AdminShellComponent {
  readonly navItems = [
    { path: '/admin/dashboard', label: 'Tableau de bord', icon: 'grid' },
    { path: '/admin/pharmacies', label: 'Pharmacies', icon: 'building' },
    { path: '/admin/users', label: 'Utilisateurs', icon: 'users' },
    { path: '/admin/statistics', label: 'Statistiques', icon: 'bar-chart' },
    { path: '/admin/rules', label: 'Règles système', icon: 'settings' },
  ] as const;
}
```

**`admin-shell.component.html`**

```html
<div class="shell-layout">
  <!-- Sidebar -->
  <aside class="sidebar" role="navigation" aria-label="Navigation admin">
    <div class="sidebar__logo">
      <span class="sidebar__logo-text">PharmaLink</span>
      <span class="sidebar__logo-badge">Admin</span>
    </div>
    <nav class="sidebar__nav">
      @for (item of navItems; track item.path) {
        <a
          [routerLink]="item.path"
          routerLinkActive="sidebar__nav-link--active"
          class="sidebar__nav-link"
          [attr.aria-label]="item.label"
        >
          <!-- icon SVG or use a shared icon component -->
          <span class="sidebar__nav-label">{{ item.label }}</span>
        </a>
      }
    </nav>
  </aside>

  <!-- Main content area -->
  <div class="main">
    <!-- Top header bar -->
    <header class="topbar" role="banner">
      <h2 class="topbar__title">Administration</h2>
      <div class="topbar__user">
        <span class="topbar__avatar" aria-label="Admin user">A</span>
      </div>
    </header>

    <!-- Page content injected here -->
    <main class="content" role="main">
      <router-outlet />
    </main>
  </div>
</div>
```

**`admin-shell.component.scss`**

```scss
:host {
  display: block;
  height: 100vh;
}

.shell-layout {
  display: flex;
  height: 100%;
}

.sidebar {
  width: 240px;
  min-height: 100vh;
  background: #fff;
  border-right: 1px solid var(--color-gray-200);
  display: flex;
  flex-direction: column;
  padding: 1.5rem 1rem;
  flex-shrink: 0;

  &__logo {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 2rem;
  }

  &__logo-text {
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--color-teal-600);
  }

  &__logo-badge {
    font-size: 0.65rem;
    font-weight: 600;
    background: var(--color-teal-50);
    color: var(--color-teal-700);
    padding: 2px 6px;
    border-radius: 4px;
  }

  &__nav {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  &__nav-link {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.625rem 0.75rem;
    border-radius: 8px;
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--color-gray-500);
    text-decoration: none;
    transition: background 0.15s, color 0.15s;

    &:hover {
      background: var(--color-gray-50);
      color: var(--color-gray-900);
    }

    &--active {
      background: var(--color-teal-50);
      color: var(--color-teal-600);
      font-weight: 600;
    }
  }
}

.main {
  flex: 1;
  overflow: auto;
  display: flex;
  flex-direction: column;
}

.topbar {
  height: 60px;
  background: #fff;
  border-bottom: 1px solid var(--color-gray-200);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.5rem;
  flex-shrink: 0;

  &__title {
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--color-gray-900);
  }

  &__avatar {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: var(--color-teal-600);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    font-weight: 700;
  }
}

.content {
  flex: 1;
  padding: 1.5rem;
  overflow: auto;
}
```

---

## 📦 Phase 4 — Admin Routing

### Step 4.1 — Create `admin.routes.ts`

**Location:** `src/app/pages/admin/admin.routes.ts`

```typescript
import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./admin-shell/admin-shell.component').then(m => m.AdminShellComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./dashboard/dashboard.component').then(m => m.DashboardComponent),
      },
      {
        path: 'pharmacies',
        loadComponent: () =>
          import('./pharmacy-validation/pharmacy-validation.component').then(m => m.PharmacyValidationComponent),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./user-management/user-management.component').then(m => m.UserManagementComponent),
      },
      {
        path: 'statistics',
        loadComponent: () =>
          import('./statistics/statistics.component').then(m => m.StatisticsComponent),
      },
      {
        path: 'rules',
        loadComponent: () =>
          import('./system-rules/system-rules.component').then(m => m.SystemRulesComponent),
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
];
```

### Step 4.2 — Register admin routes in `app.routes.ts`

Open `src/app/app.routes.ts`. Add an admin entry BEFORE the wildcard:

```typescript
{
  path: 'admin',
  loadChildren: () =>
    import('./pages/admin/admin.routes').then(m => m.adminRoutes),
},
```

---

## 📦 Phase 5 — Page 1: Admin Dashboard

### Step 5.1 — Create `DashboardComponent` (smart/container)

**Location:** `src/app/pages/admin/dashboard/dashboard.component.ts`

- Inject `AdminDataService` via `inject()`
- Expose computed signals: `kpiCards`, `pendingPharmacies`, `topMedications`, `monthlyStats`
- Handle navigation to `/admin/pharmacies` via `inject(Router)`
- `ChangeDetectionStrategy.OnPush`
- Template delegates to child components (no business logic in template)

### Step 5.2 — Create `KpiCardsComponent` (dumb)

**Location:** `src/app/pages/admin/dashboard/components/kpi-cards/`

**Input:**
- `cards = input.required<KpiCard[]>()`

**Template (from `AdminDashboard.tsx` lines 34–47):**

```html
<div class="kpi-grid">
  @for (kpi of cards(); track kpi.label) {
    <app-stat-card
      [label]="kpi.label"
      [value]="kpi.value"
      [colorClass]="kpi.colorClass"
      [bgColorClass]="kpi.bgColorClass"
      [borderColorClass]="kpi.borderColorClass"
    />
  }
</div>
```

### Step 5.3 — Create `MonthlyChartComponent` (dumb)

**Location:** `src/app/pages/admin/dashboard/components/monthly-chart/`

**Input:**
- `data = input.required<MonthlyStatPoint[]>()`

Uses `ng2-charts` `LineChart`. Maps TSX `recharts` `<LineChart>` → Angular `<canvas baseChart>`.
- 2 datasets: Reservations (teal `#0EA5A4`) and Pharmacies (blue `#2563EB`)
- Borderless axes, grid `#F3F4F6`, font size 12

### Step 5.4 — Create `TopMedicationsComponent` (dumb)

**Location:** `src/app/pages/admin/dashboard/components/top-medications/`

**Input:**
- `medications = input.required<TopMedication[]>()`

**Template (from TSX lines 77–99):**
Ordered list with: rank bubble (teal for top 3, gray otherwise), name, search count, progress bar.
Progress bar width: `(med.searches / max) * 100`% — compute `max` as a `computed()` in the parent.

### Step 5.5 — Create `PendingPharmaciesListComponent` (dumb)

**Location:** `src/app/pages/admin/dashboard/components/pending-pharmacies-list/`

**Inputs:**
- `pharmacies = input.required<Pharmacy[]>()`

**Output:**
- `viewAllClicked = output<void>()`

**Template (from TSX lines 103–135):**
Section header with count + "Gérer" button → emits `viewAllClicked`.
List of pharmacy rows with icon, name, owner/city, doc count.

### Step 5.6 — Assemble `dashboard.component.html`

```html
<div class="dashboard">
  <header class="page-header">
    <h1 class="page-header__title">Tableau de bord administrateur</h1>
    <p class="page-header__subtitle">Vue d'ensemble de la plateforme PharmaLink</p>
  </header>

  <app-kpi-cards [cards]="kpiCards()" />

  <div class="dashboard__grid">
    <app-monthly-chart class="dashboard__chart" [data]="monthlyStats" />
    <app-top-medications [medications]="topMedications" />
  </div>

  @if (pendingPharmacies().length > 0) {
    <app-pending-pharmacies-list
      [pharmacies]="pendingPharmacies()"
      (viewAllClicked)="navigateToPharmacies()"
    />
  }
</div>
```

---

## 📦 Phase 6 — Page 2: Pharmacy Validation

### Step 6.1 — Create `PharmacyValidationComponent` (smart)

**Location:** `src/app/pages/admin/pharmacy-validation/pharmacy-validation.component.ts`

**State (signals):**
```typescript
readonly pharmacies = this.dataService.pharmacies; // from service
readonly searchTerm = signal('');
readonly statusFilter = signal<PharmacyStatus | 'all'>('all');
readonly selectedPharmacy = signal<Pharmacy | null>(null);
readonly showRejectModal = signal(false);
readonly actionMessage = signal('');

readonly filteredPharmacies = computed(() => {
  const term = this.searchTerm().toLowerCase();
  const status = this.statusFilter();
  return this.pharmacies().filter(p => {
    const matchSearch = p.name.toLowerCase().includes(term)
      || p.city.toLowerCase().includes(term)
      || p.owner.toLowerCase().includes(term);
    const matchStatus = status === 'all' || p.status === status;
    return matchSearch && matchStatus;
  });
});

readonly counts = computed(() => ({
  all: this.pharmacies().length,
  pending: this.pharmacies().filter(p => p.status === 'pending').length,
  approved: this.pharmacies().filter(p => p.status === 'approved').length,
  rejected: this.pharmacies().filter(p => p.status === 'rejected').length,
}));
```

**Methods:** `approve(id)`, `reject(id)`, `openDetail(pharmacy)`, `openRejectModal()`, `clearMessage()` — delegate mutations to `AdminDataService`.

**Action message** — use `timer(3000)` from RxJS + `takeUntilDestroyed()` to auto-clear:
```typescript
private scheduleMessageClear(): void {
  timer(3000).pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe(() => this.actionMessage.set(''));
}
```

### Step 6.2 — Create `PharmacyFilterBarComponent` (dumb)

**Inputs:**
- `counts = input.required<{ all: number; pending: number; approved: number; rejected: number }>()`
- `activeFilter = input.required<PharmacyStatus | 'all'>()`
- `searchTerm = input.required<string>()`

**Outputs:**
- `filterChanged = output<PharmacyStatus | 'all'>()`
- `searchChanged = output<string>()`

**Template:** Search input + 4 filter tab buttons with count badges (from TSX lines 72–105).

### Step 6.3 — Create `PharmacyTableComponent` (dumb)

**Inputs:**
- `pharmacies = input.required<Pharmacy[]>()`

**Outputs:**
- `viewDetail = output<Pharmacy>()`
- `approve = output<string>()` — emits pharmacy id
- `reject = output<{ pharmacy: Pharmacy }>()` — opens reject flow

**Template:** Desktop table (`hidden md:block`) from TSX lines 110–182. Use `FormatDatePipe` and `PharmacyStatusLabelPipe`. Use `app-status-badge` for the status column.

### Step 6.4 — Create `PharmacyMobileListComponent` (dumb)

Same inputs/outputs as table but renders mobile card layout (TSX lines 184–222).

### Step 6.5 — Create `PharmacyDetailModalComponent` (dumb)

**Input:**
- `pharmacy = input.required<Pharmacy>()`

**Outputs:**
- `closed = output<void>()`
- `approve = output<string>()` — pharmacy id
- `rejectRequested = output<void>()`

**Template:** Full detail modal from TSX lines 232–338. Shows all pharmacy fields, conditional approve/reject buttons if `status === 'pending'`.

### Step 6.6 — Create `PharmacyRejectModalComponent` (dumb)

**Input:**
- `pharmacyName = input.required<string>()`

**Outputs:**
- `confirmed = output<string>()` — emits reject reason text
- `cancelled = output<void>()`

Use `ReactiveFormsModule`, `FormControl<string>` for the textarea.

**Template:** TSX lines 340–375.

### Step 6.7 — Assemble `pharmacy-validation.component.html`

Combine all sub-components. Use `@if` for modals.

---

## 📦 Phase 7 — Page 3: Statistics

### Step 7.1 — Create `StatisticsComponent` (smart)

Inject `AdminDataService`. Expose all chart data as readonly properties (no signals needed for static chart data). Expose `adminStats` signal.

### Step 7.2 — Create `StatsKpiRowComponent` (dumb)

**Input:** `stats = input.required<AdminStats>()`

**Template:** 2×2 grid of KPI cards (TSX lines 39–81). Reuse `app-stat-card`.

### Step 7.3 — Create chart components (one per chart, all dumb)

For each chart below, create a dedicated component:

| Component | Chart type | TSX ref |
|---|---|---|
| `ReservationsEvolutionChartComponent` | Area chart | Lines 83–98 |
| `StatusDistributionChartComponent` | Donut (Pie) + legend | Lines 100–134 |
| `CityActivityChartComponent` | Horizontal Bar | Lines 136–152 |
| `TopMedicationsChartComponent` | Vertical Bar (colored) | Lines 154–172 |
| `WeeklyActivityChartComponent` | Grouped Bar | Lines 175–192 |

Each component:
- Receives data as `input()`
- Has hardcoded colors matching TSX: `#0EA5A4`, `#2563EB`, `#16A34A`, `#D97706`, `#DC2626`
- Has `height: 256px` canvas container

### Step 7.4 — Assemble `statistics.component.html`

```html
<div class="statistics">
  <header class="page-header">...</header>
  <app-stats-kpi-row [stats]="adminStats()" />
  <div class="statistics__charts-grid">
    <app-reservations-evolution-chart [data]="monthlyStats" />
    <app-status-distribution-chart [data]="reservationByStatus" />
    <app-city-activity-chart [data]="cityStats" />
    <app-top-medications-chart [data]="topMedications" />
  </div>
  <app-weekly-activity-chart [data]="reservationStats" />
</div>
```

---

## 📦 Phase 8 — Page 4: System Rules

### Step 8.1 — Create `SystemRulesComponent` (smart)

**State:**
```typescript
readonly rules = this.dataService.rules;
private readonly _localRules = signal<SystemRule[]>([]);
readonly localRules = computed(() => this._localRules().length ? this._localRules() : this.rules());
readonly showConfirmModal = signal(false);
readonly savedSuccess = signal(false);
```

**Methods:**
- `updateRuleValue(id: string, value: number)` — updates `_localRules` signal immutably
- `openConfirmModal()` — sets `showConfirmModal` to true
- `confirmSave()` — calls `dataService.saveRules(localRules())`, sets `savedSuccess`, uses `timer(3000)` to clear

### Step 8.2 — Create `RuleRowComponent` (dumb)

**Inputs:**
- `rule = input.required<SystemRule>()`

**Output:**
- `valueChanged = output<{ id: string; value: number }>()`

**Template:** One rule row (label + description + number input + unit) from TSX lines 60–78.

Use `FormControl<number>` internally for the input, emit via output on `valueChanges`.

### Step 8.3 — Assemble `system-rules.component.html`

```html
<div class="rules">
  <header class="page-header">...</header>

  @if (savedSuccess()) {
    <div class="alert alert--success" role="alert">
      <app-check-icon /> Paramètres enregistrés avec succès
    </div>
  }

  <section class="rules__card">
    <h3>Paramètres de recherche</h3>
    @for (rule of localRules(); track rule.id) {
      <app-rule-row [rule]="rule" (valueChanged)="updateRuleValue($event.id, $event.value)" />
    }
  </section>

  <div class="rules__actions">
    <button class="btn btn--primary" (click)="openConfirmModal()">
      Enregistrer les modifications
    </button>
  </div>

  @if (showConfirmModal()) {
    <app-confirm-modal
      title="Confirmer les modifications ?"
      message="Ces modifications affecteront les paramètres de recherche pour l'ensemble des utilisateurs."
      variant="warning"
      (confirmed)="confirmSave()"
      (cancelled)="showConfirmModal.set(false)"
    />
  }
</div>
```

---

## 📦 Phase 9 — Page 5: User Management

### Step 9.1 — Create `UserManagementComponent` (smart)

**State:**
```typescript
readonly users = this.dataService.users;
readonly searchTerm = signal('');
readonly roleFilter = signal<UserRole | 'all'>('all');

readonly filteredUsers = computed(() => {
  const term = this.searchTerm().toLowerCase();
  const role = this.roleFilter();
  return this.users().filter(u => {
    const fullName = `${u.prenom} ${u.nom}`.toLowerCase();
    const matchSearch = fullName.includes(term) || u.email.toLowerCase().includes(term);
    const matchRole = role === 'all' || u.role === role;
    return matchSearch && matchRole;
  });
});

readonly counts = computed(() => ({
  all: this.users().length,
  pharmacien: this.users().filter(u => u.role === 'pharmacien').length,
  patient: this.users().filter(u => u.role === 'patient').length,
}));
```

**Method:** `toggleActive(id: string)` → delegates to `dataService.toggleUserActive(id)`.

### Step 9.2 — Create `UserSummaryCardsComponent` (dumb)

**Input:** `counts = input.required<{ all: number; pharmacien: number; patient: number }>()`

**Template:** 3 summary cards (TSX lines 56–79). 3 cards with icons and counts.

### Step 9.3 — Create `UserFilterBarComponent` (dumb)

Same pattern as `PharmacyFilterBarComponent` but for role filters (Tous / Pharmaciens / Patients).

### Step 9.4 — Create `UserTableComponent` (dumb)

**Inputs:** `users = input.required<AppUser[]>()`

**Output:** `toggleActive = output<string>()` — emits user id

**Template:** Desktop table from TSX lines 118–195. Use `FormatDatePipe`. Initials avatar from `prenom[0] + nom[0]`. Toggle button with `ToggleRight`/`ToggleLeft` icons (use SVG inline or a shared icon directive).

### Step 9.5 — Create `UserMobileListComponent` (dumb)

Same inputs/outputs as table but renders mobile cards (TSX lines 197–231).

### Step 9.6 — Assemble `user-management.component.html`

```html
<div class="users">
  <header class="page-header">...</header>
  <app-user-summary-cards [counts]="counts()" />
  <app-user-filter-bar
    [counts]="counts()"
    [activeFilter]="roleFilter()"
    [searchTerm]="searchTerm()"
    (filterChanged)="roleFilter.set($event)"
    (searchChanged)="searchTerm.set($event)"
  />
  <div class="users__list">
    <app-user-table
      class="hidden-mobile"
      [users]="filteredUsers()"
      (toggleActive)="toggleActive($event)"
    />
    <app-user-mobile-list
      class="hidden-desktop"
      [users]="filteredUsers()"
      (toggleActive)="toggleActive($event)"
    />
    @if (filteredUsers().length === 0) {
      <div class="empty-state">Aucun utilisateur trouvé</div>
    }
  </div>
</div>
```

---

## 📦 Phase 10 — Styling Consistency

### Step 10.1 — Common page header SCSS

Every page has the same header block (`h1` + subtitle `p`). Add to `src/styles.scss` or a `_shared.scss` partial:

```scss
.page-header {
  margin-bottom: 1.5rem;

  &__title {
    font-size: 1.375rem;
    font-weight: 600;
    color: var(--color-gray-900);
  }

  &__subtitle {
    font-size: 0.8125rem;
    color: var(--color-gray-500);
    margin-top: 2px;
  }
}
```

### Step 10.2 — Common button styles

```scss
.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.25rem;
  border-radius: 12px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition: background 0.15s;

  &--primary {
    background: var(--color-blue-600);
    color: #fff;
    &:hover { background: var(--color-blue-700); }
  }

  &--danger {
    background: var(--color-danger);
    color: #fff;
    &:hover { background: #b91c1c; }
  }

  &--outline {
    background: #fff;
    border: 1px solid var(--color-gray-200);
    color: var(--color-gray-600);
    &:hover { background: var(--color-gray-50); }
  }
}
```

### Step 10.3 — Table styles

Add a reusable `.data-table` class for the `<table>` elements appearing in pages 2 and 5:

```scss
.data-table {
  width: 100%;
  border-collapse: collapse;

  thead tr {
    background: var(--color-gray-50);
    border-bottom: 1px solid var(--color-gray-200);
  }

  th {
    padding: 12px 20px;
    text-align: left;
    font-size: 0.6875rem;
    font-weight: 600;
    color: var(--color-gray-500);
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }

  tbody tr {
    border-bottom: 1px solid var(--color-gray-100);
    transition: background 0.1s;
    &:hover { background: var(--color-gray-50); }
  }

  td {
    padding: 14px 20px;
  }
}
```

### Step 10.4 — Alert styles

```scss
.alert {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: 12px;
  font-size: 0.8125rem;
  font-weight: 500;

  &--success {
    background: var(--color-success-bg);
    border: 1px solid var(--color-green-200);
    color: var(--color-success);
  }
}
```

---

## 📦 Phase 11 — Icons Strategy

The TSX uses `lucide-react` icons (SVG-based). In Angular, use the npm package `lucide-angular`:

```bash
npm install lucide-angular
```

Then in any component that needs icons:
```typescript
import { LucideAngularModule, Building2, Users, Clock, ... } from 'lucide-angular';
```

Register icons with the module.

> ⚠️ Alternative: Copy individual SVG icon files into `src/assets/icons/` and use them via `<img>` or `<svg>`. This avoids a dependency but requires manual work.

---

## 📦 Phase 12 — Final Wiring & Verification

### Step 12.1 — Update `app.routes.ts`

Confirm admin route is registered. Run `ng build --dry-run` (or `ng serve`) to ensure no import errors.

### Step 12.2 — Navigate and visually compare

1. Run `npm run start` (or `ng serve`)
2. Open browser to `http://localhost:4200/admin/dashboard`
3. Compare rendered result side by side with the TSX Figma reference
4. Check each route: `/admin/pharmacies`, `/admin/users`, `/admin/statistics`, `/admin/rules`

### Step 12.3 — Verify Angular rules compliance

Go through this checklist for every component:

- [ ] `standalone: true` declared
- [ ] `ChangeDetectionStrategy.OnPush` set
- [ ] No `*ngIf` or `*ngFor` used (only `@if` / `@for`)
- [ ] `@for` has `track` expression
- [ ] `inject()` used — no constructor injection
- [ ] No `any` types
- [ ] No business logic in templates
- [ ] No `console.log` in code
- [ ] All signals immutably updated (`.update()` or `.set()` with new reference)
- [ ] All subscriptions use `takeUntilDestroyed()`
- [ ] All models in `.model.ts` files
- [ ] All routes use `loadComponent()` (lazy)

### Step 12.4 — Accessibility check

- Every `<button>` has an accessible label (`aria-label` or visible text)
- Tables have `<thead>` / `<th scope="col">`
- Modals have `role="dialog"` and `aria-modal="true"`
- Color contrast meets WCAG AA

---

## 📋 Summary Checklist

### Phase 0 — Setup
- [ ] Install `ng2-charts` and `lucide-angular`
- [ ] Add CSS custom properties to `styles.scss`

### Phase 1 — Data Layer
- [ ] `admin.models.ts`
- [ ] `admin-data.service.ts` with mock data
- [ ] `format-date.pipe.ts`
- [ ] `pharmacy-status-label.pipe.ts`

### Phase 2 — Shared Components
- [ ] `stat-card` component
- [ ] `status-badge` component
- [ ] `confirm-modal` component

### Phase 3 — Shell
- [ ] `admin-shell` component (sidebar + topbar + router-outlet)

### Phase 4 — Routing
- [ ] `admin.routes.ts`
- [ ] `app.routes.ts` updated

### Phase 5 — Dashboard Page
- [ ] `dashboard.component` (smart)
- [ ] `kpi-cards` component
- [ ] `monthly-chart` component
- [ ] `top-medications` component
- [ ] `pending-pharmacies-list` component

### Phase 6 — Pharmacy Validation Page
- [ ] `pharmacy-validation.component` (smart)
- [ ] `pharmacy-filter-bar` component
- [ ] `pharmacy-table` component
- [ ] `pharmacy-mobile-list` component
- [ ] `pharmacy-detail-modal` component
- [ ] `pharmacy-reject-modal` component

### Phase 7 — Statistics Page
- [ ] `statistics.component` (smart)
- [ ] `stats-kpi-row` component
- [ ] 5 chart components

### Phase 8 — System Rules Page
- [ ] `system-rules.component` (smart)
- [ ] `rule-row` component

### Phase 9 — User Management Page
- [ ] `user-management.component` (smart)
- [ ] `user-summary-cards` component
- [ ] `user-filter-bar` component
- [ ] `user-table` component
- [ ] `user-mobile-list` component

### Phase 10 — Styling
- [ ] Global CSS variables in `styles.scss`
- [ ] Shared SCSS classes (`.page-header`, `.btn`, `.data-table`, `.alert`)

### Phase 11 — Icons
- [ ] `lucide-angular` installed and configured

### Phase 12 — Verification
- [ ] Visual comparison for all 5 pages
- [ ] Angular rules compliance checklist
- [ ] Accessibility pass
