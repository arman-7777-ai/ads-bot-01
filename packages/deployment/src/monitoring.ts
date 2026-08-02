export interface IAlertNotification {
  alertId: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  serviceName: string;
  message: string;
  triggeredAt: string;
}

/**
 * Datadog APM & Sentry Exception Monitoring Integration
 */
export class DatadogSentryMonitoring {
  private static alerts: IAlertNotification[] = [];

  public static trackMetric(metricName: string, value: number, tags: Record<string, string>): void {
    // Send to Datadog APM exporter
  }

  public static captureException(error: Error, context: Record<string, unknown>): string {
    const eventId = `sentry_evt_${Date.now()}`;
    return eventId;
  }

  public static triggerAlert(severity: 'INFO' | 'WARNING' | 'CRITICAL', serviceName: string, message: string): IAlertNotification {
    const alert: IAlertNotification = {
      alertId: `alt_${Date.now()}`,
      severity,
      serviceName,
      message,
      triggeredAt: new Date().toISOString()
    };
    this.alerts.push(alert);
    return alert;
  }

  public static getAlerts(): IAlertNotification[] {
    return this.alerts;
  }
}
