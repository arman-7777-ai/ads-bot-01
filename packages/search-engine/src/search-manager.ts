import { ITenantContext } from '@metaos/core';
import { IncrementalIndexBuilder, ISearchableEntity } from './index-builder.js';
import { FuzzySearchEngine, ISearchResult } from './fuzzy-engine.js';
import { CommandRegistry, ICommandDefinition } from './command-registry.js';

/**
 * Global Search & Command Palette Manager Facade
 */
export class GlobalSearchManager {
  public static indexEntity(context: ITenantContext, entity: ISearchableEntity): void {
    IncrementalIndexBuilder.indexEntity(context, entity);
  }

  public static executeGlobalSearch(context: ITenantContext, query: string, topK?: number): ISearchResult {
    return FuzzySearchEngine.search(context, query, topK);
  }

  public static getCommandPaletteItems(): ICommandDefinition[] {
    return CommandRegistry.getAllCommands();
  }
}
