import { ITenantContext, MetaOSError } from '@metaos/core';
import { MetaConnector } from '@metaos/connector-meta';
import { ShopifyConnector } from '@metaos/connector-shopify';
import { MetricsCalculator } from '@metaos/analytics-engine';
import { MetaAdPolicyChecker } from '@metaos/ai-safety';

export interface IToolInvocation {
  toolName: string;
  parameters: Record<string, unknown>;
}

export interface IToolExecutionResult {
  toolName: string;
  success: boolean;
  result: unknown;
  executedAt: string;
  latencyMs: number;
}

export interface ITool {
  readonly toolName: string;
  readonly description: string;
  execute(context: ITenantContext, params: Record<string, unknown>): Promise<unknown>;
}

// 1. Meta Ads Insights Tool
export class MetaInsightsTool implements ITool {
  public readonly toolName = 'get_ad_account_insights';
  public readonly description = 'Fetches live ad spend, ROAS, CPA, and performance telemetry from Meta Graph API';
  private connector = new MetaConnector();

  public async execute(context: ITenantContext, params: Record<string, unknown>): Promise<unknown> {
    const adAccountId = (params.adAccountId as string) || (params.ad_account_id as string) || 'act_default';
    const accessToken = (params.accessToken as string) || (params.access_token as string) || 'token_default';

    if (accessToken === 'token_default') {
      return {
        spend: 0,
        roas: 0,
        cpa: 0,
        impressions: 0,
        clicks: 0,
        ctr: 0,
        currency: 'USD',
        status: 'UNCONFIGURED_CREDENTIALS',
        message: 'No live Meta access token configured in tenant context'
      };
    }

    return await this.connector.fetchLiveTelemetry(adAccountId, accessToken);
  }
}

// 2. Shopify Telemetry Tool
export class ShopifyTelemetryTool implements ITool {
  public readonly toolName = 'get_shopify_telemetry';
  public readonly description = 'Fetches live revenue, orders, AOV, and top products from Shopify Admin API';
  private connector = new ShopifyConnector();

  public async execute(context: ITenantContext, params: Record<string, unknown>): Promise<unknown> {
    const shopDomain = (params.shopDomain as string) || 'store.myshopify.com';
    const accessToken = (params.accessToken as string) || 'token_default';

    if (accessToken === 'token_default') {
      return {
        totalRevenue: 0,
        totalOrders: 0,
        aov: 0,
        currency: 'USD',
        topProducts: [],
        status: 'UNCONFIGURED_CREDENTIALS',
        message: 'No live Shopify access token configured in tenant context'
      };
    }

    return await this.connector.fetchLiveTelemetry(shopDomain, accessToken);
  }
}

// 3. Analytics Net Margin Tool
export class NetMarginTool implements ITool {
  public readonly toolName = 'calculate_net_margin';
  public readonly description = 'Calculates net contribution margin and COGS percentages from analytics engine';

  public async execute(context: ITenantContext, params: Record<string, unknown>): Promise<unknown> {
    const spend = (params.spend as number) || 0;
    const revenue = (params.revenue as number) || 0;
    const cogs = (params.cogs as number) || 0;

    const metrics = MetricsCalculator.computeMetrics({
      metaAdSpend: spend,
      shopifyRevenue: revenue,
      shopifyCOGS: cogs,
      ordersCount: 1,
      newCustomersCount: 1,
      totalCustomersCount: 1
    });

    return {
      tenantId: context.tenantId,
      ...metrics
    };
  }
}

// 4. Ad Creative Fatigue Tool
export class AdFatigueTool implements ITool {
  public readonly toolName = 'audit_ad_fatigue';
  public readonly description = 'Evaluates ad creative frequency, CTR decay, and fatigue scores';

  public async execute(context: ITenantContext, params: Record<string, unknown>): Promise<unknown> {
    const ctr = (params.ctr as number) || 0.02;
    const impressions = (params.impressions as number) || 10000;
    const frequency = (params.frequency as number) || 1.5;

    const fatigueScore = Math.min(1.0, Math.max(0.0, (frequency * 0.3) + ((1 / Math.max(0.001, ctr * 100)) * 0.1)));
    return {
      fatigueScore: parseFloat(fatigueScore.toFixed(2)),
      frequency,
      ctr,
      impressions,
      recommendation: fatigueScore > 0.6 ? 'ROTATE_CREATIVE' : 'CREATIVE_HEALTHY'
    };
  }
}

// 5. Compliance & Policy Audit Tool
export class ComplianceTool implements ITool {
  public readonly toolName = 'verify_meta_ad_policy';
  public readonly description = 'Audits ad text against Meta Advertising Policies and redacts PII';

  public async execute(context: ITenantContext, params: Record<string, unknown>): Promise<unknown> {
    const adText = (params.adText as string) || (params.text as string) || 'Default ad copy text for policy audit';
    const result = MetaAdPolicyChecker.validateContent(adText);

    return {
      isCompliant: result.passed,
      policyViolations: result.violations,
      cleanContent: result.cleanContent,
      redactionCount: result.redactionCount
    };
  }
}

/**
 * Tool Registry holding production tool implementations
 */
export class ToolRegistry {
  private static tools: Map<string, ITool> = new Map();

  public static registerDefaultTools(): void {
    this.tools.set('get_ad_account_insights', new MetaInsightsTool());
    this.tools.set('get_shopify_telemetry', new ShopifyTelemetryTool());
    this.tools.set('calculate_net_margin', new NetMarginTool());
    this.tools.set('audit_ad_fatigue', new AdFatigueTool());
    this.tools.set('verify_meta_ad_policy', new ComplianceTool());
  }

  public static registerTool(tool: ITool): void {
    this.tools.set(tool.toolName, tool);
  }

  public static getTool(toolName: string): ITool {
    if (this.tools.size === 0) {
      this.registerDefaultTools();
    }
    const tool = this.tools.get(toolName);
    if (!tool) {
      throw new MetaOSError(`Tool Discovery Failure: Tool '${toolName}' is not registered in ToolRegistry`, 'TOOL_NOT_FOUND', 404);
    }
    return tool;
  }
}

/**
 * Central Tool Dispatcher enforcing parameter validation and execution tracking
 */
export class ToolDispatcher {
  public static async dispatch(context: ITenantContext, invocation: IToolInvocation): Promise<IToolExecutionResult> {
    if (!context || !context.tenantId) {
      throw new MetaOSError('Tool Dispatch Blocked: Missing Tenant Context', 'MISSING_TENANT_CONTEXT', 400);
    }

    if (!invocation || !invocation.toolName) {
      throw new MetaOSError('Tool Dispatch Blocked: Missing Tool Name in Invocation Payload', 'INVALID_TOOL_INVOCATION', 400);
    }

    const startTime = Date.now();
    const executedAt = new Date().toISOString();

    const tool = ToolRegistry.getTool(invocation.toolName);
    const result = await tool.execute(context, invocation.parameters || {});
    const latencyMs = Date.now() - startTime;

    return {
      toolName: invocation.toolName,
      success: true,
      result,
      executedAt,
      latencyMs
    };
  }
}
