import { IEventEnvelope } from './event-envelope.js';

export type EventHandler<T = Record<string, unknown>> = (event: IEventEnvelope<T>) => Promise<void>;

/**
 * Event Bus & Dispatcher for System-Wide Event Propagation
 */
export class EventBus {
  private static instance: EventBus | null = null;
  private handlers: Map<string, EventHandler[]> = new Map();

  private constructor() {}

  public static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  public subscribe<T = Record<string, unknown>>(eventType: string, handler: EventHandler<T>): void {
    const existing = this.handlers.get(eventType) || [];
    existing.push(handler as EventHandler);
    this.handlers.set(eventType, existing);
  }

  public async publish<T = Record<string, unknown>>(event: IEventEnvelope<T>): Promise<void> {
    const handlersList = this.handlers.get(event.eventType) || [];
    for (const handler of handlersList) {
      await handler(event as unknown as IEventEnvelope);
    }
  }

  public clearHandlers(): void {
    this.handlers.clear();
  }
}
