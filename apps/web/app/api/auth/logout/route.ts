import { NextResponse } from 'next/server';
import { BetterAuthService } from '@metaos/auth';

export async function POST(req: Request) {
  const cookieHeader = req.headers.get('cookie') || '';
  const tokenMatch = cookieHeader.match(/metaos_session=([^;]+)/);
  const token = tokenMatch ? tokenMatch[1] : '';

  if (token) {
    await BetterAuthService.logout(token);
  }

  const response = NextResponse.json({ success: true });
  response.cookies.delete('metaos_session');
  return response;
}
