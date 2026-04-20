# Ticket 0 - Frontend Spec
Date: 2026-04-18
Scope: Admin user creation flow
Feature owner: user-management

## 1. Objectif

Ce document gele le contrat frontend du flux de creation admin-driven.
Le but est d ajouter le nouveau flux sans casser l architecture actuelle ni dupliquer les formulaires ou les composants reutilisables.

## 2. Principe d architecture

Le flux de creation reste dans la feature existante `user-management`.
On ne cree pas une nouvelle feature separee pour la creation.

Le frontend doit rester organise ainsi:
- `user-management` pour liste, detail, edition, creation
- `auth` pour login et onboarding premier login
- `staff-profile` ou equivalent existant pour le changement volontaire du mot de passe
- pas de modal de creation
- pas de duplication des champs communs entre roles
- tout bloc, icone, style ou structure reutilisable doit etre porte par un component reutilisable

## 3. Point d entree gele

### 3.1 Page source
La page source est la page de gestion des utilisateurs:
- `src/app/pages/admin/user-management/pages/user-management-page`

### 3.2 Action initiale
Ajout d un bouton:
- libelle: `Nouveau compte`

### 3.3 Navigation
Au clic:
- redirection vers `/admin/users/new`

## 4. Route gelee

Dans `admin.routes.ts`, ajout d une route:
- `path: 'users/new'`

Cette route charge:
- `AdminUserCreatePageComponent`

## 5. Structure UI gelee

### 5.1 Page de creation
Page:
- `pages/admin-user-create-page`

Responsabilite:
- charger le shell
- piloter le type de creation selectionne
- piloter la soumission
- afficher succes / erreur

### 5.2 Composition recommandee
Composants a creer plus tard dans la meme feature:
- `admin-user-create-shell`
- `admin-user-creation-type-picker`
- `admin-user-common-create-fields`
- `admin-user-admin-create-fields`
- `admin-user-patient-create-fields`
- `admin-user-assistant-create-fields`
- `admin-user-new-pharmacy-create-fields`
- `admin-user-existing-pharmacy-pharmacien-fields`

### 5.3 Regle de reutilisation
Les elements suivants doivent etre reutilisables par composants dedies:
- bouton principal
- bouton secondaire
- bloc de section
- en tete de section
- badge ou bloc d information
- champ commun de formulaire
- bloc mot de passe
- bloc retour / annulation
- message de succes
- message d erreur

Aucune duplication HTML ou SCSS n est acceptee si un meme bloc est reutilise dans plusieurs roles.

## 6. Flux UX gele

### 6.1 Ecran de creation
La page `/admin/users/new` affiche:
1. header de page
2. selecteur du type de creation
3. formulaire commun
4. bloc specifique selon le type de creation
5. actions `Annuler` et `Creer`

### 6.2 Types de creation visibles
L admin doit pouvoir choisir:
- `Admin`
- `Patient`
- `Assistant`
- `Nouvelle pharmacie + Pharmacien`
- `Pharmacien pour pharmacie existante`

Important:
- le cas `pharmacien` n est pas traite comme un simple user sans contexte pharmacie
- l UX doit rendre visible cette distinction

## 7. Matrice des champs UI

### 7.1 Champs communs
Toujours visibles pour tous les comptes user:
- `prenom`
- `nom`
- `email`
- `telephone`
- `passwordMode`
- `password` si mode manuel

Le bloc mot de passe doit etre un composant reutilisable.

### 7.2 Admin
Champs specifiques:
- aucun champ metier additionnel en V1

Message UI:
- le nouvel admin recevra son email et mot de passe
- il configurera son TOTP a la premiere connexion

### 7.3 Patient
Champs specifiques:
- aucun champ additionnel dans la page admin en V1

Message UI:
- le patient recevra son email et mot de passe
- il devra completer sa position a la premiere connexion

### 7.4 Assistant
Champs specifiques:
- `pharmacieId`
- `permissions`

Regles UI:
- l admin choisit une pharmacie existante
- le nom du pharmacien actif principal de la pharmacie doit etre visible
- au moins une permission est obligatoire

