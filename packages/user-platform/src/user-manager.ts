import { dbV2Store, IUserRecord, IUserSettingsRecord } from '@metaos/database';
import { ITenantContext, MetaOSError } from '@metaos/core';

export class UserManager {
  public static async getUserProfile(context: ITenantContext): Promise<IUserRecord> {
    const user = dbV2Store.users.get(context.userId);
    if (!user) {
      throw new MetaOSError(`User '${context.userId}' not found`, 'NOT_FOUND', 404);
    }
    return user;
  }

  public static async updateProfile(
    context: ITenantContext,
    updates: { name?: string; avatar?: string }
  ): Promise<IUserRecord> {
    const user = await this.getUserProfile(context);
    if (updates.name) user.name = updates.name;
    if (updates.avatar !== undefined) user.avatar = updates.avatar;
    user.updatedAt = new Date();
    dbV2Store.users.set(user.id, user);
    return user;
  }

  public static async getUserSettings(context: ITenantContext): Promise<IUserSettingsRecord> {
    let settings = dbV2Store.userSettings.get(`set_${context.userId}`);
    if (!settings) {
      const now = new Date();
      settings = {
        id: `set_${context.userId}`,
        tenantId: context.tenantId,
        userId: context.userId,
        theme: 'dark',
        timezone: 'UTC',
        language: 'en',
        preferredModel: 'gpt-4o',
        onboardingCompleted: true,
        createdAt: now,
        updatedAt: now
      };
      dbV2Store.userSettings.set(settings.id, settings);
    }
    return settings;
  }

  public static async updateUserSettings(
    context: ITenantContext,
    updates: Partial<Omit<IUserSettingsRecord, 'id' | 'tenantId' | 'userId' | 'createdAt' | 'updatedAt'>>
  ): Promise<IUserSettingsRecord> {
    const settings = await this.getUserSettings(context);
    Object.assign(settings, updates, { updatedAt: new Date() });
    dbV2Store.userSettings.set(settings.id, settings);
    return settings;
  }
}
