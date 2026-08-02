import { NextResponse } from 'next/server';
import { BetterAuthService, createTenantContext } from '@metaos/auth';
import { VideoIntelligenceEngine } from '@metaos/creative-runtime';

export async function GET(req: Request, contextParam: { params: { id: string } | Promise<{ id: string }> }) {
  try {
    const cookieHeader = req.headers.get('cookie') || '';
    const tokenMatch = cookieHeader.match(/metaos_session=([^;]+)/);
    const token = tokenMatch ? tokenMatch[1] : '';

    if (!token) throw new Error('Unauthorized');
    const { user } = await BetterAuthService.validateSession(token);
    const context = createTenantContext(user.tenantId, user.id, 'OWNER');

    const resolvedParams = await Promise.resolve(contextParam.params);
    const id = resolvedParams.id;

    const profile = await VideoIntelligenceEngine.getVideoAnalysisProfile(context, id);
    if (!profile) {
      return NextResponse.json({ success: false, error: `Video Analysis Profile '${id}' not found` }, { status: 404 });
    }

    return NextResponse.json({ success: true, profile });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Failed to fetch video analysis profile' }, { status: 500 });
  }
}
