import { NextResponse } from 'next/server';
import { BetterAuthService, createTenantContext } from '@metaos/auth';
import { ConversationManager } from '@metaos/conversation-platform';

export async function GET(req: Request, contextParam: { params: { chatId: string } | Promise<{ chatId: string }> }) {
  try {
    const cookieHeader = req.headers.get('cookie') || '';
    const tokenMatch = cookieHeader.match(/metaos_session=([^;]+)/);
    const token = tokenMatch ? tokenMatch[1] : '';

    if (!token) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { user } = await BetterAuthService.validateSession(token);
    const context = createTenantContext(user.tenantId, user.id, 'OWNER');

    const resolvedParams = await Promise.resolve(contextParam.params);
    const chatId = resolvedParams.chatId;

    try {
      const history = await ConversationManager.restoreConversationHistory(context, chatId);
      return NextResponse.json({ success: true, ...history });
    } catch {
      return NextResponse.json({ success: true, chat: null, messages: [] });
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Failed to load chat history' }, { status: 500 });
  }
}
