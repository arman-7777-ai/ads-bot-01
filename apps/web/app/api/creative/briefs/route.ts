import { NextResponse } from 'next/server';
import { BetterAuthService, createTenantContext } from '@metaos/auth';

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
    const { productName, targetAudience, mainBenefit, offer } = body;

    const pName = productName || 'METAOS Pro';
    const audience = targetAudience || 'E-commerce Founders & Performance Marketers';
    const benefit = mainBenefit || 'Scales Meta & Shopify ROAS automatically with AI media buying';
    const off = offer || '20% Off Annual Plan + 14-Day Risk Free Trial';

    // 4-Part AI Script Format: Hook -> Problem -> Solution -> CTA per spec decision
    const script = {
      format: '4-PART (Hook → Problem → Solution → CTA)',
      hook: `Stop burning ad budget on low-ROAS campaigns. Here is how top brands scale ${pName}...`,
      problem: `Managing Shopify inventory and scaling Meta ad sets manually leads to wasted ad spend, creative fatigue, and missed scaling windows for ${audience}.`,
      solution: `${pName} connects your Shopify store telemetry and Meta Ad Account directly into an autonomous AI Media Buyer that predicts winning creatives and scales budgets by +25% automatically.`,
      cta: `Claim your offer today: ${off}. Click the link below to get started now.`
    };

    const storyboard = [
      { shot: 1, duration: '0-3s', visual: 'Fast-paced hook showing red negative ROAS numbers turning green', audio: script.hook },
      { shot: 2, duration: '3-8s', visual: 'Split screen comparing manual spreadsheet chaos vs METAOS dashboard', audio: script.problem },
      { shot: 3, duration: '8-15s', visual: 'Screen capture highlighting 1-click +25% Budget Scale button & AI insights', audio: script.solution },
      { shot: 4, duration: '15-20s', visual: 'Bold animated headline call-to-action with offer button', audio: script.cta }
    ];

    const headlines = [
      `Scale Your Meta Ads by 3.8x with AI Automation`,
      `The #1 AI Media Buyer for Shopify Store Founders`,
      `Stop Wasting Ad Spend — Let AI Optimize Your ROAS`
    ];

    const predictions = {
      predictedCtr: '3.6%',
      predictedCpa: '$22.50',
      predictedRoas: '4.1x',
      hookRate: '42%',
      winningProbability: '88%'
    };

    return NextResponse.json({
      success: true,
      brief: {
        productName: pName,
        targetAudience: audience,
        mainBenefit: benefit,
        offer: off,
        script,
        storyboard,
        headlines,
        predictions
      }
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Failed to generate AI brief' }, { status: 500 });
  }
}
