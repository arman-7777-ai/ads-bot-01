import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  BusinessOrchestrator,
  WorkflowRegistry,
  AgentRegistry,
  ToolRegistry,
  BusinessEventBus,
  CheckpointRecoveryManager,
} from '@metaos/creative-runtime';

describe('METAOS Business Orchestrator & Operating System Test Suite', () => {
  it('WorkflowRegistry, AgentRegistry, and ToolRegistry register and expose dynamic components', () => {
    const workflowReg = WorkflowRegistry.getInstance();
    const agentReg = AgentRegistry.getInstance();
    const toolReg = ToolRegistry.getInstance();

    const workflows = workflowReg.listWorkflows();
    assert.ok(workflows.length >= 5, `Expected at least 5 workflows, got ${workflows.length}`);
    assert.ok(workflows.includes('GenerateCampaignWorkflow'));
    assert.ok(workflows.includes('GenerateCampaignFromImagesWorkflow'));
    assert.ok(workflows.includes('AnalyzeAndGenerateVideoVariantsWorkflow'));
    assert.ok(workflows.includes('GenerateCampaignFromWebUrlWorkflow'));
    assert.ok(workflows.includes('ImproveCampaignWorkflow'));

    const agents = agentReg.listAgents();
    assert.ok(agents.includes('agent_creative_director'));
    assert.ok(agents.includes('agent_media_buyer'));
    assert.ok(agents.includes('agent_compliance'));

    const tools = toolReg.listTools();
    assert.ok(tools.includes('tool_shopify'));
    assert.ok(tools.includes('tool_meta'));
    assert.ok(tools.includes('tool_ffmpeg'));
    assert.ok(tools.includes('tool_ffprobe'));

    const orchestrator = BusinessOrchestrator.getInstance();
    const summary = orchestrator.getRegistrySummary();
    assert.strictEqual(summary.registeredWorkflows.length, workflows.length);
  });

  it('BusinessOrchestrator executes GenerateCampaignWorkflow with BusinessEventBus stage dispatches and Checkpoint saving', async () => {
    const orchestrator = BusinessOrchestrator.getInstance();
    const eventBus = BusinessEventBus.getInstance();

    const emittedEvents: string[] = [];
    const unsubscribe = eventBus.subscribe((evt) => {
      emittedEvents.push(evt.eventType);
    });

    const result = await orchestrator.executeWorkflow({
      workflowName: 'GenerateCampaignWorkflow',
      tenantId: 'tenant_biz_test',
      productName: 'Aura Glow Vitamin C Serum',
      productDescription: 'Dermatologist-formulated brightening serum targeting dark spots',
      productCategory: 'Skincare',
      dailyBudget: 150,
    });

    unsubscribe();

    assert.ok(result.runId.startsWith('run_biz_'));
    assert.strictEqual(result.workflowName, 'GenerateCampaignWorkflow');
    assert.strictEqual(result.tenantId, 'tenant_biz_test');
    assert.strictEqual(result.status, 'COMPLETED');
    assert.strictEqual(result.lastCompletedStage, 'COMPLETED');
    assert.ok(result.researchReport);
    assert.ok(result.videoProfile);
    assert.ok(result.editingProject);
    assert.ok(result.renderJob);
    assert.ok(result.publishingResult);
    assert.strictEqual(result.checkpointSaved, true);

    assert.ok(emittedEvents.includes('WorkflowStarted'));
    assert.ok(emittedEvents.includes('ResearchCompleted'));
    assert.ok(emittedEvents.includes('RenderStarted'));
    assert.ok(emittedEvents.includes('RenderCompleted'));
    assert.ok(emittedEvents.includes('PublishingStarted'));
    assert.ok(emittedEvents.includes('PublishingCompleted'));

    const checkpoint = CheckpointRecoveryManager.getInstance().getCheckpoint(result.runId);
    assert.ok(checkpoint);
    assert.strictEqual(checkpoint?.lastCompletedStage, 'COMPLETED');
  });

  it('CheckpointRecoveryManager retrieves saved stage state for workflow resumption', () => {
    const checkpointMgr = CheckpointRecoveryManager.getInstance();
    const saved = checkpointMgr.saveCheckpoint('run_resume_123', 'GenerateCampaignWorkflow', 'tenant_biz_test', 'RENDERING', { renderJobId: 'job_123' });

    assert.strictEqual(saved.runId, 'run_resume_123');
    assert.strictEqual(saved.lastCompletedStage, 'RENDERING');
    assert.deepStrictEqual(saved.stageOutputs.RENDERING, { renderJobId: 'job_123' });

    const retrieved = checkpointMgr.getCheckpoint('run_resume_123');
    assert.ok(retrieved);
    assert.strictEqual(retrieved?.lastCompletedStage, 'RENDERING');
  });

  it('BusinessOrchestrator fails gracefully when executed with an unknown workflow name', async () => {
    const orchestrator = BusinessOrchestrator.getInstance();

    await assert.rejects(
      async () => {
        await orchestrator.executeWorkflow({
          workflowName: 'NonExistentWorkflow',
          tenantId: 'tenant_biz_test',
          productName: 'Test Product',
          productDescription: 'Test Desc',
          productCategory: 'General',
        });
      },
      (err: Error) => {
        assert.ok(err.message.includes('Unknown workflow name'));
        return true;
      }
    );
  });
});
