# Backlog et répartition

Source : [product-backlog.pdf](product-backlog.pdf) (remis le 2 novembre 2026). Les critères d'acceptation de chaque US sont dans `docs/user-stories/`.

## V1 — 18 novembre 2026 (9 US, 17 points)

| US | User Story | Responsable | Version | MoSCoW | Valeur / Effort | Dépend de |
| --- | --- | --- | --- | --- | --- | --- |
| [US01](user-stories/US01-register.md) | Créer un compte (passager ou chauffeur) | BEN GHEZAIL Rayen | V1 | MUST | 3 / 2 | — |
| [US02](user-stories/US02-login.md) | Se connecter et accéder à l’espace de son rôle | BOUDHIR Med Youssef | V1 | MUST | 3 / 3 | US01 |
| [US03](user-stories/US03-request-create.md) | Publier une demande de trajet | FERCHICHI Rayen | V1 | MUST | 3 / 2 | US02 |
| [US04](user-stories/US04-request-list.md) | Suivre ses demandes et leur statut | BEN GHEZAIL Rayen | V1 | MUST | 3 / 1 | US03 |
| [US05](user-stories/US05-driver-requests.md) | Consulter les demandes correspondant à ses destinations | FERCHICHI Rayen | V1 | MUST | 3 / 2 | US02, US03 |
| [US06](user-stories/US06-proposal-create.md) | Proposer un départ en réponse à une demande | KORTAS Salsabil | V1 | MUST | 3 / 2 | US05 |
| [US07](user-stories/US07-proposal-list.md) | Consulter les propositions reçues | KORTAS Salsabil | V1 | MUST | 3 / 1 | US06 |
| [US08](user-stories/US08-proposal-accept.md) | Accepter une proposition et confirmer le trajet | OUREGHI Elaa | V1 | MUST | 3 / 3 | US07 |
| [US09](user-stories/US09-driver-proposals.md) | Suivre ses propositions et confirmations | BOUDHIR Med Youssef | V1 | SHOULD | 2 / 1 | US06, US08 |

## V2 — 9 décembre 2026 (4 US, 6 points)

| US | User Story | Responsable | Version | MoSCoW | Valeur / Effort | Dépend de |
| --- | --- | --- | --- | --- | --- | --- |
| [US10](user-stories/US10-proposal-refuse.md) | Refuser une proposition | FERCHICHI Rayen | V2 | SHOULD | 2 / 1 | US07 |
| [US11](user-stories/US11-request-cancel.md) | Annuler une demande non confirmée | KORTAS Salsabil | V2 | SHOULD | 1 / 1 | US03 |
| [US12](user-stories/US12-admin-dashboard.md) | Suivre l’activité depuis un tableau de bord | OUREGHI Elaa | V2 | SHOULD | 2 / 2 | US02, US03, US06, US08 |
| [US13](user-stories/US13-proposal-cancel.md) | Annuler une proposition de départ | BOUDHIR Med Youssef | V2 | SHOULD | 2 / 2 | US06 |

## Hors versions

- **US14** — Publier et gérer ses départs planifiés (COULD). Optionnelle : seulement si le temps le permet. Non affectée.
- **US15** — Gérer les stations et destinations (WON’T). Reportée (stations préchargées). Non affectée.

## Parcours démontré par la V1

Passager connecté (US02) → publie une demande (US03) → le chauffeur la consulte (US05) → propose un départ (US06) → le passager consulte la proposition (US07) → l'accepte (US08) → trajet confirmé, statut visible (US04).

## Ordre conseillé

1. US01, US02, US03 en premier (le reste en dépend). Les comptes et données de démo (`npm run db:reset`) permettent de commencer les autres US sans attendre.
2. US05 → US06 → US07 → US08 (la chaîne du parcours).
3. US04 et US09 en parallèle dès que les données existent.
4. Intégration et test du parcours complet à chaque étape ; répétition de la démo avant le 18 novembre.
