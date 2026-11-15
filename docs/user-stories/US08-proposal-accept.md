# US08 — Accepter une proposition et confirmer le trajet

**Responsable :** OUREGHI Elaa · **Version :** V1 · **Priorité :** MUST · **Valeur / Effort :** 3 / 3 · **Dépend de :** US07

> En tant que passager, je veux accepter une proposition afin de confirmer mon trajet avec le chauffeur choisi.

## Critères d'acceptation

- [ ] Le passager valide son choix après une confirmation explicite.
- [ ] La proposition devient « Acceptée » et la demande « Confirmée » ; ce statut est visible dans le suivi du passager (US04).
- [ ] Une demande déjà confirmée ne peut plus accepter une autre proposition ; les autres propositions ne sont plus disponibles.

## Où coder

| Couche | Emplacement |
| --- | --- |
| API | `backend/src/features/proposal-accept/` — `POST /api/proposals/:id/accept` |
| Tests API | `backend/src/features/proposal-accept/proposal-accept.test.ts` (les critères sont déjà listés en `it.todo`) |
| Frontend | `frontend/src/app/features/proposal-accept/` — composant intégré dans la page `proposal-list` |

## Notes

- Tout dans une transaction : proposition → `ACCEPTED`, demande → `CONFIRMED`, autres propositions en attente → `REFUSED` (convention proposée, à valider en équipe : voir `docs/STATUTS.md`).
- Utiliser `SELECT ... FOR UPDATE` sur la demande pour éviter une double acceptation ; réponse 409 si elle est déjà confirmée.
- US08 est l’une des deux US les plus coûteuses : à faire relire par un second membre.

## Definition of Done

- [ ] Interface, traitement, données enregistrées **et** tests (pas de maquette statique)
- [ ] Tous les critères d'acceptation ci-dessus vérifiés
- [ ] PR relue par au moins un autre membre (**obligatoire** : US coûteuse)
