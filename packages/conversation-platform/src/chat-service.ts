import { dbV2Store, IChatRecord } from '@metaos/database';
import { ITenantContext, MetaOSError } from '@metaos/core';
import { DEFAULT_CONVERSATION_CONFIG, IConversationConfig } from './conversation-config.js';
import { TitleGenerator } from './title-generator.js';

export class ChatService {
  public static async createChat(
    context: ITenantContext,
    projectId: string,
    workspaceId: string,
    initialPrompt?: string,
    customConfig?: Partial<IConversationConfig>
  ): Promise<IChatRecord> {
    if (!context || !context.tenantId || !context.userId) {
      throw new MetaOSError('Create Chat Error: Missing Tenant Context', 'UNAUTHORIZED', 401);
    }

    const chatId = `chat_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date();
    const title = initialPrompt ? TitleGenerator.generateTitle(initialPrompt) : 'New Conversation';

    const chatRecord: IChatRecord = {
      id: chatId,
      tenantId: context.tenantId,
      projectId,
      workspaceId,
      userId: context.userId,
      title,
      archived: false,
      pinned: false,
      config: {
        ...DEFAULT_CONVERSATION_CONFIG,
        ...customConfig
      },
      createdAt: now,
      updatedAt: now
    };

    dbV2Store.chats.set(chatId, chatRecord);
    return chatRecord;
  }

  public static async loadChat(context: ITenantContext, chatId: string): Promise<IChatRecord> {
    const chat = dbV2Store.chats.get(chatId);
    if (!chat || chat.tenantId !== context.tenantId) {
      throw new MetaOSError(`Chat '${chatId}' not found`, 'NOT_FOUND', 404);
    }
    return chat;
  }

  public static async listChatsForUser(
    context: ITenantContext,
    options: { projectId?: string; workspaceId?: string; includeArchived?: boolean } = {}
  ): Promise<IChatRecord[]> {
    const results: IChatRecord[] = [];
    for (const chat of dbV2Store.chats.values()) {
      if (chat.tenantId === context.tenantId && chat.userId === context.userId) {
        if (!options.includeArchived && chat.archived) continue;
        if (options.projectId && chat.projectId !== options.projectId) continue;
        if (options.workspaceId && chat.workspaceId !== options.workspaceId) continue;
        results.push(chat);
      }
    }

    // Sort by pinned desc, then updatedAt desc
    return results.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }

  public static async updateChatTitle(context: ITenantContext, chatId: string, newTitle: string): Promise<IChatRecord> {
    const chat = await this.loadChat(context, chatId);
    chat.title = newTitle;
    chat.updatedAt = new Date();
    dbV2Store.chats.set(chatId, chat);
    return chat;
  }

  public static async togglePin(context: ITenantContext, chatId: string): Promise<IChatRecord> {
    const chat = await this.loadChat(context, chatId);
    chat.pinned = !chat.pinned;
    chat.updatedAt = new Date();
    dbV2Store.chats.set(chatId, chat);
    return chat;
  }

  public static async toggleArchive(context: ITenantContext, chatId: string): Promise<IChatRecord> {
    const chat = await this.loadChat(context, chatId);
    chat.archived = !chat.archived;
    chat.updatedAt = new Date();
    dbV2Store.chats.set(chatId, chat);
    return chat;
  }

  public static async deleteChat(context: ITenantContext, chatId: string): Promise<boolean> {
    await this.loadChat(context, chatId);
    // Delete messages for this chat
    for (const [msgId, msg] of dbV2Store.messages.entries()) {
      if (msg.chatId === chatId) {
        dbV2Store.messages.delete(msgId);
      }
    }
    return dbV2Store.chats.delete(chatId);
  }

  public static async searchChats(context: ITenantContext, query: string): Promise<IChatRecord[]> {
    const chats = await this.listChatsForUser(context, { includeArchived: true });
    const q = query.toLowerCase().trim();
    if (!q) return chats;
    return chats.filter((c) => c.title.toLowerCase().includes(q));
  }
}
