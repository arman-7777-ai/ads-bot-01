import { ITenantContext } from '@metaos/core';

export interface IPromptTemplate {
  templateId: string;
  name: string;
  version: string;
  templateText: string;
}

export class PromptPlatformRepository {
  private static templates: Map<string, IPromptTemplate> = new Map([
    ['default_ecom', { templateId: 'default_ecom', name: 'Shopify & Meta Ads Copilot', version: '1.0.0', templateText: 'You are an expert Meta Ads & Shopify E-Commerce AI Copilot.' }],
    ['campaign_optimizer', { templateId: 'campaign_optimizer', name: 'ROAS & CPA Optimizer', version: '1.0.0', templateText: 'You specialize in scaling high-ROAS Meta ad sets and analyzing CPA metrics.' }]
  ]);

  public static getTemplate(templateId: string): IPromptTemplate | undefined {
    return this.templates.get(templateId);
  }

  public static renderPrompt(templateId: string, variables: Record<string, string>): string {
    const tpl = this.getTemplate(templateId);
    if (!tpl) return '';
    let rendered = tpl.templateText;
    for (const [k, v] of Object.entries(variables)) {
      rendered = rendered.replace(new RegExp(`{{${k}}}`, 'g'), v);
    }
    return rendered;
  }
}
