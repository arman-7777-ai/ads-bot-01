import { NextResponse } from 'next/server';
import { BetterAuthService, createTenantContext } from '@metaos/auth';
import { TimelineIntelligenceEngine } from '@metaos/creative-runtime';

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

    const result = await TimelineIntelligenceEngine.generateTimelineBlueprints(context, {
      researchReportId: body.researchReportId,
      videoAnalysisId: body.videoAnalysisId,
      durationTargetSeconds: body.durationTargetSeconds || 15,
      aspectRatio: body.aspectRatio || '9:16',
      userGoal: body.userGoal || 'Maximize Meta Ad ROAS Conversion'
    });

    return NextResponse.json({
      success: true,
      result,
      message: `Timeline Engine generated ${result.totalVariantsCount} distinct timeline strategy variants.`
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Timeline generation failed' }, { status: err.statusCode || 500 });
  }
}
