# US03 — Publier une demande de trajet

**Responsable :** FERCHICHI Rayen · **Version :** V1 · **Priorité :** MUST · **Valeur / Effort :** 3 / 2 · **Dépend de :** US02

> En tant que passager, je veux publier une demande de trajet afin que des chauffeurs puissent me proposer un départ.

## Critères d'acceptation

- [ ] Le passager renseigne la station de départ, la destination, la date, l’heure souhaitée et le nombre de passagers.
- [ ] Une demande incomplète est refusée avec un message clair.
- [ ] Une demande valide est enregistrée avec le statut « En attente » et apparaît dans la liste du passager. Exemple : Bab Saadoun → Béja, 16 h 30, 2 personnes.

## Où coder

| Couche | Emplacement |
| --- | --- |
| API | `backend/src/features/request-create/` — `POST /api/requests` |
| Tests API | `backend/src/features/request-create/request-create.test.ts` (les critères sont déjà listés en `it.todo`) |
| Frontend | `frontend/src/app/features/request-create/` — route `/passenger/requests/new` (déjà branchée) |

## Notes

- Valider le corps avec zod (`schema.parse(req.body)` : les erreurs deviennent automatiquement des 400, voir `shared/errors.ts`).
- Statut initial `PENDING` (colonne par défaut). `passenger_id` vient de `req.user.id`, jamais du corps de la requête.

## Definition of Done

- [ ] Interface, traitement, données enregistrées **et** tests (pas de maquette statique)
- [ ] Tous les critères d'acceptation ci-dessus vérifiés
- [ ] PR relue par au moins un autre membre
