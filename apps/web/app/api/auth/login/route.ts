import { NextResponse } from 'next/server';
import { BetterAuthService } from '@metaos/auth';

export async function POST(req: Request) {
  try {
    const text = await req.text();
    const body = text ? JSON.parse(text) : {};
    const { email, password } = body;

    const authResult = await BetterAuthService.login(email, password);

    const response = NextResponse.json({ success: true, ...authResult });
    response.cookies.set('metaos_session', authResult.session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60
    });

    return response;
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || 'Login failed', code: err.code || 'LOGIN_ERROR' },
      { status: err.statusCode || 401 }
    );
  }
}