### 7.5 Nouvelle pharmacie + pharmacien
Champs pharmacie minimaux:
- `pharmacyName`

Champs pharmacien:
- `prenom`
- `nom`
- `email`
- `telephone`
- `passwordMode`
- `password` si manuel

Regles UI:
- l admin cree la pharmacie et son pharmacien principal en une seule action
- les details pharmacie ne sont pas saisis ici en V1
- il faut afficher clairement que le pharmacien complettera les informations pharmacie a sa premiere connexion

### 7.6 Pharmacien pour pharmacie existante
Champs specifiques:
- `pharmacieId`
- infos pharmacien communes

Regles UI:
- si la pharmacie a deja un pharmacien actif principal, il faut afficher ce pharmacien a l ecran
- il faut afficher clairement qu un remplacement metier aura lieu
- aucun champ supplementaire de confirmation metier n est envoye au backend

## 8. Regles de feedback UI

### 8.1 En cas de succes
La page doit afficher:
- message de succes
- role cree
- email cible
- mot de passe genere si le mode etait `GENERATED`

### 8.2 En cas d erreur
La page doit afficher:
- message simple
- si possible rattache au champ
- sinon banner globale reutilisable

## 9. Onboarding premier login gele

### 9.1 Admin
Apres login:
- setup TOTP obligatoire si non configure

### 9.2 Patient
Apres login:
- si position absente, redirection forcee vers completion position
- pas d acces dashboard tant que position absente

### 9.3 Pharmacien
Apres login:
- si les informations pharmacie detaillees sont incompletes, redirection forcee vers completion pharmacie
- pas d acces dashboard tant que la pharmacie n est pas completee

### 9.4 Changement de mot de passe
Apres login:
- l utilisateur peut modifier son mot de passe depuis les parametres existants
- ce changement n est pas impose par un flag ou un ecran obligatoire en V1

## 10. Fichiers frontend cibles pour les tickets suivants

### 10.1 Fichiers existants a faire evoluer
- `src/app/pages/admin/user-management/pages/user-management-page/user-management-page.component.html`
- `src/app/pages/admin/user-management/pages/user-management-page/user-management-page.component.ts`
- `src/app/pages/admin/admin.routes.ts`
- `src/app/pages/auth/login/login.component.ts`
- `src/core/auth/services/auth.service.ts`
- `src/core/auth/models/current-user.model.ts`

### 10.2 Fichiers nouveaux attendus plus tard dans `user-management`
- `src/app/pages/admin/user-management/pages/admin-user-create-page/admin-user-create-page.component.ts`
- `src/app/pages/admin/user-management/pages/admin-user-create-page/admin-user-create-page.component.html`
- `src/app/pages/admin/user-management/pages/admin-user-create-page/admin-user-create-page.component.scss`
- `src/app/pages/admin/user-management/pages/admin-user-create-page/admin-user-create.facade.ts`
- composants reutilisables de formulaire commun et blocs specifiques par type de creation
- modeles core admin pour les payloads de creation

## 11. Regles de clean code gelee
1. Pas de modal de creation.
2. Pas de duplication des champs communs.
3. Pas de composant generique flou qui melange tous les cas sans separation lisible.
4. Pas de logique metier cachee dans le HTML.
5. Le facade de page porte l orchestration, pas les composants de presentation.
6. Les blocs specifiques par role restent dans `user-management`.
7. Tout bloc visuel reutilisable doit etre extrait dans un component reutilisable.
8. Toute logique de mapping ou transformation reste dans facade, service ou helper dedie, pas dans les composants d affichage.

## 12. Hors scope Ticket 0
- aucun composant Angular implemente
- aucune route ajoutee
- aucun appel HTTP ajoute
- aucun style ajoute

## 13. Definition of Done Ticket 0
Le Ticket 0 frontend est termine si:
1. le point d entree `/admin/users/new` est valide conceptuellement
2. les types de creation sont geles
3. les champs UI par type de creation sont geles
4. la structure de la page et des composants futurs est gelee
5. le flux de premier login est aligne avec le backend
6. la regle "tout bloc reutilisable devient un component reutilisable" est adoptee
