export interface IConversationConfig {
  model: string;
  temperature: number;
  maxTokens: number;
  enableMemory: boolean;
  enableRAG: boolean;
  systemPromptOverride?: string;
}

export const DEFAULT_CONVERSATION_CONFIG: IConversationConfig = {
  model: 'gpt-4o',
  temperature: 0.7,
  maxTokens: 2048,
  enableMemory: true,
  enableRAG: true
};
