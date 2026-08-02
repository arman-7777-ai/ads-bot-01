import { MetaOSError } from '@metaos/core';

export interface ILLMTokenUsage {
  provider: 'openai' | 'anthropic' | 'gemini' | 'ollama';
  model: string;
  inputTokens: number;
  outputTokens: number;
}

export interface ICostBreakdown {
  provider: string;
  model: string;
  inputCostUSD: number;
  outputCostUSD: number;
  totalCostUSD: number;
}

/**
 * Token Accounting & LLM Cost Calculation Engine (< 5ms cost calculation target)
 */
export class TokenAccountingEngine {
  // Rates per 1M tokens (USD)
  private static readonly MODEL_RATES: Record<string, { inputRatePerM: number; outputRatePerM: number }> = {
    'gpt-4o': { inputRatePerM: 5.0, outputRatePerM: 15.0 },
    'claude-3-5-sonnet': { inputRatePerM: 3.0, outputRatePerM: 15.0 },
    'gemini-1.5-pro': { inputRatePerM: 3.5, outputRatePerM: 10.5 },
    llama3: { inputRatePerM: 0.0, outputRatePerM: 0.0 } // Local Ollama
  };

  public static calculateCost(usage: ILLMTokenUsage): ICostBreakdown {
    const startTime = Date.now();

    if (usage.inputTokens < 0 || usage.outputTokens < 0) {
      throw new MetaOSError('Token Accounting Error: Token counts cannot be negative', 'INVALID_TOKEN_COUNT', 400);
    }

    const rates = this.MODEL_RATES[usage.model] || { inputRatePerM: 5.0, outputRatePerM: 15.0 };

    const inputCostUSD = (usage.inputTokens / 1000000) * rates.inputRatePerM;
    const outputCostUSD = (usage.outputTokens / 1000000) * rates.outputRatePerM;
    const totalCostUSD = parseFloat((inputCostUSD + outputCostUSD).toFixed(6));

    const calculationLatencyMs = Date.now() - startTime;
    if (calculationLatencyMs > 5) {
      console.warn(`[TokenAccountingEngine] SLA Warning: Cost calculation latency ${calculationLatencyMs}ms > 5ms target`);
    }

    return {
      provider: usage.provider,
      model: usage.model,
      inputCostUSD: parseFloat(inputCostUSD.toFixed(6)),
      outputCostUSD: parseFloat(outputCostUSD.toFixed(6)),
      totalCostUSD
    };
  }
}
