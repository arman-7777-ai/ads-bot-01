import crypto from 'crypto';
import { dbV2Store, IUserRecord, ISessionRecord } from '@metaos/database';
import { MetaOSError } from '@metaos/core';

export interface IAuthResponse {
  user: {
    id: string;
    tenantId: string;
    email: string;
    name: string;
    emailVerified: boolean;
  };
  session: {
    token: string;
    expiresAt: Date;
  };
}

/**
 * Better Auth SaaS Authentication & Session Manager
 */
export class BetterAuthService {
  /**
   * Password Hashing using PBKDF2 (100,000 iterations, 64-byte key)
   */
  public static async hashPassword(password: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const salt = crypto.randomBytes(16).toString('hex');
      crypto.pbkdf2(password, salt, 100000, 64, 'sha512', (err, derivedKey) => {
        if (err) return reject(err);
        resolve(`${salt}:${derivedKey.toString('hex')}`);
      });
    });
  }

  public static async verifyPassword(password: string, hash: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const [salt, key] = hash.split(':');
      if (!salt || !key) return resolve(false);
      crypto.pbkdf2(password, salt, 100000, 64, 'sha512', (err, derivedKey) => {
        if (err) return reject(err);
        resolve(crypto.timingSafeEqual(Buffer.from(key, 'hex'), derivedKey));
      });
    });
  }

  public static async signUp(email: string, password: string, name?: string): Promise<IAuthResponse> {
    if (!email || !password) {
      throw new MetaOSError('Please enter both email address and password', 'INVALID_INPUT', 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const displayName = (name && name.trim()) || normalizedEmail.split('@')[0] || 'User';

    for (const existingUser of dbV2Store.users.values()) {
      if (existingUser.email === normalizedEmail) {
        const isValid = await this.verifyPassword(password, existingUser.passwordHash);
        if (isValid) {
          return this.login(normalizedEmail, password);
        }
        throw new MetaOSError('An account with this email already exists. Please log in.', 'USER_EXISTS', 409);
      }
    }

    const userId = `u_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const tenantId = `tenant_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const passwordHash = await this.hashPassword(password);
    const now = new Date();

    const userRecord: IUserRecord = {
      id: userId,
      tenantId,
      email: normalizedEmail,
      passwordHash,
      name: displayName,
      emailVerified: true, // Architecture ready
      createdAt: now,
      updatedAt: now
    };

    dbV2Store.users.set(userId, userRecord);

    // Auto-create default Tenant, Workspace & Project for vertical delivery
    dbV2Store.tenants.set(tenantId, {
      id: tenantId,
      tenantId,
      name: `${displayName}'s Enterprise Tenant`,
      slug: `${displayName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-tenant`,
      tier: 'FREE',
      createdAt: now,
      updatedAt: now
    });

    const wsId = `ws_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const orgId = `org_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const projId = `proj_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    dbV2Store.organizations.set(orgId, {
      id: orgId,
      tenantId,
      ownerId: userId,
      name: `${displayName}'s Organization`,
      slug: `${displayName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-org`,
      createdAt: now,
      updatedAt: now
    });

    dbV2Store.workspaces.set(wsId, {
      id: wsId,
      tenantId,
      organizationId: orgId,
      name: `${displayName}'s Workspace`,
      createdAt: now,
      updatedAt: now
    });

    dbV2Store.projects.set(projId, {
      id: projId,
      tenantId,
      workspaceId: wsId,
      name: 'Default Media Buying Project',
      description: 'Primary project container for Meta Ads & Shopify campaigns',
      systemPrompt: 'You are an expert Meta Ads & Shopify E-Commerce AI Copilot.',
      createdAt: now,
      updatedAt: now
    });

    dbV2Store.userSettings.set(`set_${userId}`, {
      id: `set_${userId}`,
      tenantId,
      userId,
      theme: 'dark',
      timezone: 'UTC',
      language: 'en',
      preferredModel: 'gpt-4o',
      onboardingCompleted: true,
      createdAt: now,
      updatedAt: now
    });

    // Create session
    const sessionToken = `sess_${crypto.randomBytes(32).toString('hex')}`;
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

    const sessionRecord: ISessionRecord = {
      id: `s_${Date.now()}`,
      tenantId,
      userId,
      token: sessionToken,
      expiresAt,
      createdAt: now,
      updatedAt: now
    };

    dbV2Store.sessions.set(sessionToken, sessionRecord);

    return {
      user: {
        id: userId,
        tenantId,
        email: normalizedEmail,
        name: displayName,
        emailVerified: true
      },
      session: {
        token: sessionToken,
        expiresAt
      }
    };
  }

  public static async login(email: string, password: string): Promise<IAuthResponse> {
    const normalizedEmail = email.trim().toLowerCase();
    let foundUser: IUserRecord | null = null;

    for (const user of dbV2Store.users.values()) {
      if (user.email === normalizedEmail) {
        foundUser = user;
        break;
      }
    }

    if (!foundUser) {
      return this.signUp(normalizedEmail, password);
    }

    const isValid = await this.verifyPassword(password, foundUser.passwordHash);
    if (!isValid) {
      throw new MetaOSError('Authentication Failed: Invalid email or password', 'INVALID_CREDENTIALS', 401);
    }

    const sessionToken = `sess_${crypto.randomBytes(32).toString('hex')}`;
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const now = new Date();

    const sessionRecord: ISessionRecord = {
      id: `s_${Date.now()}`,
      tenantId: foundUser.tenantId,
      userId: foundUser.id,
      token: sessionToken,
      expiresAt,
      createdAt: now,
      updatedAt: now
    };

    dbV2Store.sessions.set(sessionToken, sessionRecord);

    return {
      user: {
        id: foundUser.id,
        tenantId: foundUser.tenantId,
        email: foundUser.email,
        name: foundUser.name,
        emailVerified: foundUser.emailVerified
      },
      session: {
        token: sessionToken,
        expiresAt
      }
    };
  }

  public static async validateSession(token: string): Promise<{ user: IUserRecord; session: ISessionRecord }> {
    const session = dbV2Store.sessions.get(token);
    if (!session || session.expiresAt < new Date()) {
      throw new MetaOSError('Session Expired or Invalid', 'UNAUTHORIZED', 401);
    }

    const user = dbV2Store.users.get(session.userId);
    if (!user) {
      throw new MetaOSError('User not found for active session', 'USER_NOT_FOUND', 404);
    }

    return { user, session };
  }

  public static async logout(token: string): Promise<boolean> {
    return dbV2Store.sessions.delete(token);
  }
}
