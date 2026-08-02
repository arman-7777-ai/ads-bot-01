import { NextResponse } from 'next/server';
import { BetterAuthService, createTenantContext } from '@metaos/auth';
import { RenderEngine } from '@metaos/creative-runtime';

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

    const result = await RenderEngine.executeRenderPipeline(context, {
      editingProjectId: body.editingProjectId,
      resolution: body.resolution || '1080x1920',
      fps: body.fps || 30,
      format: body.format || 'mp4',
      variantCountTarget: body.variantCountTarget || 15
    });

    return NextResponse.json({
      success: true,
      result,
      message: `Render Engine executed pipeline: ${result.totalVariantsCount} video variants rendered and saved in StorageManager.`
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Render Engine pipeline failed' }, { status: err.statusCode || 500 });
  }
}
