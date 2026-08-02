import { NextResponse } from 'next/server';
import { BetterAuthService, createTenantContext } from '@metaos/auth';
import { EditingEngine } from '@metaos/creative-runtime';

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

    const project = await EditingEngine.generateEditingProject(context, {
      timelineResultId: body.timelineResultId,
      timelineId: body.timelineId,
      brandColor: body.brandColor || '#FF6B00',
      captionTemplate: body.captionTemplate || 'YELLOW_BOLD_BOX_SUBTITLE'
    });

    return NextResponse.json({
      success: true,
      project,
      message: `Editing Project '${project.id}' generated with export adapters for Remotion, FFmpeg, Premiere, DaVinci, and CapCut.`
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Editing Engine processing failed' }, { status: err.statusCode || 500 });
  }
}
