# US01 — Créer un compte (passager ou chauffeur)

**Responsable :** BEN GHEZAIL Rayen · **Version :** V1 · **Priorité :** MUST · **Valeur / Effort :** 3 / 2 · **Dépend de :** —

> En tant que visiteur, je veux créer un compte de passager ou de chauffeur afin d’accéder aux fonctionnalités de mon rôle.

## Critères d'acceptation

- [ ] Le visiteur choisit son rôle et renseigne ses informations (nom, e-mail, mot de passe) ; un chauffeur indique les destinations qu’il dessert.
- [ ] Une inscription incomplète ou avec un e-mail déjà utilisé est refusée avec un message clair.
- [ ] Après l’inscription, le compte est enregistré et permet de se connecter.

## Où coder

| Couche | Emplacement |
| --- | --- |
| API | `backend/src/features/register/` — `POST /api/auth/register` |
| Tests API | `backend/src/features/register/register.test.ts` (les critères sont déjà listés en `it.todo`) |
| Frontend | `frontend/src/app/features/register/` — route `/auth/register` (déjà branchée) |

## Notes

- Hasher le mot de passe avec bcryptjs (voir `backend/src/db/cli.ts` pour un exemple). Les comptes chauffeurs sont actifs dès l’inscription.
- Les destinations du chauffeur vont dans la table `driver_destinations` ; la liste des stations vient de `GET /api/stations` (déjà fournie).
- E-mail déjà utilisé : répondre 409 avec un message clair (colonne `email` UNIQUE).

## Definition of Done

- [ ] Interface, traitement, données enregistrées **et** tests (pas de maquette statique)
- [ ] Tous les critères d'acceptation ci-dessus vérifiés
- [ ] PR relue par au moins un autre membre
