// src/core/StateManager.ts
export class StateManager {
  private sessions: Map<string, any> = new Map();
  private currentSessionId: string | null = null;

  createSession(): string {
    const id = `session_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    this.sessions.set(id, { sessionId: id, contexts: new Map(), toolStats: new Map(), createdAt: new Date(), lastActivity: new Date() });
    this.currentSessionId = id;
    return id;
  }

  getCurrentSession(): any | null {
    return this.currentSessionId ? this.sessions.get(this.currentSessionId) || null : null;
  }

  storeContext(context: any): void {
    if (!this.getCurrentSession()) this.createSession();
    this.getCurrentSession()!.contexts.set(context.contextId, context);
  }

  updateToolStats(toolName: string, result: any): void {
    const session = this.getCurrentSession();
    if (!session) return;
    let stats = session.toolStats.get(toolName);
    if (!stats) stats = { executionCount: 0, successCount: 0, failureCount: 0, averageExecutionTimeMs: 0, lastUsed: null };
    stats.executionCount++;
    const prev = stats.executionCount - 1;
    stats.averageExecutionTimeMs = (stats.averageExecutionTimeMs * prev + result.executionTimeMs) / stats.executionCount;
    stats.successCount += result.success ? 1 : 0;
    stats.failureCount += result.success ? 0 : 1;
    stats.lastUsed = new Date();
    session.toolStats.set(toolName, stats);
  }
}

