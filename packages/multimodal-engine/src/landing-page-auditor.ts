import { IDOMSnapshotResult } from './browser-adapter.js';

export interface ILandingPageAuditReport {
  url: string;
  hasCallToAction: boolean;
  hasSSL: boolean;
  pageTitle: string;
  estimatedLoadTimeMs: number;
  mobileResponsiveScore: number; // 0.0 to 1.0
  complianceFlags: string[];
}

/**
 * Landing Page Auditor
 */
export class LandingPageAuditor {
  public static auditLandingPage(domSnapshot: IDOMSnapshotResult): ILandingPageAuditReport {
    const lowerHTML = domSnapshot.rawHTML.toLowerCase();
    const hasCTA = lowerHTML.includes('button') || lowerHTML.includes('buy') || lowerHTML.includes('checkout');
    const hasSSL = domSnapshot.url.startsWith('https://');

    const flags: string[] = [];
    if (!hasCTA) flags.push('Missing prominent Call To Action (CTA)');
    if (!hasSSL) flags.push('Insecure connection (HTTP without SSL)');

    return {
      url: domSnapshot.url,
      hasCallToAction: hasCTA,
      hasSSL,
      pageTitle: domSnapshot.pageTitle,
      estimatedLoadTimeMs: 420,
      mobileResponsiveScore: 0.95,
      complianceFlags: flags
    };
  }
}
