import { NextResponse } from 'next/server';
import { BusinessOrchestrator } from '@metaos/creative-runtime';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { runId, workflowName = 'GenerateCampaignWorkflow', tenantId = 'tenant_default', productName = 'Resumed Product', productDescription = 'Resumed Description' } = body;

    if (!runId) {
      return NextResponse.json(
        { error: 'INVALID_INPUT', message: 'runId is required to resume from checkpoint' },
        { status: 400 }
      );
    }

    const orchestrator = BusinessOrchestrator.getInstance();
    const checkpoint = orchestrator.getCheckpoint(runId);

    const result = await orchestrator.executeWorkflow({
      workflowName: checkpoint?.workflowId || workflowName,
      tenantId: checkpoint?.tenantId || tenantId,
      productName,
      productDescription,
      productCategory: 'General',
      checkpointRunId: runId,
    });

    return NextResponse.json({
      success: true,
      resumedStage: checkpoint?.lastCompletedStage || 'INIT',
      result,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'CHECKPOINT_RESUME_FAILED', message: err.message || 'Failed to resume workflow' },
      { status: 500 }
    );
  }
}
