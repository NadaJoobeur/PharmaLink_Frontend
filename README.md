# PharmaLink Frontend

PharmaLink Frontend is the Angular client application for the PharmaLink platform. It provides dedicated interfaces for patients, pharmacies, and administrators, and connects the user experience to the backend services that handle authentication, reservations, stock, notifications, claims, and operational workflows.

## Overview

The frontend is organized around four main functional spaces:

- `auth`: login, account activation, password recovery, patient registration, pharmacist registration, and OTP/TOTP flows
- `patient`: medication search, pharmacy discovery, reservation flow, scan flow, notifications, history, profile management, and claims
- `pharmacy`: dashboard, reservations, stock, notifications, assistants, settings, claims, and approvisionnements
- `admin`: dashboard, pharmacy validation, reservation supervision, medication management, statistics, rules, user management, and claims

The application uses lazy-loaded route domains to keep the codebase modular and easier to evolve.

## Technical Stack

- Angular 18
- TypeScript
- SCSS
- RxJS
- Angular Router
- Angular CDK
- Chart.js and ApexCharts for analytics views
- Leaflet for map-based interfaces
- Lucide Angular for icons

## Project Structure

```text
src/
  app/
    pages/          # Route-level UI for auth, patient, pharmacy, and admin spaces
    components/     # Reusable and feature-specific UI components
    shared/         # Shared UI helpers, pipes, validators, and components
  core/
    auth/           # Authentication models, services, guards, and interceptors
    patient/        # Patient domain services, models, repositories, and facades
    pharmacy/       # Pharmacy domain services, models, repositories, and facades
    admin/          # Admin domain services, models, repositories, and facades
    reclamation/    # Claim-related models and services
    shared/         # Cross-domain shared business services
    utils/          # Utility services including push-related helpers
  environments/     # Environment-specific frontend configuration
public/             # Static assets and service worker-related files
```

## Routing Model

The root router delegates navigation to dedicated route trees:

- `/auth`
- `/patient`
- `/pharmacy`
- `/admin`

Each domain loads its own components and guards. Patient and pharmacy areas are protected by authentication and onboarding guards, while some pharmacy screens are also controlled by feature-access guards.

## Prerequisites

Before running the project locally, make sure you have:

- Node.js 20 or a compatible recent LTS version
- npm
- An available PharmaLink backend instance

## Local Setup

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm start
```

The application runs by default on:

```text
http://localhost:4200
```

## Environment Configuration

The local environment file is:

```text
src/environments/environment.ts
```

The current development API target is:

```text
http://localhost:8081
```

Production builds use:

```text
src/environments/environment.prod.ts
```

Angular file replacement is configured in `angular.json` for the production build profile.

## Available Scripts

- `npm start`: runs the Angular development server
- `npm run build`: creates a production build in `dist/pharmalink`
- `npm run watch`: rebuilds continuously in development mode
- `npm test`: runs unit tests with Karma

## Build and Quality

Production build:

```bash
npm run build
```

Unit tests:

```bash
npm test
```

The Angular build configuration includes production budgets for initial bundles and component styles to help keep the frontend maintainable over time.

## Functional Highlights

- Role-based navigation for patients, pharmacies, and administrators
- Authentication flows with OTP/TOTP support
- Reservation and reservation-detail workflows
- Pharmacy stock and operational management screens
- Claims and notification handling flows
- Approvisionnement-related screens and services
- Map-based pharmacy interactions
- Push-notification support through frontend utility services and public assets

## Notes for Contributors

- Prefer keeping feature logic close to its domain under `src/core` and route-level UI under `src/app/pages`
- Reuse shared UI elements from `src/app/shared` when possible
- Keep environment-specific values isolated in `src/environments`
- Validate guarded navigation flows when adding new patient or pharmacy screens

## Output

Production artifacts are generated under:

```text
dist/pharmalink
```

## Maintainers

This repository contains the frontend application for the PharmaLink platform and is intended to be used alongside the corresponding backend services.
