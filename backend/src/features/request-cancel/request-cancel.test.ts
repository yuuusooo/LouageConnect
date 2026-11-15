import { describe, it } from 'vitest';

// US11 — Annuler une demande non confirmée  (docs/user-stories/US11-request-cancel.md)
// Turn each it.todo into a real test as the criterion gets implemented.
describe("US11 — Annuler une demande non confirmée", () => {
  it.todo("Le passager peut annuler une demande « En attente » ou « Proposée » ; elle passe au statut « Annulée ».");
  it.todo("Une demande annulée n’apparaît plus dans la liste des chauffeurs.");
  it.todo("L’annulation d’une demande déjà confirmée est refusée avec un message.");
});
