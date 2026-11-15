# Contribuer à LouageConnect

## Workflow Git

- `main` = toujours démontrable. **Pas de commit direct** : tout passe par une Pull Request.
- Une branche par User Story : `feature/US03-request-create` (nom = id + dossier de la feature).
- Commits courts, préfixés par l'US : `US03: valider la date côté API`.
- PR petites et fréquentes (au moins une fois par jour de travail) : intégrer tôt évite les mauvaises surprises.
- Avant d'ouvrir une PR : `git pull --rebase origin main`, puis `npm test` dans `backend/` et `npm test` + `npm run build` dans `frontend/`. La CI refait les mêmes vérifications.
- **Relecture :** au moins un autre membre approuve. Pour **US02 et US08** (les plus coûteuses) la relecture est obligatoire et faite par un second membre.
- Règle d'or : une demande de modification sur un fichier d'un autre membre se discute avant (chat du groupe), puis se fait dans une petite PR dédiée.

## Éviter les conflits

Le squelette est conçu pour que chacun travaille dans **ses propres dossiers** :

| Je touche | Je ne touche pas (sans prévenir) |
| --- | --- |
| `backend/src/features/<ma-feature>/` | `backend/src/routes/index.ts` (déjà câblé) |
| `frontend/src/app/features/<ma-feature>/` | `frontend/src/app/app.routes.ts` et `routes/*.routes.ts` (déjà câblés) |
| `docs/user-stories/<mon-US>.md` (cocher les critères) | `backend/src/db/schema.sql`, `shared/statuses.ts`, `core/models.ts` |

Les fichiers de la colonne de droite sont **partagés**. Si une US a besoin d'une colonne, d'un statut ou d'un champ en plus : message au groupe, petite PR dédiée mergée vite, puis tout le monde fait `git pull --rebase`. Après un changement de `schema.sql` : `npm run db:reset`.

## Intégration entre features

- **Pages hôtes et composants intégrés** : `proposal-list` (US07) héberge `proposal-accept` (US08) et `proposal-refuse` (US10) ; `request-list` (US04) héberge `request-cancel` (US11) ; `driver-proposals` (US09) héberge `proposal-cancel` (US13). Ces composants reçoivent `[proposal]` / `[request]` et émettent `(done)`. Le propriétaire de la page hôte les ajoute au template quand le composant est prêt (ou le propriétaire du composant le fait dans sa PR).
- **Données de test** : `npm run db:reset` crée des comptes et deux demandes (une en attente, une avec proposition) pour travailler sans attendre les autres US.
- **Statuts** : toujours utiliser `backend/src/shared/statuses.ts` (`canTransitionRequest`, `canTransitionProposal`) et le composant `<app-status-badge>` ; jamais de chaîne de statut écrite à la main. Le dernier risque du backlog est l'incohérence des statuts : toute règle de changement de statut se discute dans `docs/STATUTS.md`.

## Conventions

- API : JSON, `camelCase`, erreurs `{ "message": "..." }` (voir `docs/API.md`). Messages destinés à l'utilisateur en français.
- Identité de l'utilisateur : toujours depuis `req.user` (jeton), jamais depuis le corps de la requête. Chaque endpoint déclare `authenticate` et `requireRole(...)`.
- Validation des entrées avec `zod` ; les erreurs de validation deviennent des 400 automatiquement.
- Requêtes SQL paramétrées uniquement (`pool.query('... WHERE id = ?', [id])`), jamais de concaténation.
- Opérations touchant plusieurs tables (US06, US08) : transaction.
- Angular : composants standalone, `signal` / `input()` / `output()`, un service HTTP par feature (dans son dossier). Appels via l'URL relative `/api/...` (proxy de dev vers le port 3000).

## Definition of Done (par US)

- [ ] Interface, traitement, données enregistrées **et** tests : aucune maquette statique
- [ ] Chaque critère d'acceptation de la fiche `docs/user-stories/USxx-*.md` est vérifié (cases cochées dans la PR)
- [ ] Les `it.todo` de la feature sont devenus de vrais tests
- [ ] CI verte, PR relue

## Avant la démo du 18 novembre

Écrire le scénario (parcours V1 : connexion passager → demande → chauffeur → proposition → acceptation → statut « Confirmée »), le répéter avec `npm run db:reset` et les comptes de démo.
