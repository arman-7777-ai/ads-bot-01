/**
 * Validates Shopify Webhook HMAC SHA-256 signature using timing-safe buffer comparison.
 */
export declare function verifyShopifyHmac(rawBody: string | Buffer, hmacHeader: string, secret: string): boolean;
/**
 * Validates Meta Webhook HMAC SHA-256 signature (x-hub-signature-256).
 */
export declare function verifyMetaHmac(rawBody: string | Buffer, hubSignatureHeader: string, appSecret: string): boolean;
//# sourceMappingURL=webhook-crypto.d.ts.map