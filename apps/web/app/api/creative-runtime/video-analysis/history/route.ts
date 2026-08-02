import { NextResponse } from 'next/server';
import { BetterAuthService, createTenantContext } from '@metaos/auth';
import { VideoIntelligenceEngine } from '@metaos/creative-runtime';

export async function GET(req: Request) {
  try {
    const cookieHeader = req.headers.get('cookie') || '';
    const tokenMatch = cookieHeader.match(/metaos_session=([^;]+)/);
    const token = tokenMatch ? tokenMatch[1] : '';

    if (!token) throw new Error('Unauthorized');
    const { user } = await BetterAuthService.validateSession(token);
    const context = createTenantContext(user.tenantId, user.id, 'OWNER');

    const history = await VideoIntelligenceEngine.listVideoAnalysisHistory(context);
    return NextResponse.json({ success: true, history });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Failed to fetch video analysis history' }, { status: 500 });
  }
}
