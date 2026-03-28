import { createPublicationEvent } from '../../../src/publication/publicationEventService.js';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { PublicationEvent, PublicationState } from '../../../src/publication/types.js';

describe('publicationEventService', () => {
  describe('createPublicationEvent', () => {
    it('creates event with provided from and to states', () => {
      const event = createPublicationEvent('draft', 'published', 'manager@example.com');
      expect(event.fromState).toBe('draft');
      expect(event.toState).toBe('published');
    });

    it('records actor email in event', () => {
      const email = 'content-manager@blog.dev';
      const event = createPublicationEvent('unpublished', 'published', email);
      expect(event.actor).toBe(email);
    });

    it('records timestamp in ISO 8601 format', () => {
      const event = createPublicationEvent('draft', 'unpublished', 'manager@test.dev');
      expect(event.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });

    it('includes readable description of transition', () => {
      const event = createPublicationEvent('draft', 'published', 'manager@test.dev');
      expect(event.description).toContain('draft');
      expect(event.description).toContain('published');
    });

    it('generates unique event IDs', () => {
      const event1 = createPublicationEvent('draft', 'published', 'mgr1@test.dev');
      const event2 = createPublicationEvent('draft', 'published', 'mgr2@test.dev');
      expect(event1.id).not.toBe(event2.id);
    });

    it('allows optional metadata recording in event', () => {
      const metadata = { reason: 'scheduled publish', approver: 'editor@test.dev' };
      const event = createPublicationEvent('unpublished', 'published', 'manager@test.dev', metadata);
      expect(event.metadata).toEqual(metadata);
    });
  });
});
