export interface IConversationRuntimeState {
  chatId: string;
  isStreaming: boolean;
  activeStreamId?: string;
  currentStepId?: string;
  cancelRequested: boolean;
  lastActivityAt: Date;
}

export class ConversationRuntimeRegistry {
  private static runtimeStates: Map<string, IConversationRuntimeState> = new Map();

  public static getRuntime(chatId: string): IConversationRuntimeState {
    let state = this.runtimeStates.get(chatId);
    if (!state) {
      state = {
        chatId,
        isStreaming: false,
        cancelRequested: false,
        lastActivityAt: new Date()
      };
      this.runtimeStates.set(chatId, state);
    }
    return state;
  }

  public static startStream(chatId: string, streamId: string): IConversationRuntimeState {
    const state = this.getRuntime(chatId);
    state.isStreaming = true;
    state.activeStreamId = streamId;
    state.cancelRequested = false;
    state.lastActivityAt = new Date();
    return state;
  }

  public static endStream(chatId: string): void {
    const state = this.getRuntime(chatId);
    state.isStreaming = false;
    state.activeStreamId = undefined;
    state.lastActivityAt = new Date();
  }
}
