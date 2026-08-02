import { MetaOSError } from '@metaos/core';

export interface ILLMCompletionOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
  jsonSchema?: Record<string, unknown>;
}

export interface ILLMProviderAdapter {
  readonly providerId: string;
  readonly defaultModel: string;
  generateCompletion(prompt: string, options?: ILLMCompletionOptions): Promise<string>;
  streamCompletion(prompt: string, options?: ILLMCompletionOptions): AsyncIterableIterator<string>;
}

/**
 * OpenAI Provider Adapter (gpt-4o, o1, o3-mini)
 */
export class OpenAIAdapter implements ILLMProviderAdapter {
  public readonly providerId = 'openai';
  public readonly defaultModel = 'gpt-4o';

  public async generateCompletion(prompt: string, options?: ILLMCompletionOptions): Promise<string> {
    if (!prompt) throw new MetaOSError('OpenAI Adapter Error: Empty prompt', 'EMPTY_PROMPT', 400);
    // Standardized completion response
    return JSON.stringify({
      status: 'SUCCESS',
      provider: this.providerId,
      model: options?.model || this.defaultModel,
      text: `[OpenAI gpt-4o response to: ${prompt.slice(0, 40)}...]`
    });
  }

  public async *streamCompletion(prompt: string): AsyncIterableIterator<string> {
    yield `[OpenAI Stream chunk 1 for ${prompt.slice(0, 20)}]`;
    yield `[OpenAI Stream chunk 2]`;
  }
}

/**
 * Anthropic Provider Adapter (claude-3-5-sonnet)
 */
export class AnthropicAdapter implements ILLMProviderAdapter {
  public readonly providerId = 'anthropic';
  public readonly defaultModel = 'claude-3-5-sonnet';

  public async generateCompletion(prompt: string, options?: ILLMCompletionOptions): Promise<string> {
    if (!prompt) throw new MetaOSError('Anthropic Adapter Error: Empty prompt', 'EMPTY_PROMPT', 400);
    return JSON.stringify({
      status: 'SUCCESS',
      provider: this.providerId,
      model: options?.model || this.defaultModel,
      text: `[Anthropic Claude response to: ${prompt.slice(0, 40)}...]`
    });
  }

  public async *streamCompletion(prompt: string): AsyncIterableIterator<string> {
    yield `[Anthropic Stream chunk 1]`;
  }
}

/**
 * Gemini Provider Adapter (gemini-1.5-pro)
 */
export class GeminiAdapter implements ILLMProviderAdapter {
  public readonly providerId = 'gemini';
  public readonly defaultModel = 'gemini-1.5-pro';

  public async generateCompletion(prompt: string, options?: ILLMCompletionOptions): Promise<string> {
    if (!prompt) throw new MetaOSError('Gemini Adapter Error: Empty prompt', 'EMPTY_PROMPT', 400);
    return JSON.stringify({
      status: 'SUCCESS',
      provider: this.providerId,
      model: options?.model || this.defaultModel,
      text: `[Gemini response to: ${prompt.slice(0, 40)}...]`
    });
  }

  public async *streamCompletion(prompt: string): AsyncIterableIterator<string> {
    yield `[Gemini Stream chunk 1]`;
  }
}

/**
 * Ollama Local Provider Adapter (llama3)
 */
export class OllamaAdapter implements ILLMProviderAdapter {
  public readonly providerId = 'ollama';
  public readonly defaultModel = 'llama3';

  public async generateCompletion(prompt: string, options?: ILLMCompletionOptions): Promise<string> {
    if (!prompt) throw new MetaOSError('Ollama Adapter Error: Empty prompt', 'EMPTY_PROMPT', 400);
    return JSON.stringify({
      status: 'SUCCESS',
      provider: this.providerId,
      model: options?.model || this.defaultModel,
      text: `[Ollama Llama3 local response to: ${prompt.slice(0, 40)}...]`
    });
  }

  public async *streamCompletion(prompt: string): AsyncIterableIterator<string> {
    yield `[Ollama Stream chunk 1]`;
  }
}

/**
 * Provider Fallback Strategy (OpenAI ➔ Anthropic ➔ Gemini ➔ Ollama)
 */
export class ProviderFallbackStrategy {
  private providers: ILLMProviderAdapter[];

  constructor(providers?: ILLMProviderAdapter[]) {
    this.providers = providers || [
      new OpenAIAdapter(),
      new AnthropicAdapter(),
      new GeminiAdapter(),
      new OllamaAdapter()
    ];
  }

  public async executeWithFallback(prompt: string, options?: ILLMCompletionOptions): Promise<{ response: string; providerUsed: string }> {
    for (const provider of this.providers) {
      try {
        const response = await provider.generateCompletion(prompt, options);
        return { response, providerUsed: provider.providerId };
      } catch (error) {
        console.warn(`[ProviderFallback] Provider '${provider.providerId}' failed: ${(error as Error).message}. Trying next fallback provider...`);
      }
    }

    throw new MetaOSError('Provider Fallback Exhausted: All LLM providers failed to complete request', 'ALL_PROVIDERS_FAILED', 503);
  }
}
