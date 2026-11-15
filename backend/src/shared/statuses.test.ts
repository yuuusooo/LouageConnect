import { describe, expect, it } from 'vitest';
import { canTransitionProposal, canTransitionRequest } from './statuses';

describe('request status transitions', () => {
  it('allows the nominal path PENDING -> PROPOSED -> CONFIRMED', () => {
    expect(canTransitionRequest('PENDING', 'PROPOSED')).toBe(true);
    expect(canTransitionRequest('PROPOSED', 'CONFIRMED')).toBe(true);
  });

  it('allows cancelling only before confirmation (US11)', () => {
    expect(canTransitionRequest('PENDING', 'CANCELLED')).toBe(true);
    expect(canTransitionRequest('PROPOSED', 'CANCELLED')).toBe(true);
    expect(canTransitionRequest('CONFIRMED', 'CANCELLED')).toBe(false);
  });

  it('treats CONFIRMED and CANCELLED as final', () => {
    expect(canTransitionRequest('CONFIRMED', 'PENDING')).toBe(false);
    expect(canTransitionRequest('CANCELLED', 'PENDING')).toBe(false);
  });
});

describe('proposal status transitions', () => {
  it('lets a pending proposal be accepted, refused or cancelled', () => {
    expect(canTransitionProposal('PENDING', 'ACCEPTED')).toBe(true);
    expect(canTransitionProposal('PENDING', 'REFUSED')).toBe(true);
    expect(canTransitionProposal('PENDING', 'CANCELLED')).toBe(true);
  });

  it('forbids cancelling an accepted proposal (US13)', () => {
    expect(canTransitionProposal('ACCEPTED', 'CANCELLED')).toBe(false);
  });
});
