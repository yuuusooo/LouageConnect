# US10 — Refuser une proposition

**Responsable :** FERCHICHI Rayen · **Version :** V2 · **Priorité :** SHOULD · **Valeur / Effort :** 2 / 1 · **Dépend de :** US07

> En tant que passager, je veux refuser une proposition qui ne me convient pas afin d’attendre une meilleure offre.

## Critères d'acceptation

- [ ] La proposition refusée passe au statut « Refusée » et n’offre plus d’action.
- [ ] La demande reste ouverte et peut recevoir d’autres propositions.
- [ ] Le refus est visible par le chauffeur concerné (US09).

## Où coder

| Couche | Emplacement |
| --- | --- |
| API | `backend/src/features/proposal-refuse/` — `POST /api/proposals/:id/refuse` |
| Tests API | `backend/src/features/proposal-refuse/proposal-refuse.test.ts` (les critères sont déjà listés en `it.todo`) |
| Frontend | `frontend/src/app/features/proposal-refuse/` — composant intégré dans la page `proposal-list` |

## Notes

- Question ouverte : si la dernière proposition en attente est refusée, la demande revient-elle à « En attente » ? Voir `docs/STATUTS.md`.

## Definition of Done

- [ ] Interface, traitement, données enregistrées **et** tests (pas de maquette statique)
- [ ] Tous les critères d'acceptation ci-dessus vérifiés
- [ ] PR relue par au moins un autre membre
