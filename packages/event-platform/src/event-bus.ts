import { ITenantContext } from '@metaos/core';

export interface IDomainEvent<T = unknown> {
  eventId: string;
  eventType: string;
  tenantId: string;
  timestamp: Date;
  payload: T;
}

export type EventHandler<T = unknown> = (event: IDomainEvent<T>) => Promise<void>;

export class DomainEventBus {
  private static handlers: Map<string, EventHandler[]> = new Map();

  public static subscribe<T>(eventType: string, handler: EventHandler<T>): void {
    const list = this.handlers.get(eventType) || [];
    list.push(handler as EventHandler);
    this.handlers.set(eventType, list);
  }

  public static async publish<T>(context: ITenantContext, eventType: string, payload: T): Promise<IDomainEvent<T>> {
    const event: IDomainEvent<T> = {
      eventId: `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      eventType,
      tenantId: context.tenantId,
      timestamp: new Date(),
      payload
    };

    const listeners = this.handlers.get(eventType) || [];
    await Promise.all(listeners.map((fn) => fn(event as IDomainEvent)));
    return event;
  }
}
