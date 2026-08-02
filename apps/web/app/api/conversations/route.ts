import { NextResponse } from 'next/server';
import { BetterAuthService, createTenantContext } from '@metaos/auth';
import { ConversationManager, ChatService } from '@metaos/conversation-platform';
import { dbV2Store } from '@metaos/database';

async function getAuthContext(req: Request) {
  const cookieHeader = req.headers.get('cookie') || '';
  const tokenMatch = cookieHeader.match(/metaos_session=([^;]+)/);
  const token = tokenMatch ? tokenMatch[1] : '';

  if (!token) throw new Error('Unauthorized');
  const { user } = await BetterAuthService.validateSession(token);
  return createTenantContext(user.tenantId, user.id, 'OWNER');
}

export async function GET(req: Request) {
  try {
    const context = await getAuthContext(req);
    const chats = await ChatService.listChatsForUser(context);
    return NextResponse.json({ success: true, chats });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Unauthorized' }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const context = await getAuthContext(req);
    const text = await req.text();
    const body = text ? JSON.parse(text) : {};
    const { chatId, projectId, workspaceId, userPrompt, telemetry } = body;

    let pId = projectId;
    let wId = workspaceId;

    if (!pId || !wId) {
      const proj = Array.from(dbV2Store.projects.values()).find((p) => p.tenantId === context.tenantId);
      pId = proj?.id || `proj_default`;
      wId = proj?.workspaceId || `ws_default`;
    }

    const result = await ConversationManager.dispatchPrompt(context, {
      chatId,
      projectId: pId,
      workspaceId: wId,
      userPrompt,
      telemetry
    });

    return NextResponse.json({ success: true, ...result });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Dispatch failed' }, { status: 500 });
  }
}
