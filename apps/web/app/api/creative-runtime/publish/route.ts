import { NextResponse } from 'next/server';
import { BetterAuthService, createTenantContext } from '@metaos/auth';
import { PublishingEngine } from '@metaos/creative-runtime';

async function getAuthContext(req: Request) {
  const cookieHeader = req.headers.get('cookie') || '';
  const tokenMatch = cookieHeader.match(/metaos_session=([^;]+)/);
  const token = tokenMatch ? tokenMatch[1] : '';

  if (!token) throw new Error('Unauthorized');
  const { user } = await BetterAuthService.validateSession(token);
  return createTenantContext(user.tenantId, user.id, 'OWNER');
}

export async function POST(req: Request) {
  try {
    const context = await getAuthContext(req);
    const text = await req.text();
    const body = text ? JSON.parse(text) : {};

    const result = await PublishingEngine.publishCreatives(context, {
      renderJobResultId: body.renderJobResultId,
      variantIds: body.variantIds,
      campaignName: body.campaignName || 'METAOS Autonomous Creative Campaign',
      dailyBudget: body.dailyBudget || 150.0,
      adAccountId: body.adAccountId
    });

    return NextResponse.json({
      success: true,
      result,
      message: `Autonomous Publishing complete: Deployed campaign '${result.campaignId}' to Meta Marketing API.`
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Publishing execution failed' }, { status: err.statusCode || 500 });
  }
}
