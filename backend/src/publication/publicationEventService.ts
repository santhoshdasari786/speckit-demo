import { PublicationState } from './types.js';
import { randomUUID } from 'crypto';

export interface PublicationEvent {
  id: string;
  fromState: PublicationState;
  toState: PublicationState;
  actor: string;
  timestamp: string;
  description: string;
  metadata?: Record<string, unknown>;
}

/**
 * Creates a publication event recording a state transition.
 * Events include:
 * - Unique ID for audit trail
 * - Actor (email/username) who triggered the change
 * - ISO 8601 timestamp
 * - Source and destination states
 * - Optional metadata (e.g., reason, approver)
 */
export function createPublicationEvent(
  fromState: PublicationState,
  toState: PublicationState,
  actor: string,
  metadata?: Record<string, unknown>,
): PublicationEvent {
  return {
    id: randomUUID(),
    fromState,
    toState,
    actor,
    timestamp: new Date().toISOString(),
    description: `Post state changed from ${fromState} to ${toState} by ${actor}`,
    ...(metadata && { metadata }),
  };
}

/**
 * Formats event for audit log display
 */
export function formatEventForLog(event: PublicationEvent): string {
  return `[${event.timestamp}] ${event.actor}: ${event.fromState} → ${event.toState}`;
}

/**
 * Stores events in memory (would be database in production).
 * This is a simple in-memory event store for now.
 */
export class PublicationEventStore {
  private events: PublicationEvent[] = [];

  recordEvent(event: PublicationEvent): void {
    this.events.push(event);
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  getEventsForPost(_postId: string): PublicationEvent[] {
    // In a real system, this would filter by post ID from a database
    return this.events;
  }

  getAllEvents(): PublicationEvent[] {
    return [...this.events];
  }

  clearEvents(): void {
    this.events = [];
  }
}

// Global event store instance (would be database in production)
export const eventStore = new PublicationEventStore();
