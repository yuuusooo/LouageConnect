# LouageConnect

Plateforme web de coordination des trajets de louage : un **passager** publie une demande, un **chauffeur professionnel** y répond par une proposition de départ, le passager **accepte** et le trajet est **confirmé**, avec un suivi clair du statut à chaque étape.

Projet Nouvelles Technologies 1 — Pr. Faouzi MOUSSA. **V1 : 18 novembre 2026 · V2 : 9 décembre 2026.**

| Couche | Technologie |
| --- | --- |
| Frontend | Angular (`frontend/`) |
| Backend | Node.js + Express + TypeScript (`backend/`) |
| Base de données | MySQL 8 (ou MariaDB / XAMPP) |

## Démarrage rapide

Prérequis : Node.js 22+, et Docker **ou** un MySQL local.

```bash
git clone <url-du-repo> && cd LouageConnect
npm run install:all                      # dépendances backend + frontend
docker compose up -d                     # MySQL (sinon : MySQL local, voir ci-dessous)
cp backend/.env.example backend/.env
npm run db:reset                         # schéma + stations + comptes et données de démo
npm run dev:backend                      # API sur http://localhost:3000
npm run dev:frontend                     # appli sur http://localhost:4200 (dans un 2e terminal)
```

**MySQL local / XAMPP au lieu de Docker :** créer une base `louageconnect` et adapter `DB_USER` / `DB_PASSWORD` dans `backend/.env` (ex. `root` / vide).

### Comptes de démo

Mot de passe de tous les comptes : `Password123!`

| Rôle | E-mail |
| --- | --- |
| Passager | `passager1@louage.tn`, `passager2@louage.tn` |
| Chauffeur | `chauffeur1@louage.tn` (Béja, Jendouba), `chauffeur2@louage.tn` (Sousse, Béja) |
| Administrateur | `admin@louage.tn` |

Tant que la connexion (US02) n'existe pas, `npm run dev:token -- passenger|driver|admin` (dans `backend/`) affiche un JWT à coller dans Postman : `Authorization: Bearer <token>`.

## Organisation du code

```
backend/src/
  features/<feature>/     une US = un dossier (routes, service, tests) — chacun ne touche que le sien
  middleware/auth.ts      authenticate, requireRole, signToken
  shared/                 statuts + transitions, erreurs HTTP
  db/                     schema.sql, seed.sql, cli (init / seed / reset), types
  routes/index.ts         monte tous les routeurs (déjà fait, ne pas modifier)
frontend/src/app/
  features/<feature>/     une US = un dossier (pages ou composants)
  routes/                 routes de chaque espace (déjà câblées)
  core/                   modèles, session, intercepteur, garde de rôle
  shared/                 composants communs (status-badge)
docs/                     backlog, user stories, API, statuts
```

## Qui fait quoi

| Membre | V1 | V2 |
| --- | --- | --- |
| FERCHICHI Rayen | US03, US05 | US10 |
| BOUDHIR Med Youssef | US02, US09 | US13 |
| BEN GHEZAIL Rayen | US01, US04 | — |
| KORTAS Salsabil | US06, US07 | US11 |
| OUREGHI Elaa | US08 | US12 |

Chaque US a sa fiche (critères d'acceptation, endpoints, emplacement du code) dans [`docs/user-stories/`](docs/user-stories). Vue d'ensemble : [`docs/BACKLOG.md`](docs/BACKLOG.md).

## Documentation

- [`CONTRIBUTING.md`](CONTRIBUTING.md) : workflow Git, conventions, règles d'intégration
- [`docs/API.md`](docs/API.md) : contrat des endpoints et formats JSON
- [`docs/STATUTS.md`](docs/STATUTS.md) : statuts des demandes et propositions, transitions, points à valider
- [`docs/product-backlog.pdf`](docs/product-backlog.pdf) : Product Backlog remis au professeur
