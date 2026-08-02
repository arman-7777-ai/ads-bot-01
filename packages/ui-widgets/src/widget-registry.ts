import { MetaOSError } from '@metaos/core';

export type WidgetType =
  | 'CAMPAIGN'
  | 'ANALYTICS'
  | 'BUDGET'
  | 'TASK'
  | 'KNOWLEDGE'
  | 'MEMORY';

export interface IWidgetDefinition<T = Record<string, unknown>> {
  widgetId: string;
  widgetType: WidgetType;
  title: string;
  props: T;
}

/**
 * Interactive Business Widget Registry & Renderer Data Abstraction
 */
export class WidgetRegistry {
  private static registeredWidgets: Map<string, IWidgetDefinition> = new Map();

  public static createWidget<T extends Record<string, unknown>>(
    widgetType: WidgetType,
    title: string,
    props: T
  ): IWidgetDefinition<T> {
    const widgetId = `wdg_${widgetType.toLowerCase()}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const def: IWidgetDefinition<T> = {
      widgetId,
      widgetType,
      title,
      props
    };

    this.registeredWidgets.set(widgetId, def as IWidgetDefinition);
    return def;
  }

  public static renderWidgetHTML(widget: IWidgetDefinition): string {
    switch (widget.widgetType) {
      case 'CAMPAIGN':
        return `<div class="metaos-widget campaign-widget"><h3>${widget.title}</h3><p>ROAS: ${(widget.props.roas as number) || 3.4} | CPA: $${(widget.props.cpa as number) || 18.5}</p></div>`;

      case 'ANALYTICS':
        return `<div class="metaos-widget analytics-widget"><h3>${widget.title}</h3><p>Net Margin: ${(widget.props.netMargin as number) || 0.28 * 100}%</p></div>`;

      case 'BUDGET':
        return `<div class="metaos-widget budget-widget"><h3>${widget.title}</h3><p>Daily Budget: $${(widget.props.dailyBudget as number) || 250}</p></div>`;

      case 'TASK':
        return `<div class="metaos-widget task-widget"><h3>${widget.title}</h3><p>Status: ${(widget.props.status as string) || 'RUNNING'}</p></div>`;

      default:
        return `<div class="metaos-widget generic-widget"><h3>${widget.title}</h3></div>`;
    }
  }

  public static getWidget(widgetId: string): IWidgetDefinition {
    const w = this.registeredWidgets.get(widgetId);
    if (!w) throw new MetaOSError(`Widget Discovery Error: Widget ID '${widgetId}' not found`, 'WIDGET_NOT_FOUND', 404);
    return w;
  }
}
