# PharmaLink — Frontend

PharmaLink est une app web et mobile conçue pour faciliter l'accès aux médicaments dans les pharmacies. Face aux difficultés rencontrées par de nombreux patients pour trouver leurs traitements, PharmaLink met en relation les patients avec les pharmacies proches qui ont les médicaments disponibles, en temps réel.

Ce Repo regroupe les deux interfaces clientes de la plateforme : une application web Angular pour les pharmaciens, les assistants et les administrateurs, et une application mobile Flutter pour les patients.

---

## Structure du Repo

```
pharmalink-frontend/
├── web/        # Application Angular — Pharmacien / Assistant / Admin
└── mobile/     # Application Flutter — Patient
```

---

## Application Web (Angular)

L'application web est l'outil de travail quotidien du personnel de pharmacie. Elle est conçue pour des utilisateurs qui gèrent un stock, traitent des réservations et suivent des notifications — pas pour naviguer ou découvrir. La structure reflète ça : chaque rôle arrive sur son espace propre, avec exactement ce dont il a besoin.

### Stack technique

- **Framework** : Angular 17+
- **Langage** : TypeScript
- **Styles** : Angular Material + SCSS personnalisé
- **Gestion d'état** : RxJS / Services Angular
- **HTTP** : Angular HttpClient avec intercepteur JWT
- **Cartographie** : Leaflet.js

### Fonctionnalités par rôle

**Pharmacien**
- Gestion du profil de la pharmacie : coordonnées, horaires
- Gestion complète du stock : ajout, mise à jour des quantités, suppression d'un médicament
- Traitement des réservations : accepter ou refuser, consulter l'ordonnance jointe
- Gestion des comptes assistants : création, modification, suppression
- Réception des notifications : nouvelles réservations, annulations, expirations

**Assistant**
- Accès au stock avec le même périmètre que le pharmacien, sans la gestion des comptes
- Traitement des réservations et envoi de notifications aux patients

**Administrateur**
- Validation ou rejet des inscriptions de nouvelles pharmacies
- Gestion des comptes pharmaciens et patients
- Configuration des paramètres système : rayon de recherche minimal, rayon maximal, nombre maximum de résultats retournés
- Consultation du tableau de bord statistiques

### Installation

**Prérequis**
- Node.js 18+
- Angular CLI 17+

```bash
cd web
npm install
```

**Configuration**

Renommer `src/environments/environment.example.ts` en `environment.ts` et renseigner :

```typescript
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080/api',
  mapTileUrl: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
};
```

**Lancement en développement**

```bash
ng serve
```

Accessible sur `http://localhost:4200`.

**Build de production**

```bash
ng build --configuration production
```

---

## Application Mobile (Flutter)

L'application mobile est l'interface du patient. Le parcours est volontairement court : scanner une ordonnance, voir les pharmacies proches qui ont ce qu'il faut, réserver. Le reste — les notifications, l'historique, les suggestions de génériques — est là quand c'est utile, sans encombrer le chemin principal.

### Stack technique

- **Framework** : Flutter 3.x
- **Langage** : Dart
- **Gestion d'état** : BLoC / Cubit
- **HTTP** : Dio
- **Cartes et géolocalisation** : Google Maps Flutter + Geolocator
- **Stockage local** : Flutter Secure Storage
- **Caméra** : packages `camera` et `image_picker`
- **Notifications push** : Firebase Cloud Messaging (FCM)

### Fonctionnalités

- Recherche manuelle de médicaments par nom commercial ou DCI, avec autocomplétion
- Scan d'ordonnance via la caméra ou une image importée depuis la galerie
- Affichage des pharmacies proches avec filtrage par rayon de distance
- Réservation avec deadline de récupération
- Envoi de l'ordonnance scannée au moment de la réservation
- Annulation de réservation
- Historique des réservations avec suivi des statuts
- Notifications push pour les confirmations, refus et expirations
- Suggestions d'équivalents génériques lors de la recherche (réservé aux patients)

### Installation

**Prérequis**
- Flutter SDK 3.x
- Dart 3.x
- Android Studio ou Xcode selon la plateforme

```bash
cd mobile
flutter pub get
```

**Configuration**

Créer un fichier `.env` à la racine du dossier `mobile/` :

```
API_BASE_URL=http://localhost:8080/api
GOOGLE_MAPS_API_KEY=votre_clé_google_maps
FCM_SENDER_ID=votre_fcm_sender_id
```

**Lancement**

```bash
flutter run
```

**Build**

```bash
# Android
flutter build apk --release

# iOS
flutter build ios --release
```

---

## Authentification

Les deux applications utilisent des JWT pour communiquer avec le backend. Côté Angular, un intercepteur HTTP attache le token à chaque requête sortante et redirige vers la page de connexion en cas de réponse 401. Côté Flutter, le token est conservé entre les sessions via `flutter_secure_storage`.

Le contrôle d'accès par rôle est appliqué côté client — guards de route Angular, navigation conditionnelle Flutter — et renforcé côté serveur.

---

## Repos associés

- **[Medfinder-backend](https://github.com/ChadhaCap/MedFinder_Backend)** — API REST Spring Boot
- **[Medfinder-ai](https://github.com/ChadhaCap/MedFinder_AI)** — Microservice de lecture d'ordonnances (Python, OpenCV, PaddleOCR)


