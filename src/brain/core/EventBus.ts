// src/core/EventBus.ts
type EventCallback<T = unknown> = (payload: T) => void | Promise<void>;

export class EventBus {
  private listeners: Map<string, Set<EventCallback>> = new Map();

  subscribe<T>(eventType: string, callback: EventCallback<T>): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(callback as EventCallback);
    return () => this.listeners.get(eventType)?.delete(callback as EventCallback);
  }
    async emit<T>(eventType: string, payload: T, _source: string, _correlationId: string) {
    const callbacks = this.listeners.get(eventType);
    if (!callbacks) return;
    await Promise.all(Array.from(callbacks).map(async cb => {
      try { await cb(payload); } catch (e) { console.error(e); }
    }));
  }
}

