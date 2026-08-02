import { MetaOSError } from '@metaos/core';

export interface IEventMetadata {
  retryCount: number;
  ipAddress?: string;
  userAgent?: string;
  receivedAt: string;
}

export interface IEventEnvelope<T = Record<string, unknown>> {
  eventId: string;
  eventType: string;
  eventVersion: string;
  tenantId: string;
  correlationId: string;
  causationId: string;
  timestamp: string;
  sourceService: string;
  schemaVersion: string;
  payload: T;
  metadata: IEventMetadata;
}

/**
 * Factory for creating strongly-typed immutable Event Envelopes
 */
export function createEventEnvelope<T>(params: {
  eventType: string;
  tenantId: string;
  correlationId: string;
  causationId?: string;
  sourceService: string;
  payload: T;
  eventVersion?: string;
  schemaVersion?: string;
  metadata?: Partial<IEventMetadata>;
}): IEventEnvelope<T> {
  if (!params.tenantId) {
    throw new MetaOSError('Event Envelope Creation Failed: Missing tenantId', 'INVALID_EVENT_ENVELOPE', 400);
  }

  const now = new Date().toISOString();
  const eventId = `evt_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  return Object.freeze({
    eventId,
    eventType: params.eventType,
    eventVersion: params.eventVersion || '1.0.0',
    tenantId: params.tenantId,
    correlationId: params.correlationId,
    causationId: params.causationId || eventId,
    timestamp: now,
    sourceService: params.sourceService,
    schemaVersion: params.schemaVersion || 'v1',
    payload: params.payload,
    metadata: {
      retryCount: 0,
      receivedAt: now,
      ...(params.metadata || {})
    }
  });
}
