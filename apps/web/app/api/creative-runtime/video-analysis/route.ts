import { NextResponse } from 'next/server';
import { BetterAuthService, createTenantContext } from '@metaos/auth';
import { VideoIntelligenceEngine } from '@metaos/creative-runtime';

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

    const profile = await VideoIntelligenceEngine.analyzeMediaAsset(context, {
      assetId: body.assetId || 'ast_default_video',
      fileUrl: body.fileUrl,
      mimeType: body.mimeType
    });

    return NextResponse.json({
      success: true,
      profile,
      message: `Native Media Analysis complete for asset '${profile.assetId}'.`
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Video analysis failed' }, { status: err.statusCode || 500 });
  }
}

export async function GET(req: Request) {
  try {
    const context = await getAuthContext(req);
    const history = await VideoIntelligenceEngine.listVideoAnalysisHistory(context);
    return NextResponse.json({ success: true, history });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Failed to fetch video analysis history' }, { status: 500 });
  }
}
