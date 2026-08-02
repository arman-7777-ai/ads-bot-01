import { verifyShopifyHmac } from '@metaos/connector-registry';
import { FastWebhookReceiver } from '@metaos/webhook-engine';

export async function POST(req: Request) {
  const startTime = Date.now();
  const rawBody = await req.text();
  const hmacHeader = req.headers.get('x-shopify-hmac-sha256') || '';
  const topicHeader = req.headers.get('x-shopify-topic') || 'shopify.unknown';
  const shopHeader = req.headers.get('x-shopify-shop-domain') || 'unknown.myshopify.com';
  const secret = process.env.SHOPIFY_API_SECRET || 'dev_shopify_secret_123';

  // 1. Verify HMAC Signature
  const isValid = verifyShopifyHmac(rawBody, hmacHeader, secret);
  if (!isValid) {
    return new Response(JSON.stringify({ error: 'Invalid HMAC signature' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // 2. Fast Webhook Ingestion Receiver (< 15ms target)
  const payload = JSON.parse(rawBody || '{}');
  const eventId = req.headers.get('x-shopify-webhook-id') || `wh_${Date.now()}`;

  const result = await FastWebhookReceiver.receiveAndEnqueue({
    provider: 'shopify',
    rawEventId: eventId,
    eventType: topicHeader,
    tenantId: shopHeader,
    correlationId: `wh_corr_${Date.now()}`,
    payload
  });

  return new Response(JSON.stringify({ accepted: true, latencyMs: Date.now() - startTime, details: result }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
