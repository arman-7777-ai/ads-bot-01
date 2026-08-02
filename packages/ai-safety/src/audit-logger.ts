import { ITenantContext } from '@metaos/core';
import { IScoringMetrics } from './evaluators.js';
import { IReflectionResult } from './reflection.js';

export interface IEvaluationRecord {
  evaluationId: string;
  executionId: string;
  tenantId: string;
  correlationId: string;
  scores: IScoringMetrics;
  reflection: IReflectionResult;
  finalDecision: 'APPROVED' | 'REJECTED' | 'REVISED';
  sanitizedResponse: string;
  evaluatedAt: string;
}

/**
 * Audit Logger for AI Evaluation & Safety Records
 */
export class AIEvaluationAuditLogger {
  private static logs: IEvaluationRecord[] = [];

  public static async logEvaluation(context: ITenantContext, record: IEvaluationRecord): Promise<void> {
    this.logs.push(record);
  }

  public static getLogsForTenant(tenantId: string): IEvaluationRecord[] {
    return this.logs.filter((l) => l.tenantId === tenantId);
  }

  public static clearLogs(): void {
    this.logs = [];
  }
}
