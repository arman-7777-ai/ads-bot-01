import { NextResponse } from 'next/server';
import { BetterAuthService, createTenantContext } from '@metaos/auth';
import { ExperimentEngine } from '@metaos/creative-runtime';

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

    const experiment = await ExperimentEngine.createABTest(context, {
      publishId: body.publishId || 'pub_default_123',
      testType: body.testType || 'HOOK',
      dailyBudgetPerVariant: body.dailyBudgetPerVariant || 50.0
    });

    return NextResponse.json({
      success: true,
      experiment,
      message: `A/B Test Experiment '${experiment.experimentId}' initiated.`
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Experiment creation failed' }, { status: 500 });
  }
}
