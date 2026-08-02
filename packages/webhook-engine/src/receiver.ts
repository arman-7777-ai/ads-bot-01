import { createEventEnvelope, IEventEnvelope } from './event-envelope.js';
import { WebhookDeduplicationStore } from './deduplication.js';
import { QueueManager } from './queue-topology.js';

export interface IWebhookIngestionResult {
  accepted: boolean;
  duplicate: boolean;
  eventId?: string;
  latencyMs: number;
  message: string;
}

/**
 * Fast Sub-15ms Webhook Ingestion Receiver
 */
export class FastWebhookReceiver {
  public static async receiveAndEnqueue(params: {
    provider: string;
    rawEventId: string;
    eventType: string;
    tenantId: string;
    correlationId: string;
    payload: Record<string, unknown>;
  }): Promise<IWebhookIngestionResult> {
    const startTime = Date.now();

    // 1. Deduplication check
    const isDup = await WebhookDeduplicationStore.isDuplicate(params.provider, params.rawEventId);
    if (isDup) {
      return {
        accepted: true,
        duplicate: true,
        latencyMs: Date.now() - startTime,
        message: 'Duplicate webhook event dropped'
      };
    }

    // 2. Mark processed in Redis
    await WebhookDeduplicationStore.markProcessed(params.provider, params.rawEventId);

    // 3. Create strongly-typed event envelope
    const envelope: IEventEnvelope = createEventEnvelope({
      eventType: params.eventType,
      tenantId: params.tenantId,
      correlationId: params.correlationId,
      sourceService: `webhook_${params.provider}`,
      payload: params.payload
    });

    // 4. Enqueue to BullMQ worker asynchronously
    await QueueManager.getInstance().enqueueWebhook(envelope);

    const latencyMs = Date.now() - startTime;

    return {
      accepted: true,
      duplicate: false,
      eventId: envelope.eventId,
      latencyMs,
      message: 'Webhook accepted and enqueued successfully'
    };
  }
}
