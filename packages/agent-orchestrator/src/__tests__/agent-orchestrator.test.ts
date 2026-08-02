import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { OpenAIAdapter, AnthropicAdapter, GeminiAdapter, OllamaAdapter, ProviderFallbackStrategy } from '../llm-provider.js';
import { TaskPlanner } from '../planner-graph.js';
import { AgentRegistry } from '../agent-registry.js';
import { ToolDispatcher, ToolRegistry } from '../tool-dispatcher.js';
import { KernelSupervisorOrchestrator } from '../supervisor.js';
import { ITenantContext, MetaOSError } from '@metaos/core';

describe('AI Orchestrator & Multi-Agent Supervisor Framework Suite', () => {
  const ctx: ITenantContext = { tenantId: 'tenant_acme', userId: 'u1', userRole: 'ADMIN', correlationId: 'c_orch_1' };

  it('Model-Agnostic LLM Provider Adapters generate completions with identical signatures', async () => {
    const openai = new OpenAIAdapter();
    const anthropic = new AnthropicAdapter();
    const gemini = new GeminiAdapter();
    const ollama = new OllamaAdapter();

    const res1 = await openai.generateCompletion('test prompt');
    const res2 = await anthropic.generateCompletion('test prompt');
    const res3 = await gemini.generateCompletion('test prompt');
    const res4 = await ollama.generateCompletion('test prompt');

    assert.ok(res1.includes('openai'));
    assert.ok(res2.includes('anthropic'));
    assert.ok(res3.includes('gemini'));
    assert.ok(res4.includes('ollama'));
  });

  it('ProviderFallbackStrategy executes fallback when primary provider throws error', async () => {
    const failingProvider = {
      providerId: 'failing_primary',
      defaultModel: 'fail',
      generateCompletion: async () => { throw new Error('Primary LLM Down'); },
      streamCompletion: async function* () {}
    };

    const fallbackStrategy = new ProviderFallbackStrategy([failingProvider, new OpenAIAdapter()]);
    const result = await fallbackStrategy.executeWithFallback('Scaling query');

    assert.equal(result.providerUsed, 'openai');
  });

  it('TaskPlanner decomposes user objective into DAG execution graph under 30ms SLA', () => {
    const graph = TaskPlanner.decomposeObjective('Audit ROAS and scale daily ad budget for Q3');

    assert.ok(graph.graphId.startsWith('dag_'));
    assert.equal(graph.stepNodes.length, 4);
    assert.ok(graph.planningLatencyMs < 30, `Target < 30ms planning SLA missed: ${graph.planningLatencyMs}ms`);
  });

  it('Specialist Agents execute tasks and invoke tools via ToolDispatcher', async () => {
    const mediaBuyer = AgentRegistry.getAgent('MEDIA_BUYER');
    const res = await mediaBuyer.executeTask(ctx, 'Evaluate campaign 1001 budget', new OpenAIAdapter());

    assert.equal(res.agentRole, 'MEDIA_BUYER');
    assert.equal(res.status, 'SUCCESS');
    assert.equal(res.toolInvocations.length, 1);
    assert.equal(res.toolInvocations[0].toolName, 'get_ad_account_insights');
  });

  it('ToolDispatcher executes tool calls with tenant context validation', async () => {
    const toolRes = await ToolDispatcher.dispatch(ctx, {
      toolName: 'calculate_net_margin',
      parameters: { spend: 500, revenue: 2000, cogs: 400 }
    });

    assert.equal(toolRes.toolName, 'calculate_net_margin');
    assert.equal(toolRes.success, true);
    assert.equal((toolRes.result as Record<string, unknown>).tenantId, 'tenant_acme');
  });

  it('ToolRegistry throws MetaOSError when attempting to dispatch an unregistered tool', async () => {
    await assert.rejects(
      async () => {
        await ToolDispatcher.dispatch(ctx, { toolName: 'nonexistent_tool_123', parameters: {} });
      },
      (err: unknown) => {
        assert.ok(err instanceof MetaOSError);
        assert.equal((err as MetaOSError).code, 'TOOL_NOT_FOUND');
        return true;
      }
    );
  });

  it('KernelSupervisorOrchestrator coordinates multi-agent DAG execution end-to-end', async () => {
    const supervisor = new KernelSupervisorOrchestrator();
    const result = await supervisor.executeObjective(ctx, 'Perform full ad account audit and budget scaling');

    assert.equal(result.tenantId, 'tenant_acme');
    assert.equal(result.graph.stepNodes.length, 4);
    assert.equal(Object.keys(result.stepResults).length, 4);
    assert.ok(result.finalSummary.includes('Supervisor completed objective'));
  });
});
