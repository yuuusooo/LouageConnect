// Single source of truth for statuses and their transitions. See docs/STATUTS.md.
// The frontend mirrors these values in frontend/src/app/core/models.ts.

export const REQUEST_STATUS = {
  PENDING: 'PENDING', // « En attente »
  PROPOSED: 'PROPOSED', // « Proposée »
  CONFIRMED: 'CONFIRMED', // « Confirmée »
  CANCELLED: 'CANCELLED', // « Annulée »
} as const;
export type RequestStatus = (typeof REQUEST_STATUS)[keyof typeof REQUEST_STATUS];

export const PROPOSAL_STATUS = {
  PENDING: 'PENDING', // « En attente »
  ACCEPTED: 'ACCEPTED', // « Acceptée »
  REFUSED: 'REFUSED', // « Refusée »
  CANCELLED: 'CANCELLED', // « Annulée »
} as const;
export type ProposalStatus = (typeof PROPOSAL_STATUS)[keyof typeof PROPOSAL_STATUS];

export const REQUEST_TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  PENDING: ['PROPOSED', 'CANCELLED'],
  // PROPOSED -> PENDING: when every open proposal was refused / cancelled (to be confirmed by the team).
  PROPOSED: ['PENDING', 'CONFIRMED', 'CANCELLED'],
  CONFIRMED: [],
  CANCELLED: [],
};

export const PROPOSAL_TRANSITIONS: Record<ProposalStatus, ProposalStatus[]> = {
  PENDING: ['ACCEPTED', 'REFUSED', 'CANCELLED'],
  ACCEPTED: [],
  REFUSED: [],
  CANCELLED: [],
};

export function canTransitionRequest(from: RequestStatus, to: RequestStatus): boolean {
  return REQUEST_TRANSITIONS[from].includes(to);
}

export function canTransitionProposal(from: ProposalStatus, to: ProposalStatus): boolean {
  return PROPOSAL_TRANSITIONS[from].includes(to);
}
