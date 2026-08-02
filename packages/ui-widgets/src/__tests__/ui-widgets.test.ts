import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { WidgetRegistry } from '../widget-registry.js';

describe('Interactive Business Widget Engine Suite', () => {
  it('WidgetRegistry creates strongly-typed Campaign and Analytics widgets', () => {
    const campaignWidget = WidgetRegistry.createWidget('CAMPAIGN', 'Scale Campaign #1001', { roas: 3.42, cpa: 18.2 });
    const html = WidgetRegistry.renderWidgetHTML(campaignWidget);

    assert.equal(campaignWidget.widgetType, 'CAMPAIGN');
    assert.ok(html.includes('Scale Campaign #1001'));
    assert.ok(html.includes('ROAS: 3.42'));
  });
});
