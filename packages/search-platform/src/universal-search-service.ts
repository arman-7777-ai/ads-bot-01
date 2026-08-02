import { dbV2Store } from '@metaos/database';
import { ITenantContext } from '@metaos/core';
import { GlobalSearchManager } from '@metaos/search-engine';

export interface IUniversalSearchResultItem {
  id: string;
  type: 'CHAT' | 'PROJECT' | 'FILE' | 'NOTIFICATION';
  title: string;
  description?: string;
}

export class UniversalSearchService {
  public static async searchAll(context: ITenantContext, query: string): Promise<IUniversalSearchResultItem[]> {
    const q = query.toLowerCase().trim();
    if (!q) return [];

    const results: IUniversalSearchResultItem[] = [];

    // Search Chats
    for (const chat of dbV2Store.chats.values()) {
      if (chat.tenantId === context.tenantId && chat.title.toLowerCase().includes(q)) {
        results.push({ id: chat.id, type: 'CHAT', title: chat.title, description: 'Conversation' });
      }
    }

    // Search Projects
    for (const proj of dbV2Store.projects.values()) {
      if (proj.tenantId === context.tenantId && proj.name.toLowerCase().includes(q)) {
        results.push({ id: proj.id, type: 'PROJECT', title: proj.name, description: proj.description });
      }
    }

    // Search Files
    for (const file of dbV2Store.files.values()) {
      if (file.tenantId === context.tenantId && file.filename.toLowerCase().includes(q)) {
        results.push({ id: file.id, type: 'FILE', title: file.filename, description: file.mimeType });
      }
    }

    return results;
  }
}
