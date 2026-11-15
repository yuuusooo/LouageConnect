# US12 — Suivre l’activité depuis un tableau de bord

**Responsable :** OUREGHI Elaa · **Version :** V2 · **Priorité :** SHOULD · **Valeur / Effort :** 2 / 2 · **Dépend de :** US02, US03, US06, US08

> En tant qu’administrateur, je veux disposer d’un tableau de bord afin de suivre les demandes, les propositions, les confirmations et les destinations.

## Critères d'acceptation

- [ ] Le tableau de bord affiche le nombre de demandes, de propositions et de confirmations.
- [ ] Il présente la répartition des demandes par destination et la liste des demandes récentes.
- [ ] Il est accessible uniquement à l’administrateur.

## Où coder

| Couche | Emplacement |
| --- | --- |
| API | `backend/src/features/admin-dashboard/` — `GET /api/admin/stats` |
| Tests API | `backend/src/features/admin-dashboard/admin-dashboard.test.ts` (les critères sont déjà listés en `it.todo`) |
| Frontend | `frontend/src/app/features/admin-dashboard/` — route `/admin/dashboard` (déjà branchée) |

## Notes

- Requêtes `COUNT(*)` et `GROUP BY destination_station_id`. Compte de test : `admin@louage.tn`.

## Definition of Done

- [ ] Interface, traitement, données enregistrées **et** tests (pas de maquette statique)
- [ ] Tous les critères d'acceptation ci-dessus vérifiés
- [ ] PR relue par au moins un autre membre
