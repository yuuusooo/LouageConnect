# US02 — Se connecter et accéder à l’espace de son rôle

**Responsable :** BOUDHIR Med Youssef · **Version :** V1 · **Priorité :** MUST · **Valeur / Effort :** 3 / 3 · **Dépend de :** US01

> En tant qu’utilisateur inscrit, je veux me connecter afin d’accéder à l’espace correspondant à mon rôle (passager, chauffeur ou administrateur).

## Critères d'acceptation

- [ ] Avec des identifiants corrects, l’utilisateur arrive dans l’espace de son rôle.
- [ ] Avec des identifiants incorrects, un message d’erreur s’affiche et l’accès est refusé.
- [ ] Sans connexion, les pages réservées aux utilisateurs ne sont pas accessibles ; un utilisateur ne peut pas ouvrir l’espace d’un autre rôle.

## Où coder

| Couche | Emplacement |
| --- | --- |
| API | `backend/src/features/login/` — `POST /api/auth/login`, `GET /api/auth/me` |
| Tests API | `backend/src/features/login/login.test.ts` (les critères sont déjà listés en `it.todo`) |
| Frontend | `frontend/src/app/features/login/` — route `/auth/login` (déjà branchée) |

## Notes

- Socle déjà fourni : `middleware/auth.ts` (`signToken`, `authenticate`, `requireRole`) côté API ; `AuthService`, `authInterceptor` et `roleGuard` côté Angular. À valider et compléter.
- Réponse attendue de `POST /api/auth/login` : `{ token, user: { id, name, email, role } }` (voir `docs/API.md`).
- US02 est la plus coûteuse avec US08 : à faire relire par un second membre. À démarrer en premier.
- Comptes de test : `npm run db:reset` dans `backend/` (mot de passe `Password123!`).

## Definition of Done

- [ ] Interface, traitement, données enregistrées **et** tests (pas de maquette statique)
- [ ] Tous les critères d'acceptation ci-dessus vérifiés
- [ ] PR relue par au moins un autre membre (**obligatoire** : US coûteuse)
