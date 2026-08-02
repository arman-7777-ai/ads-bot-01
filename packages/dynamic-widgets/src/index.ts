/**
 * METAOS Dynamic Widgets Entry Point
 */

export interface IWidgetPayload<T = Record<string, unknown>> {
  widgetId: string;
  widgetType: 'AD_FATIGUE_CARD' | 'BUDGET_ADJUSTER_CARD' | 'CREATIVE_VARIANT_CARD' | 'HITL_APPROVAL_CARD';
  payload: T;
}

export const DYNAMIC_WIDGETS_NAME = '@metaos/dynamic-widgets';
