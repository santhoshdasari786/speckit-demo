import { validateStateTransition } from '../../../src/publication/stateTransitionRules.js';

describe('stateTransitionRules', () => {
  describe('validateStateTransition', () => {
    it('allows transition from draft to unpublished', () => {
      const result = validateStateTransition('draft', 'unpublished');
      expect(result.valid).toBe(true);
    });

    it('allows transition from draft to published', () => {
      const result = validateStateTransition('draft', 'published');
      expect(result.valid).toBe(true);
    });

    it('allows transition from unpublished to published', () => {
      const result = validateStateTransition('unpublished', 'published');
      expect(result.valid).toBe(true);
    });

    it('allows transition from unpublished to draft', () => {
      const result = validateStateTransition('unpublished', 'draft');
      expect(result.valid).toBe(true);
    });

    it('allows transition from published to unpublished', () => {
      const result = validateStateTransition('published', 'unpublished');
      expect(result.valid).toBe(true);
    });

    it('allows transition from published to draft', () => {
      const result = validateStateTransition('published', 'draft');
      expect(result.valid).toBe(true);
    });

    it('blocks transition from a state to itself', () => {
      expect(validateStateTransition('draft', 'draft').valid).toBe(false);
      expect(validateStateTransition('published', 'published').valid).toBe(false);
      expect(validateStateTransition('unpublished', 'unpublished').valid).toBe(false);
    });

    it('returns descriptive error message when transition is invalid', () => {
      const result = validateStateTransition('draft', 'draft');
      expect(result.error).toContain('same state');
    });

    it('includes reason in result for valid transition', () => {
      const result = validateStateTransition('draft', 'published');
      expect(result.reason).toBeDefined();
      expect(result.reason).toContain('draft');
    });
  });
});
