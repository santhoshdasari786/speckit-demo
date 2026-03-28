import { PublicationState } from './types.js';

export interface TransitionValidationResult {
  valid: boolean;
  error?: string;
  reason?: string;
}

/**
 * Validates state transitions for blog posts.
 * Rules:
 * - All states can transition to each other (draft ↔ unpublished ↔ published)
 * - Cannot transition to the same state
 */
export function validateStateTransition(
  fromState: PublicationState,
  toState: PublicationState,
): TransitionValidationResult {
  // Block transition to same state
  if (fromState === toState) {
    return {
      valid: false,
      error: `Cannot transition to the same state: ${fromState}`,
    };
  }

  // All other transitions are allowed
  const validTransitions: Record<PublicationState, PublicationState[]> = {
    draft: ['unpublished', 'published'],
    unpublished: ['draft', 'published'],
    published: ['draft', 'unpublished'],
  };

  const allowedTargets = validTransitions[fromState] || [];
  if (!allowedTargets.includes(toState)) {
    return {
      valid: false,
      error: `Transition from ${fromState} to ${toState} is not allowed`,
    };
  }

  return {
    valid: true,
    reason: `Post can be transitioned from ${fromState} to ${toState}`,
  };
}

/**
 * Gets all valid target states for a given source state
 */
export function getValidTransitionTargets(fromState: PublicationState): PublicationState[] {
  const transitions: Record<PublicationState, PublicationState[]> = {
    draft: ['unpublished', 'published'],
    unpublished: ['draft', 'published'],
    published: ['draft', 'unpublished'],
  };
  return transitions[fromState] || [];
}
