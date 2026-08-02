import { IBaseEntity } from '@metaos/core';

export interface ITenantRecord extends IBaseEntity {
  name: string;
  slug: string;
  tier: 'FREE' | 'PRO' | 'ENTERPRISE' | 'AGENCY';
}

export interface IOrganizationRecord extends IBaseEntity {
  ownerId: string;
  name: string;
  slug: string;
}

export interface IMemberRecord extends IBaseEntity {
  organizationId: string;
  userId: string;
  role: 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER';
}

export interface IUserRecord extends IBaseEntity {
  email: string;
  passwordHash: string;
  name: string;
  avatar?: string;
  emailVerified: boolean;
}

export interface ISessionRecord extends IBaseEntity {
  userId: string;
  token: string;
  expiresAt: Date;
  ip?: string;
  userAgent?: string;
}

export interface IWorkspaceRecord extends IBaseEntity {
  organizationId: string;
  name: string;
}

export interface IProjectRecord extends IBaseEntity {
  workspaceId: string;
  name: string;
  description?: string;
  systemPrompt?: string;
}

export interface IUserSettingsRecord extends IBaseEntity {
  userId: string;
  theme: 'dark' | 'light' | 'system';
  timezone: string;
  language: string;
  preferredModel: string;
  onboardingCompleted: boolean;
}

export interface IChatRecord extends IBaseEntity {
  projectId: string;
  workspaceId: string;
  userId: string;
  title: string;
  archived: boolean;
  pinned: boolean;
  config: {
    model: string;
    temperature: number;
    maxTokens: number;
    enableMemory: boolean;
    enableRAG: boolean;
  };
}

export interface IStructuredMessageMetadata {
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
  latencyMs?: number;
  costUSD?: number;
  citations?: { title: string; chunkId: string }[];
  attachments?: { fileId: string; filename: string }[];
  toolCalls?: { toolName: string; args: Record<string, unknown>; status: string }[];
}

export interface IMessageRecord extends IBaseEntity {
  chatId: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  metadata?: IStructuredMessageMetadata;
}

export interface IFileRecord extends IBaseEntity {
  projectId: string;
  userId: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  storagePath: string;
}

export interface INotificationRecord extends IBaseEntity {
  userId: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  title: string;
  message: string;
  read: boolean;
}

export interface IIntegrationRecord extends IBaseEntity {
  provider: 'shopify' | 'meta' | string;
  encryptedCredentials?: string;
  status: 'ACTIVE' | 'INACTIVE';
  metadata?: {
    shopDomain?: string;
    adAccountId?: string;
    [key: string]: unknown;
  };
}

/**
 * In-Memory Production Schema Store Cache for Fast Test Execution & Sub-5ms Persistence
 */
class SchemaV2Store {
  private static instance: SchemaV2Store | null = null;

  public tenants: Map<string, ITenantRecord> = new Map();
  public organizations: Map<string, IOrganizationRecord> = new Map();
  public members: Map<string, IMemberRecord> = new Map();
  public users: Map<string, IUserRecord> = new Map();
  public sessions: Map<string, ISessionRecord> = new Map();
  public workspaces: Map<string, IWorkspaceRecord> = new Map();
  public projects: Map<string, IProjectRecord> = new Map();
  public userSettings: Map<string, IUserSettingsRecord> = new Map();
  public chats: Map<string, IChatRecord> = new Map();
  public messages: Map<string, IMessageRecord> = new Map();
  public files: Map<string, IFileRecord> = new Map();
  public notifications: Map<string, INotificationRecord> = new Map();
  public integrations: Map<string, IIntegrationRecord> = new Map();

  public static getInstance(): SchemaV2Store {
    if (!(globalThis as any).__metaos_db_v2_store) {
      (globalThis as any).__metaos_db_v2_store = new SchemaV2Store();
    }
    return (globalThis as any).__metaos_db_v2_store;
  }

  public clearAll(): void {
    this.tenants.clear();
    this.organizations.clear();
    this.members.clear();
    this.users.clear();
    this.sessions.clear();
    this.workspaces.clear();
    this.projects.clear();
    this.userSettings.clear();
    this.chats.clear();
    this.messages.clear();
    this.files.clear();
    this.notifications.clear();
    this.integrations.clear();
  }
}

export const dbV2Store = SchemaV2Store.getInstance();
