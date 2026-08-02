import crypto from 'node:crypto';

/**
 * Validates Shopify Webhook HMAC SHA-256 signature using timing-safe buffer comparison.
 */
export function verifyShopifyHmac(rawBody: string | Buffer, hmacHeader: string, secret: string): boolean {
  if (!rawBody || !hmacHeader || !secret) return false;

  const calculatedHmac = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('base64');

  const calculatedBuffer = Buffer.from(calculatedHmac, 'utf8');
  const providedBuffer = Buffer.from(hmacHeader, 'utf8');

  if (calculatedBuffer.length !== providedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(calculatedBuffer, providedBuffer);
}

/**
 * Validates Meta Webhook HMAC SHA-256 signature (x-hub-signature-256).
 */
export function verifyMetaHmac(rawBody: string | Buffer, hubSignatureHeader: string, appSecret: string): boolean {
  if (!rawBody || !hubSignatureHeader || !appSecret) return false;

  const expectedPrefix = 'sha256=';
  if (!hubSignatureHeader.startsWith(expectedPrefix)) return false;

  const signatureHash = hubSignatureHeader.substring(expectedPrefix.length);

  const calculatedHash = crypto
    .createHmac('sha256', appSecret)
    .update(rawBody)
    .digest('hex');

  const calculatedBuffer = Buffer.from(calculatedHash, 'hex');
  const providedBuffer = Buffer.from(signatureHash, 'hex');

  if (calculatedBuffer.length !== providedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(calculatedBuffer, providedBuffer);
}
