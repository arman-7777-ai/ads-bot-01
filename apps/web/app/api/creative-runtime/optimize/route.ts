import { NextResponse } from 'next/server';
import { BetterAuthService, createTenantContext } from '@metaos/auth';
import { RenderEngine, WinnerDetectionEngine, OptimizationEngine } from '@metaos/creative-runtime';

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

    const renderJobId = body.renderJobId;
    if (!renderJobId) {
      return NextResponse.json({ success: false, error: 'Missing renderJobId' }, { status: 400 });
    }

    const renderResult = await RenderEngine.getRenderJobResult(context, renderJobId);
    if (!renderResult) {
      return NextResponse.json({ success: false, error: 'Render Job Result not found' }, { status: 404 });
    }

    const winner = WinnerDetectionEngine.detectWinningVariant(renderResult);
    const recommendations = OptimizationEngine.generateRecommendations(winner);

    return NextResponse.json({
      success: true,
      winner,
      recommendations,
      message: `Optimization recommendations generated for campaign '${renderJobId}'.`
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Optimization engine failed' }, { status: 500 });
  }
}
