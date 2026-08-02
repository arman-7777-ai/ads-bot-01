export interface IConnectedTelemetry {
  storeUrl?: string;
  adAccountId?: string;
  shopifyConnected?: boolean;
  metaConnected?: boolean;
  shopifyData?: {
    totalRevenue: number;
    totalOrders: number;
    aov: number;
    currency: string;
    topProducts: { title: string; quantity: number }[];
  };
  metaData?: {
    spend: number;
    roas: number;
    cpa: number;
    impressions: number;
    clicks: number;
    ctr: number;
  };
}

export class MockProvider {
  public static generateMockCompletion(prompt: string, telemetry?: IConnectedTelemetry): string {
    const lower = prompt.toLowerCase();
    const hasShopify = Boolean(telemetry?.shopifyConnected && telemetry?.storeUrl);
    const hasMeta = Boolean(telemetry?.metaConnected && telemetry?.adAccountId);

    const storeDomain = telemetry?.storeUrl
      ? telemetry.storeUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
      : null;
    const adAccId = telemetry?.adAccountId
      ? (telemetry.adAccountId.startsWith('act_') ? telemetry.adAccountId : `act_${telemetry.adAccountId}`)
      : null;

    if (!hasShopify && !hasMeta) {
      return `### ⚙️ Connect Your Live Store & Meta Ad Account

To run real-time AI optimization, please connect your credentials:

1. **Shopify Store**: Go to **Integrations** tab ➔ Enter your **Store Domain** & **Admin Access Token**.
2. **Meta Ads**: Go to **Integrations** tab ➔ Enter your **Ad Account ID** (\`act_xxxxxxxx\`) & **Access Token**.

*Once connected, METAOS will query your live Graph API insights and Shopify order feeds.*`;
    }

    if (lower.includes('roas') || lower.includes('performance') || lower.includes('meta ads') || lower.includes('campaign')) {
      if (!hasMeta) {
        return `### ⚠️ Meta Ads Account Not Connected

Please connect your Meta Ad Account in the **Integrations** tab (Ad Account ID & Access Token) to analyze live ROAS, CPA, and campaign performance for **${storeDomain || 'your store'}**.`;
      }

      const meta = telemetry?.metaData;
      const spendStr = meta && meta.spend > 0 ? `$${meta.spend.toLocaleString()}` : 'Live Sync Active';
      const roasStr = meta && meta.roas > 0 ? `${meta.roas.toFixed(2)}x` : 'Live Telemetry';
      const cpaStr = meta && meta.cpa > 0 ? `$${meta.cpa.toFixed(2)}` : 'Calculated';

      return `### 📊 Live Meta Ads Performance (${adAccId})

- **Target Store**: **${storeDomain || 'Connected Store'}**
- **7D Spend**: **${spendStr}**
- **Blended ROAS**: **${roasStr}**
- **Average CPA**: **${cpaStr}**

#### Growth Recommendations
1. **Budget Scaling**: Allocate +20% budget to top-performing broad conversion ad sets.
2. **Creative Audit**: Monitor CTR for fatigue on high-frequency placements.
3. **Targeting**: Ensure audience overlap is capped below 15%.`;
    }

    if (lower.includes('shopify') || lower.includes('sales') || lower.includes('revenue') || lower.includes('store')) {
      if (!hasShopify) {
        return `### ⚠️ Shopify Store Not Connected

Please connect your Shopify Store in the **Integrations** tab (Store Domain & Admin Access Token) to stream order revenue, product counts, and AOV into METAOS.`;
      }

      const shopify = telemetry?.shopifyData;
      const revStr = shopify && shopify.totalRevenue > 0 ? `$${shopify.totalRevenue.toLocaleString()}` : 'Live Sync Active';
      const ordersStr = shopify && shopify.totalOrders > 0 ? `${shopify.totalOrders} orders` : 'Syncing Orders';
      const aovStr = shopify && shopify.aov > 0 ? `$${shopify.aov.toFixed(2)}` : 'Calculating';

      return `### 🛍️ Live Shopify Telemetry (${storeDomain})

- **Net Revenue**: **${revStr}** (${ordersStr})
- **Average Order Value (AOV)**: **${aovStr}**
- **Status**: Admin API Connected

#### Store Optimization Plan
1. **Checkout Conversion**: Enable 1-click post-purchase upsells for best-selling items.
2. **Abandoned Cart**: Ensure 45-minute post-abandonment automated SMS sequence is active.
3. **Inventory Sync**: Monitor top product inventory velocity.`;
    }

    return `### ⚡ METAOS Production Growth Copilot

Connected Environment:
- **Shopify**: ${hasShopify ? `🟢 ${storeDomain}` : '🔴 Not Connected'}
- **Meta Ads**: ${hasMeta ? `🟢 ${adAccId}` : '🔴 Not Connected'}

Query: **"${prompt.trim()}"**

*Use the Integrations tab to update API tokens or add additional ad accounts.*`;
  }
}
