import { describe, it } from 'vitest';

// US13 — Annuler une proposition de départ  (docs/user-stories/US13-proposal-cancel.md)
// Turn each it.todo into a real test as the criterion gets implemented.
describe("US13 — Annuler une proposition de départ", () => {
  it.todo("Le chauffeur peut annuler uniquement ses propres propositions.");
  it.todo("Une proposition ne peut être annulée que tant que le passager ne l’a pas acceptée.");
  it.todo("Le statut de la proposition est mis à jour après l’annulation (« Annulée »).");
  it.todo("Le passager peut constater que la proposition a été annulée.");
  it.todo("Une proposition déjà acceptée ne peut pas être annulée avec cette fonctionnalité.");
});
