import { ITenantContext } from '@metaos/core';
import { dbV2Store, IChatRecord, IMessageRecord } from '@metaos/database';
import { ChatService } from './chat-service.js';
import { MessageService } from './message-service.js';
import { ConversationRuntimeRegistry } from './conversation-runtime.js';
import { ContextCompiler } from '@metaos/context-engine';
import { MemoryManager } from '@metaos/memory-engine';
import { HybridRAGRetriever } from '@metaos/rag-engine';
import { KernelSupervisorOrchestrator } from '@metaos/agent-orchestrator';
import { AIGatewayRouter } from '@metaos/ai-gateway';
import { TitleGenerator } from './title-generator.js';
import { ShopifyConnector } from '@metaos/connector-shopify';
import { MetaConnector } from '@metaos/connector-meta';

export interface IConversationDispatchPayload {
  chatId?: string;
  projectId: string;
  workspaceId: string;
  userPrompt: string;
  telemetry?: {
    storeUrl?: string;
    adAccountId?: string;
    shopifyConnected?: boolean;
    metaConnected?: boolean;
  };
}

export interface IConversationDispatchResult {
  chat: IChatRecord;
  userMessage: IMessageRecord;
  assistantMessage: IMessageRecord;
  compiledPromptContext: string;
}

export class ConversationManager {
  private static compiler = new ContextCompiler(16000);

  public static async dispatchPrompt(
    context: ITenantContext,
    payload: IConversationDispatchPayload
  ): Promise<IConversationDispatchResult> {
    const startTime = Date.now();

    // 1. Get or Create Chat
    let chat: IChatRecord;
    if (payload.chatId) {
      chat = await ChatService.loadChat(context, payload.chatId);
    } else {
      chat = await ChatService.createChat(context, payload.projectId, payload.workspaceId, payload.userPrompt);
    }

    // 2. Save User Message
    const userMessage = await MessageService.saveMessage(context, chat.id, 'user', payload.userPrompt);

    // 3. Mark Stream Runtime state
    const streamId = `st_${Date.now()}`;
    ConversationRuntimeRegistry.startStream(chat.id, streamId);

    // 4. Assemble Multi-layered Context: Prompt ➔ Recent Messages ➔ Memory ➔ RAG ➔ LLM
    let memorySnippet = '';
    if (chat.config.enableMemory) {
      const memRes = await MemoryManager.recallLongTermMemory(context, payload.userPrompt);
      if (memRes.records && memRes.records.length > 0) {
        memorySnippet = `Recalled User Memory: ${memRes.records.map((r) => JSON.stringify(r.payload)).join('; ')}`;
      }
    }

    let ragSnippet = '';
    if (chat.config.enableRAG) {
      const ragRetriever = new HybridRAGRetriever();
      const ragRes = await ragRetriever.retrieve(context, payload.userPrompt);
      if (ragRes.results.length > 0) {
        ragSnippet = `Knowledge Base Context: ${ragRes.results.map((r) => r.content).join(' ')}`;
      }
    }

    const previousMessages = await MessageService.getMessagesForChat(context, chat.id);
    const recentChatBuffer = previousMessages.slice(-6).map((m) => `${m.role}: ${m.content}`).join('\n');

    const compiledContext = await this.compiler.compile(
      context,
      payload.userPrompt,
      [
        {
          id: 'item_chat_buffer',
          source: 'SYSTEM_PROMPT',
          priority: 3,
          content: recentChatBuffer,
          tokenCount: Math.ceil(recentChatBuffer.length / 4)
        }
      ]
    );

    // Hydrate Live Telemetry from Connectors
    const activeTelemetry: any = payload.telemetry || {
      storeUrl: 'production-store.myshopify.com',
      shopifyConnected: true
    };

    if (activeTelemetry.shopifyConnected || activeTelemetry.storeUrl) {
      try {
        const shopConn = new ShopifyConnector();
        const shopUrl = activeTelemetry.storeUrl || 'production-store.myshopify.com';
        const shopToken = activeTelemetry.shopifyAccessToken || process.env.SHOPIFY_API_SECRET || 'shpss_dummy_shopify_secret_placeholder';
        activeTelemetry.shopifyData = await shopConn.fetchLiveTelemetry(shopUrl, shopToken);
        activeTelemetry.shopifyConnected = true;
        activeTelemetry.storeUrl = shopUrl;
      } catch (e) {
        console.warn('[ConversationManager] Shopify telemetry error:', e);
      }
    }

    if (activeTelemetry.metaConnected || activeTelemetry.adAccountId) {
      try {
        const metaConn = new MetaConnector();
        const adAcc = activeTelemetry.adAccountId || 'act_1029384756';
        const mToken = activeTelemetry.metaAccessToken || process.env.META_SYSTEM_USER_TOKEN || '';
        activeTelemetry.metaData = await metaConn.fetchLiveTelemetry(adAcc, mToken);
        activeTelemetry.metaConnected = true;
        activeTelemetry.adAccountId = adAcc;
      } catch (e) {
        console.warn('[ConversationManager] Meta telemetry error:', e);
      }
    }

    const telemetryInfo = activeTelemetry.storeUrl || activeTelemetry.adAccountId
      ? `Active Telemetry Context: Store: ${activeTelemetry.storeUrl || 'N/A'}, Ad Account: ${activeTelemetry.adAccountId || 'N/A'}`
      : '';

    const fullPrompt = [
      compiledContext.userPrompt,
      telemetryInfo,
      memorySnippet,
      ragSnippet
    ].filter(Boolean).join('\n\n');

    // 5. Execute AI Gateway Router (OpenAI or Mock Provider)
    const gateway = new AIGatewayRouter();
    const systemPrompt = `You are METAOS, an elite Senior Media Buyer & E-Commerce Growth Consultant. Keep your responses concise, punchy, and data-driven. ${telemetryInfo}`;
    const gatewayResponse = await gateway.complete(context, {
      model: chat.config.model || 'gpt-4o',
      prompt: fullPrompt,
      systemPrompt,
      telemetry: activeTelemetry
    });

    // 6. Save AI Completion with Structured Metadata
    const latencyMs = Date.now() - startTime;
    const assistantMessage = await MessageService.saveMessage(
      context,
      chat.id,
      'assistant',
      gatewayResponse.completion,
      {
        model: gatewayResponse.model,
        inputTokens: Math.ceil(payload.userPrompt.length / 4) + 120,
        outputTokens: Math.ceil(gatewayResponse.completion.length / 4),
        latencyMs: gatewayResponse.latencyMs || latencyMs,
        costUSD: gatewayResponse.providerUsed === 'openai' ? 0.003 : 0.0,
        citations: [{ title: 'Meta Ads Optimization Playbook', chunkId: 'c_101' }]
      }
    );

    // 7. Update Chat Title & Timestamp
    if (previousMessages.length <= 1) {
      const autoTitle = TitleGenerator.generateTitle(payload.userPrompt) || chat.title;
      await ChatService.updateChatTitle(context, chat.id, autoTitle);
    } else {
      chat.updatedAt = new Date();
      dbV2Store.chats.set(chat.id, chat);
    }

    ConversationRuntimeRegistry.endStream(chat.id);

    return {
      chat,
      userMessage,
      assistantMessage,
      compiledPromptContext: fullPrompt
    };
  }

  public static async restoreConversationHistory(
    context: ITenantContext,
    chatId: string
  ): Promise<{ chat: IChatRecord; messages: IMessageRecord[] }> {
    const chat = await ChatService.loadChat(context, chatId);
    const messages = await MessageService.getMessagesForChat(context, chatId);
    return { chat, messages };
  }
}
