import { MetaOSError } from '@metaos/core';

export interface IOpenAICompletionRequest {
  model: string;
  prompt: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
}

export class OpenAIProvider {
  public static async generateCompletion(request: IOpenAICompletionRequest): Promise<string | null> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey.trim() === '' || apiKey.includes('sk-proj-xxxx')) {
      return null; // Fallback to MockProvider
    }

    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey.trim()}`
        },
        body: JSON.stringify({
          model: request.model || 'gpt-4o',
          messages: [
            {
              role: 'system',
              content: request.systemPrompt || 'You are METAOS, an expert Meta Ads & Shopify E-Commerce AI Operating System Copilot.'
            },
            {
              role: 'user',
              content: request.prompt
            }
          ],
          temperature: request.temperature ?? 0.7,
          max_tokens: request.maxTokens ?? 1000
        })
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.warn(`[OpenAIProvider] API request failed (${res.status}): ${errorText}. Falling back to MockProvider.`);
        return null;
      }

      const data = await res.json();
      const completion = data.choices?.[0]?.message?.content;
      return completion || null;
    } catch (err: any) {
      console.warn(`[OpenAIProvider] Error connecting to OpenAI API: ${err.message}. Falling back to MockProvider.`);
      return null;
    }
  }
}
