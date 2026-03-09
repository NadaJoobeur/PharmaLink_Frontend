# MedFinder Frontend

![Angular](https://img.shields.io/badge/Angular-17-red)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![SCSS](https://img.shields.io/badge/Style-SCSS-pink)
![License](https://img.shields.io/badge/License-MIT-green)

MedFinder est une **plateforme digitale de recherche et de réservation de médicaments** permettant aux patients de trouver rapidement leurs médicaments dans les pharmacies proches et de les réserver en ligne.

Le projet vise à :
- faciliter l'accès aux médicaments
- améliorer la communication entre patients et pharmacies
- optimiser la gestion des réservations et des ordonnances

Le frontend est développé avec **Angular** et propose plusieurs interfaces adaptées aux différents rôles de la plateforme : Patient, Pharmacien, Assistant Pharmacien et Administrateur.

L'interface patient est conçue comme une **application web responsive (mobile-first)**. Dans une phase ultérieure, cette interface sera étendue avec **Ionic** afin de proposer une **application mobile avec notifications en temps réel**.

---

## Table of Contents

- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Application Modules](#application-modules)
- [Installation](#installation)
- [Configuration](#configuration)
- [Authentication](#authentication)
- [Related Repositories](#related-repositories)
- [Future Improvements](#future-improvements)

---

## Architecture

Le projet suit une **architecture modulaire orientée fonctionnalités**, permettant :
- une meilleure maintenabilité
- une organisation claire du code
- une séparation logique des responsabilités
- une réutilisation des composants

```bash
medfinder-frontend/
│
├── src/
│   ├── app/
│   │   ├── core/        # services globaux, guards, interceptors
│   │   ├── shared/      # composants et utilitaires réutilisables
│   │   ├── layout/      # layouts des différentes interfaces
│   │   └── features/    # modules fonctionnels
│   │       ├── auth/
│   │       ├── patient/
│   │       ├── pharmacist/
│   │       ├── assistant/
│   │       └── admin/
│   │
│   ├── assets/
│   └── environments/
│
└── angular.json
```

---

## Tech Stack

| Technology | Purpose |
|------------|---------|
| Angular 17+ | Frontend framework |
| TypeScript | Main programming language |
| Angular Material | UI components |
| SCSS | Styling |
| RxJS | Reactive programming |
| Angular Router | Navigation |
| HttpClient | API communication |
| JWT | Authentication |
| Leaflet / Google Maps | Map and geolocation |
| Ionic *(future phase)* | Mobile application |

---

## Application Modules

### Patient Space

Interface destinée aux patients pour **rechercher et réserver des médicaments**.

**Fonctionnalités :**
- recherche de médicaments
- scan ou upload d'ordonnance
- reconnaissance automatique via **OCR**
- affichage des pharmacies proches
- réservation de médicaments
- suivi des réservations
- historique des commandes
- notifications

Cette interface est **mobile-first** et optimisée pour les smartphones.

Une **version mobile Ionic** est prévue afin de permettre :
- notifications push en temps réel
- meilleure expérience mobile
- accès rapide aux réservations

---

### Pharmacist Space

Interface permettant au pharmacien de gérer son activité.

**Fonctionnalités :**
- gestion du stock de médicaments
- traitement des réservations
- consultation des ordonnances
- gestion des assistants
- gestion du profil de la pharmacie

---

### Assistant Pharmacist Space

Interface simplifiée pour assister le pharmacien.

**Fonctionnalités :**
- consultation du stock
- traitement des réservations
- consultation des ordonnances

---

### Administrator Space

Interface de gestion globale de la plateforme.

**Fonctionnalités :**
- gestion des comptes utilisateurs
- validation des pharmacies
- gestion des règles système
- consultation des statistiques

---

## Installation

### Prérequis

- Node.js 18+
- Angular CLI

```bash
npm install -g @angular/cli
```

### Installation des dépendances

```bash
npm install
```

### Lancement du serveur de développement

```bash
ng serve
```

Application accessible sur : [http://localhost:4200](http://localhost:4200)

---

## Configuration

Créer le fichier `src/environments/environment.ts` :

```typescript
export const environment = {
  production: false,
  apiUrl: "http://localhost:8080/api"
};
```

---

## Authentication

L'application utilise **JWT (JSON Web Token)** pour sécuriser la communication avec le backend.

Un **HTTP Interceptor Angular** ajoute automatiquement le token aux requêtes HTTP.

---

## Related Repositories

| Repository | Description |
|------------|-------------|
| [MedFinder_Backend](https://github.com/MedFinder_Backend) | Backend API (Spring Boot) |
| [MedFinder_AI](https://github.com/MedFinder_AI) | OCR Service (Python + OpenCV + OCR) |

---

## Future Improvements

- Application mobile complète avec Ionic
- Notifications push en temps réel
- Amélioration du moteur de recherche de médicaments
- Amélioration de l'expérience utilisateur
