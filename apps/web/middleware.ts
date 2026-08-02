import { NextResponse } from 'next/server';

/**
 * Next.js Edge Middleware for Tenant Context Resolution & Production Security Hardening
 */
export function middleware(req: Request) {
  const tenantIdHeader = req.headers.get('x-tenant-id') || 'org_default';
  const userIdHeader = req.headers.get('x-user-id') || 'user_default';

  // Instantiate Edge-compatible tenant context
  const correlationId = `corr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const tenantId = tenantIdHeader || 'tenant_default';

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-tenant-id', tenantId);
  requestHeaders.set('x-correlation-id', correlationId);

  const res = NextResponse.next({
    request: {
      headers: requestHeaders
    }
  });

  // Security Hardening Headers
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('X-XSS-Protection', '1; mode=block');
  res.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  return res;
}

export const config = {
  matcher: ['/api/((?!_next/static|_next/image|favicon.ico).*)']
};
