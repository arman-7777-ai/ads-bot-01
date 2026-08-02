import { dbV2Store, IMessageRecord, IStructuredMessageMetadata } from '@metaos/database';
import { ITenantContext } from '@metaos/core';

export class MessageService {
  public static async saveMessage(
    context: ITenantContext,
    chatId: string,
    role: 'user' | 'assistant' | 'system' | 'tool',
    content: string,
    metadata?: IStructuredMessageMetadata
  ): Promise<IMessageRecord> {
    const msgId = `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date();

    const record: IMessageRecord = {
      id: msgId,
      tenantId: context.tenantId,
      chatId,
      role,
      content,
      metadata,
      createdAt: now,
      updatedAt: now
    };

    dbV2Store.messages.set(msgId, record);
    return record;
  }

  public static async getMessagesForChat(context: ITenantContext, chatId: string): Promise<IMessageRecord[]> {
    const messages: IMessageRecord[] = [];
    for (const msg of dbV2Store.messages.values()) {
      if (msg.tenantId === context.tenantId && msg.chatId === chatId) {
        messages.push(msg);
      }
    }

    return messages.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }
}
