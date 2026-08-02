import { NextResponse } from 'next/server';
import { BetterAuthService, createTenantContext } from '@metaos/auth';
import { CreativeResearchEngine } from '@metaos/creative-runtime';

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

    const report = await CreativeResearchEngine.executeResearchPipeline(context, {
      productName: body.productName || 'METAOS AI Media Buyer',
      productDescription: body.productDescription || 'Autonomous AI Operating System for Meta Ads & Shopify',
      productCategory: body.productCategory || 'SaaS Marketing Automation',
      shopifyProductId: body.shopifyProductId,
      productUrl: body.productUrl || 'https://metaos.ai',
      uploadedAssetIds: body.uploadedAssetIds || [],
      targetCountry: body.targetCountry || 'US',
      targetAudience: body.targetAudience || 'Performance Marketers & Store Owners',
      brandVoice: body.brandVoice || 'Authoritative & Direct Response'
    });

    return NextResponse.json({
      success: true,
      report,
      message: `Creative Research Report '${report.id}' generated and stored in MemoryEngine.`
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Creative Research execution failed' }, { status: 500 });
  }
}
