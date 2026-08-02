import { ITenantContext } from '@metaos/core';

export interface ISecurityAuditEvent {
  eventType: 'AUTH_SUCCESS' | 'AUTH_FAILURE' | 'ACCESS_DENIED' | 'TENANT_VIOLATION' | 'KILL_SWITCH_TRIGGERED';
  tenantId?: string;
  userId?: string;
  action: string;
  timestamp: string;
  details?: Record<string, unknown>;
}

/**
 * Audit Logger for Security Events
 */
export class SecurityAuditLogger {
  private static eventsLog: ISecurityAuditEvent[] = [];

  public static logEvent(event: Omit<ISecurityAuditEvent, 'timestamp'>): ISecurityAuditEvent {
    const fullEvent: ISecurityAuditEvent = {
      ...event,
      timestamp: new Date().toISOString()
    };

    SecurityAuditLogger.eventsLog.push(fullEvent);
    return fullEvent;
  }

  public static logAuthFailure(action: string, reason: string, details?: Record<string, unknown>): ISecurityAuditEvent {
    return SecurityAuditLogger.logEvent({
      eventType: 'AUTH_FAILURE',
      action,
      details: { reason, ...details }
    });
  }

  public static logAccessDenied(context: ITenantContext, action: string, permission: string): ISecurityAuditEvent {
    return SecurityAuditLogger.logEvent({
      eventType: 'ACCESS_DENIED',
      tenantId: context.tenantId,
      userId: context.userId,
      action,
      details: { requiredPermission: permission, userRole: context.userRole }
    });
  }

  public static getEvents(): readonly ISecurityAuditEvent[] {
    return SecurityAuditLogger.eventsLog;
  }

  public static clearLogs(): void {
    SecurityAuditLogger.eventsLog = [];
  }
}
