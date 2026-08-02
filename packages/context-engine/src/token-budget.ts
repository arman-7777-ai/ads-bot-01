import { MetaOSError } from '@metaos/core';

export interface IContextItem {
  id: string;
  source: 'USER_PROMPT' | 'MENTION' | 'RAG_KNOWLEDGE' | 'MEMORY' | 'SYSTEM_PROMPT';
  priority: number; // Priority 1 (highest) to 10 (lowest)
  content: string;
  tokenCount: number;
}

export interface ITokenBudgetSummary {
  maxTokenCeiling: number;
  totalTokensAllocated: number;
  utilizationPercentage: number;
  itemsIncludedCount: number;
  itemsPrunedCount: number;
}

/**
 * Token Budget Manager with Deterministic Priority Truncation
 */
export class TokenBudgetManager {
  private maxTokenCeiling: number;

  constructor(maxTokenCeiling: number = 16000) {
    this.maxTokenCeiling = maxTokenCeiling;
  }

  /**
   * Truncates context items by priority to fit strictly within maxTokenCeiling
   */
  public allocateBudget(items: IContextItem[]): {
    allocatedItems: IContextItem[];
    summary: ITokenBudgetSummary;
  } {
    if (!items || items.length === 0) {
      return {
        allocatedItems: [],
        summary: {
          maxTokenCeiling: this.maxTokenCeiling,
          totalTokensAllocated: 0,
          utilizationPercentage: 0,
          itemsIncludedCount: 0,
          itemsPrunedCount: 0
        }
      };
    }

    // Sort items by priority ascending (1 = highest priority)
    const sorted = [...items].sort((a, b) => a.priority - b.priority);

    const allocatedItems: IContextItem[] = [];
    let currentTokens = 0;
    let itemsPrunedCount = 0;

    for (const item of sorted) {
      if (currentTokens + item.tokenCount <= this.maxTokenCeiling) {
        allocatedItems.push(item);
        currentTokens += item.tokenCount;
      } else {
        itemsPrunedCount++;
      }
    }

    if (allocatedItems.length === 0 && items.length > 0) {
      throw new MetaOSError('Token Allocation Error: Single context item exceeds entire token ceiling', 'TOKEN_OVERFLOW', 400);
    }

    const utilizationPercentage = parseFloat(((currentTokens / this.maxTokenCeiling) * 100).toFixed(2));

    return {
      allocatedItems,
      summary: {
        maxTokenCeiling: this.maxTokenCeiling,
        totalTokensAllocated: currentTokens,
        utilizationPercentage,
        itemsIncludedCount: allocatedItems.length,
        itemsPrunedCount
      }
    };
  }
}
