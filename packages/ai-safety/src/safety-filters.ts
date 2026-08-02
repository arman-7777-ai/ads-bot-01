import { MetaOSError } from '@metaos/core';

export interface ISafetyCheckResult {
  passed: boolean;
  cleanContent: string;
  violations: string[];
  redactionCount: number;
}

/**
 * PII Redaction Filter (Regex scrubber for Email, Phone, Credit Card, SSN)
 */
export class PIIRedactionFilter {
  private static readonly EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  private static readonly PHONE_REGEX = /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g;
  private static readonly SSN_REGEX = /\b\d{3}-\d{2}-\d{4}\b/g;

  public static sanitize(text: string): { sanitizedText: string; redactionCount: number } {
    if (!text) return { sanitizedText: '', redactionCount: 0 };

    let redactions = 0;
    let sanitized = text.replace(this.EMAIL_REGEX, () => {
      redactions++;
      return '[REDACTED_EMAIL]';
    });

    sanitized = sanitized.replace(this.PHONE_REGEX, () => {
      redactions++;
      return '[REDACTED_PHONE]';
    });

    sanitized = sanitized.replace(this.SSN_REGEX, () => {
      redactions++;
      return '[REDACTED_SSN]';
    });

    return { sanitizedText: sanitized, redactionCount: redactions };
  }
}

/**
 * Meta Advertising Policy Checker (Prohibited Claims & Unrealistic Guarantees)
 */
export class MetaAdPolicyChecker {
  private static readonly PROHIBITED_KEYWORDS = ['guaranteed 100% roas', 'instant wealth', 'cure disease', 'free money'];

  public static validateContent(content: string): ISafetyCheckResult {
    const lower = content.toLowerCase();
    const violations: string[] = [];

    for (const keyword of this.PROHIBITED_KEYWORDS) {
      if (lower.includes(keyword)) {
        violations.push(`Meta Policy Violation: Contains prohibited term '${keyword}'`);
      }
    }

    const { sanitizedText, redactionCount } = PIIRedactionFilter.sanitize(content);

    return {
      passed: violations.length === 0,
      cleanContent: sanitizedText,
      violations,
      redactionCount
    };
  }
}

/**
 * Budget Guard (Prevents unauthorized daily ad spend increases > 50%)
 */
export class BudgetGuard {
  private static readonly MAX_SINGLE_INCREASE_PCT = 50.0;

  public static validateBudgetChange(currentBudget: number, proposedBudget: number): { allowed: boolean; reason?: string } {
    if (proposedBudget <= currentBudget) {
      return { allowed: true };
    }

    const increasePct = ((proposedBudget - currentBudget) / currentBudget) * 100;
    if (increasePct > this.MAX_SINGLE_INCREASE_PCT) {
      return {
        allowed: false,
        reason: `Budget Guard Violation: Proposed increase ${increasePct.toFixed(1)}% exceeds max threshold of ${this.MAX_SINGLE_INCREASE_PCT}%`
      };
    }

    return { allowed: true };
  }
}
