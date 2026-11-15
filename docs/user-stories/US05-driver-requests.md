# US05 — Consulter les demandes correspondant à ses destinations

**Responsable :** FERCHICHI Rayen · **Version :** V1 · **Priorité :** MUST · **Valeur / Effort :** 3 / 2 · **Dépend de :** US02, US03

> En tant que chauffeur, je veux consulter les demandes correspondant à mes destinations afin de repérer celles auxquelles je peux répondre.

## Critères d'acceptation

- [ ] Le chauffeur voit les demandes dont la destination fait partie de celles qu’il dessert (exemple : un chauffeur qui dessert Béja voit la demande Bab Saadoun → Béja).
- [ ] Chaque demande affiche le trajet, la date, l’heure souhaitée et le nombre de passagers.
- [ ] Les demandes déjà confirmées ne sont plus proposées.

## Où coder

| Couche | Emplacement |
| --- | --- |
| API | `backend/src/features/driver-requests/` — `GET /api/driver/requests` |
| Tests API | `backend/src/features/driver-requests/driver-requests.test.ts` (les critères sont déjà listés en `it.todo`) |
| Frontend | `frontend/src/app/features/driver-requests/` — route `/driver/requests` (déjà branchée) |

## Notes

- Jointure sur `driver_destinations` ; exclure les statuts `CONFIRMED` et `CANCELLED` (US11 : une demande annulée disparaît aussi).
- Chaque ligne doit mener à l’écran de proposition d’US06 : `/driver/requests/:id/propose`.

## Definition of Done

- [ ] Interface, traitement, données enregistrées **et** tests (pas de maquette statique)
- [ ] Tous les critères d'acceptation ci-dessus vérifiés
- [ ] PR relue par au moins un autre membre
