import { NextResponse } from 'next/server';
import { BusinessOrchestrator } from '@metaos/creative-runtime';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      workflowName = 'GenerateCampaignWorkflow',
      tenantId = 'tenant_default',
      productName,
      productDescription,
      productCategory = 'General',
      shopifyProductId,
      productUrl,
      uploadedAssetIds,
      campaignName,
      dailyBudget = 100,
      adAccountId,
    } = body;

    if (!productName || !productDescription) {
      return NextResponse.json(
        { error: 'INVALID_INPUT', message: 'productName and productDescription are required' },
        { status: 400 }
      );
    }

    const orchestrator = BusinessOrchestrator.getInstance();
    const result = await orchestrator.executeWorkflow({
      workflowName,
      tenantId,
      productName,
      productDescription,
      productCategory,
      shopifyProductId,
      productUrl,
      uploadedAssetIds,
      campaignName,
      dailyBudget,
      adAccountId,
    });

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'BUSINESS_WORKFLOW_FAILED', message: err.message || 'Workflow execution failed' },
      { status: 500 }
    );
  }
}
