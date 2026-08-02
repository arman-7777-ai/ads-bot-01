import { NextResponse } from 'next/server';
import { HealthCheckService } from '@metaos/deployment';

export async function GET() {
  try {
    const health = await HealthCheckService.executeHealthCheck();
    return NextResponse.json(health, { status: health.status === 'HEALTHY' ? 200 : 503 });
  } catch (err: any) {
    return NextResponse.json(
      {
        status: 'UNHEALTHY',
        version: '1.0.0',
        error: err.message || 'Health check execution failed',
        timestamp: new Date().toISOString()
      },
      { status: 503 }
    );
  }
}
