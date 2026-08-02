import { NextResponse } from 'next/server';
import { BetterAuthService } from '@metaos/auth';
import { dbV2Store } from '@metaos/database';

export async function GET(req: Request) {
  try {
    const cookieHeader = req.headers.get('cookie') || '';
    const tokenMatch = cookieHeader.match(/metaos_session=([^;]+)/);
    const token = tokenMatch ? tokenMatch[1] : '';

    if (!token) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { user, session } = await BetterAuthService.validateSession(token);

    // Get primary workspace and project
    let workspace = Array.from(dbV2Store.workspaces.values()).find((w) => w.tenantId === user.tenantId);
    let project = Array.from(dbV2Store.projects.values()).find((p) => p.tenantId === user.tenantId);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        tenantId: user.tenantId,
        email: user.email,
        name: user.name,
        emailVerified: user.emailVerified
      },
      session: {
        token: session.token,
        expiresAt: session.expiresAt
      },
      workspace,
      project
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Unauthorized' }, { status: 401 });
  }
}
