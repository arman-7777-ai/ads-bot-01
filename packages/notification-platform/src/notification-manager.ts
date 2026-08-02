import { dbV2Store, INotificationRecord } from '@metaos/database';
import { ITenantContext } from '@metaos/core';

export class NotificationManager {
  public static async sendNotification(
    context: ITenantContext,
    title: string,
    message: string,
    type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' = 'INFO'
  ): Promise<INotificationRecord> {
    const notifId = `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date();

    const record: INotificationRecord = {
      id: notifId,
      tenantId: context.tenantId,
      userId: context.userId,
      type,
      title,
      message,
      read: false,
      createdAt: now,
      updatedAt: now
    };

    dbV2Store.notifications.set(notifId, record);
    return record;
  }

  public static async getUnreadNotifications(context: ITenantContext): Promise<INotificationRecord[]> {
    const results: INotificationRecord[] = [];
    for (const notif of dbV2Store.notifications.values()) {
      if (notif.tenantId === context.tenantId && notif.userId === context.userId && !notif.read) {
        results.push(notif);
      }
    }
    return results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public static async markAsRead(context: ITenantContext, notificationId: string): Promise<boolean> {
    const notif = dbV2Store.notifications.get(notificationId);
    if (notif && notif.tenantId === context.tenantId && notif.userId === context.userId) {
      notif.read = true;
      notif.updatedAt = new Date();
      dbV2Store.notifications.set(notificationId, notif);
      return true;
    }
    return false;
  }
}
