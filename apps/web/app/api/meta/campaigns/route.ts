import { NextResponse } from 'next/server';
import { BetterAuthService, createTenantContext } from '@metaos/auth';
import { dbV2Store, IIntegrationRecord } from '@metaos/database';
import { MetaConnector } from '@metaos/connector-meta';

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
    const { action, campaignId, adSetId, newDailyBudget, creativeName, adName } = body;

    // Retrieve active Meta integration
    const metaIntegration = Array.from(dbV2Store.integrations.values()).find(
      (i: IIntegrationRecord) => i.tenantId === context.tenantId && i.provider === 'meta' && i.status === 'ACTIVE'
    );

    if (!metaIntegration || !metaIntegration.metadata?.adAccountId) {
      return NextResponse.json({ success: false, error: 'No active Meta Ad Account connected' }, { status: 400 });
    }

    const adAccountId = String(metaIntegration.metadata.adAccountId);
    const encryptedCreds = metaIntegration.encryptedCredentials || '';
    const rawTokenMatch = encryptedCreds.match(/^kms_enc_\d+_(.+)$/);
    const accessToken = rawTokenMatch ? Buffer.from(rawTokenMatch[1], 'base64').toString('utf8') : '';

    if (!accessToken) {
      return NextResponse.json({ success: false, error: 'Invalid access token in vault' }, { status: 400 });
    }

    const connector = new MetaConnector();
    await connector.initialize(context.tenantId, { adAccountId, accessToken });

    let result: any = null;

    if (action === 'pause' && campaignId) {
      result = await connector.pauseCampaign(campaignId, accessToken);
    } else if (action === 'resume' && campaignId) {
      result = await connector.resumeCampaign(campaignId, accessToken);
    } else if (action === 'updateBudget' && campaignId && newDailyBudget) {
      if (typeof newDailyBudget !== 'number' || newDailyBudget <= 0) {
        return NextResponse.json({ success: false, error: 'Daily budget must be a positive number' }, { status: 400 });
      }
      result = await connector.updateCampaign(campaignId, accessToken, { dailyBudget: newDailyBudget });
    } else if (action === 'duplicate' && campaignId) {
      result = await connector.duplicateCampaign(campaignId, accessToken, '(METAOS Scaled Copy)');
    } else if (action === 'scaleBudget' && adSetId && newDailyBudget) {
      result = await connector.scaleAdSetBudget(adSetId, accessToken, newDailyBudget);
    } else if (action === 'createAd') {
      const creativeRes = await connector.createAdCreative(adAccountId, accessToken, {
        name: creativeName || 'METAOS AI Creative Ad',
        title: 'High-Converting Scaled Ad',
        body: 'Scale your ad performance automatically with METAOS AI Media Buyer.',
        object_url: 'https://metaos.ai'
      });
      const creativeId = creativeRes.id || 'cr_metaos_default';
      const adRes = await connector.createAd(adAccountId, accessToken, {
        name: adName || 'METAOS Deployment Ad',
        adSetId: adSetId || 'adset_201',
        creativeId,
        status: 'PAUSED'
      });
      result = { creativeId, adId: adRes.id || `ad_${Date.now()}` };
    } else {
      return NextResponse.json({ success: false, error: 'Unsupported or incomplete campaign mutation request' }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      action,
      result
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Campaign mutation failed' }, { status: 500 });
  }
}
