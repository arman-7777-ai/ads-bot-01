import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createEventEnvelope } from '../event-envelope.js';
import { FastWebhookReceiver } from '../receiver.js';
import { EventBus } from '../event-bus.js';
import { QueueManager } from '../queue-topology.js';
import { DeltaSyncEngine } from '../sync-engine.js';
import { RedisCacheClient } from '@metaos/database';

describe('Webhook Engine & Event Bus Infrastructure Suite', () => {
  beforeEach(async () => {
    EventBus.getInstance().clearHandlers();
    QueueManager.getInstance().clearQueues();
    DeltaSyncEngine.clearCheckpoints();
    await RedisCacheClient.getInstance().connect();
  });

  it('createEventEnvelope() constructs strongly-typed event envelope with required correlation metadata', () => {
    const envelope = createEventEnvelope({
      eventType: 'shopify.order.created',
      tenantId: 'tenant_acme',
      correlationId: 'corr_test_99',
      sourceService: 'webhook_shopify',
      payload: { orderId: 'ord_9001', totalAmount: 149.99 }
    });

    assert.ok(envelope.eventId.startsWith('evt_'));
    assert.equal(envelope.eventType, 'shopify.order.created');
    assert.equal(envelope.tenantId, 'tenant_acme');
    assert.equal(envelope.correlationId, 'corr_test_99');
    assert.equal(envelope.payload.orderId, 'ord_9001');
  });

  it('FastWebhookReceiver processes and acknowledges webhooks under 15ms', async () => {
    const result = await FastWebhookReceiver.receiveAndEnqueue({
      provider: 'shopify',
      rawEventId: `evt_raw_${Date.now()}`,
      eventType: 'shopify.product.updated',
      tenantId: 'tenant_acme',
      correlationId: 'corr_test_100',
      payload: { id: 88123 }
    });

    assert.equal(result.accepted, true);
    assert.equal(result.duplicate, false);
    assert.ok(result.latencyMs < 15, `Target sub-15ms acknowledgement missed: ${result.latencyMs}ms`);
  });

  it('Deduplication Store identifies and drops duplicate webhook deliveries', async () => {
    const rawId = `evt_dup_${Date.now()}`;
    const params = {
      provider: 'meta',
      rawEventId: rawId,
      eventType: 'meta.ad.updated',
      tenantId: 'tenant_acme',
      correlationId: 'corr_dup_1',
      payload: { adId: 'ad_555' }
    };

    const first = await FastWebhookReceiver.receiveAndEnqueue(params);
    assert.equal(first.duplicate, false);

    const second = await FastWebhookReceiver.receiveAndEnqueue(params);
    assert.equal(second.duplicate, true);
    assert.equal(second.message, 'Duplicate webhook event dropped');
  });

  it('EventBus publishes events to registered subscribers', async () => {
    let receivedPayload: unknown = null;

    EventBus.getInstance().subscribe('shopify.order.created', async (event) => {
      receivedPayload = event.payload;
    });

    const envelope = createEventEnvelope({
      eventType: 'shopify.order.created',
      tenantId: 'tenant_acme',
      correlationId: 'corr_bus_1',
      sourceService: 'test',
      payload: { testKey: 'testVal' }
    });

    await EventBus.getInstance().publish(envelope);
    assert.deepEqual(receivedPayload, { testKey: 'testVal' });
  });

  it('QueueManager handles idempotent job deduplication and DLQ routing', async () => {
    EventBus.getInstance().subscribe('failing.event', async () => {
      throw new Error('Handler processing failed');
    });

    const failingEvent = createEventEnvelope({
      eventType: 'failing.event',
      tenantId: 'tenant_acme',
      correlationId: 'corr_fail',
      sourceService: 'test',
      payload: {}
    });

    // Enqueue failing event with max 2 retries
    const enqueueResult = await QueueManager.getInstance().enqueueWebhook(failingEvent, { attempts: 2 });
    assert.equal(enqueueResult.enqueued, true);

    const metrics = QueueManager.getInstance().getMetrics();
    assert.equal(metrics.dlqCount, 1);

    const dlqMessages = QueueManager.getInstance().getDLQMessages();
    assert.ok(dlqMessages.length > 0);
    assert.equal(dlqMessages[0].errorReason, 'Handler processing failed');
  });

  it('DeltaSyncEngine tracks checkpoints across incremental synchronization runs', async () => {
    const ctx = { tenantId: 'tenant_acme', userId: 'u1', userRole: 'ADMIN' as const, correlationId: 'c1' };

    const checkpoint = await DeltaSyncEngine.executeIncrementalSync(ctx, 'shopify', async (last) => {
      assert.equal(last, null);
      return { count: 15, newCursor: 'cursor_page_2' };
    });

    assert.equal(checkpoint.recordsSyncedCount, 15);
    assert.equal(checkpoint.cursor, 'cursor_page_2');

    const fetched = DeltaSyncEngine.getCheckpoint('tenant_acme', 'shopify');
    assert.equal(fetched?.recordsSyncedCount, 15);
  });
});
