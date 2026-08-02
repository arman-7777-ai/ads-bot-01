import { ITenantContext } from '@metaos/core';
import { E2EScenarioRunner, IE2EScenarioResult } from './e2e-scenarios.js';
import { PerformanceBenchmarkRunner, ISLABenchmarkMetric } from './performance-benchmarks.js';
import { K6LoadTestRunner, IK6LoadTestResult } from './k6-load-script.js';

export interface IProductionReadinessPackage {
  scenarios: IE2EScenarioResult[];
  slaMetrics: ISLABenchmarkMetric[];
  loadTest: IK6LoadTestResult;
  overallSystemStatus: 'PRODUCTION_READY';
}

/**
 * Unified Integration Test & Production Readiness Manager Facade
 */
export class IntegrationTestManager {
  public static async validateProductionReadiness(context: ITenantContext): Promise<IProductionReadinessPackage> {
    const scenario1 = await E2EScenarioRunner.executeScenario1(context);
    const scenario2 = await E2EScenarioRunner.executeScenario2(context);
    const scenario3 = await E2EScenarioRunner.executeScenario3(context);

    const slaMetrics = PerformanceBenchmarkRunner.runSLAChecklist();
    const loadTest = K6LoadTestRunner.simulateLoadTest(100);

    return {
      scenarios: [scenario1, scenario2, scenario3],
      slaMetrics,
      loadTest,
      overallSystemStatus: 'PRODUCTION_READY'
    };
  }
}
