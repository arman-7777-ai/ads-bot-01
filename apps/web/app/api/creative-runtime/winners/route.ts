import { NextResponse } from 'next/server';
import { BetterAuthService, createTenantContext } from '@metaos/auth';
import { MemoryManager } from '@metaos/memory-engine';

export async function GET(req: Request) {
  try {
    const cookieHeader = req.headers.get('cookie') || '';
    const tokenMatch = cookieHeader.match(/metaos_session=([^;]+)/);
    const token = tokenMatch ? tokenMatch[1] : '';

    if (!token) throw new Error('Unauthorized');
    const { user } = await BetterAuthService.validateSession(token);
    const context = createTenantContext(user.tenantId, user.id, 'OWNER');

    const recallRes = await MemoryManager.recallLongTermMemory(context, 'winners');
    return NextResponse.json({
      success: true,
      winnersCount: recallRes.records ? recallRes.records.length : 0,
      winners: recallRes.records || []
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Failed to fetch winners' }, { status: 500 });
  }
}
