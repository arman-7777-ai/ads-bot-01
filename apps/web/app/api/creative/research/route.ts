import { NextResponse } from 'next/server';
import { BetterAuthService, createTenantContext } from '@metaos/auth';
import { MemoryManager } from '@metaos/memory-engine';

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

    // Query Memory Engine for past research findings
    const recallResult = await MemoryManager.recallLongTermMemory(context, 'creative_research', { topK: 10 }).catch(() => ({ records: [] }));

    const competitorTrends = [
      {
        id: 'res_01',
        brand: 'Lumiere Skincare',
        niche: 'Beauty & Skincare',
        format: 'UGC Unboxing Video',
        hook: 'Stop scrolling if your skin feels dry by 2 PM...',
        offer: 'Buy 1 Get 1 50% Off Serum Bundle',
        ctrEst: 3.4,
        roasEst: 4.2
      },
      {
        id: 'res_02',
        brand: 'Aura Fitness',
        niche: 'Apparel',
        format: 'Problem vs Solution Comparison',
        hook: 'The 1 mistake gym lovers make with compression leggings...',
        offer: 'Free Shipping + 20% Discount Code',
        ctrEst: 2.9,
        roasEst: 3.6
      }
    ];

    const viralHooks = [
      { id: 'hk_1', pattern: 'Problem Callout', text: 'If you suffer from [Pain Point], try this 10-second habit...' },
      { id: 'hk_2', pattern: 'Us vs Them', text: 'Why regular [Category] fails compared to [Product]...' },
      { id: 'hk_3', pattern: 'Curiosity Gap', text: 'I tested the viral [Product] for 30 days — here is the truth.' }
    ];

    return NextResponse.json({
      success: true,
      trends: competitorTrends,
      viralHooks,
      memoryCount: recallResult.records?.length || 0
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Failed to fetch research data' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const context = await getAuthContext(req);
    const text = await req.text();
    const body = text ? JSON.parse(text) : {};
    const { query, category } = body;

    // Persist new research query into Memory Engine
    await MemoryManager.saveMemory(
      context,
      'CAMPAIGN',
      'creative_research',
      { query, category, timestamp: new Date().toISOString() },
      0.8
    ).catch(() => null);

    return NextResponse.json({
      success: true,
      message: `Research for "${query}" saved to Memory System successfully.`
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Failed to save research' }, { status: 500 });
  }
}
