import { verifyMetaHmac } from '@metaos/connector-registry';
import { FastWebhookReceiver } from '@metaos/webhook-engine';

export async function POST(req: Request) {
  const startTime = Date.now();
  const rawBody = await req.text();
  const hubSignature = req.headers.get('x-hub-signature-256') || '';
  const appSecret = process.env.META_APP_SECRET || 'dev_meta_app_secret_123';

  // 1. Verify Meta Hub Signature
  const isValid = verifyMetaHmac(rawBody, hubSignature, appSecret);
  if (!isValid) {
    return new Response(JSON.stringify({ error: 'Invalid Meta Hub Signature' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // 2. Fast Webhook Ingestion Receiver (< 15ms target)
  const payload = JSON.parse(rawBody || '{}');
  const eventId = `meta_wh_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  const result = await FastWebhookReceiver.receiveAndEnqueue({
    provider: 'meta',
    rawEventId: eventId,
    eventType: 'meta.ads.event',
    tenantId: 'meta_account_default',
    correlationId: `wh_corr_${Date.now()}`,
    payload
  });

  return new Response(JSON.stringify({ accepted: true, latencyMs: Date.now() - startTime, details: result }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
