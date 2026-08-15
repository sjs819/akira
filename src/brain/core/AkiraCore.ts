// src/core/AkiraCore.ts
import type { AkiraConfig, ExecutionResult } from "../types";
import { EventBus } from "./EventBus";
import { StateManager } from "./StateManager";

export class AkiraCore {
  public eventBus = new EventBus();
  public stateManager = new StateManager();
  public config: AkiraConfig;
  private isInitialized = false;

  constructor(config: AkiraConfig) {
    this.config = config;
  }

  async initialize(toolsJsonPath: string = './tools.json'): Promise<void> {
    const fs = await import('fs/promises');
    const content = await fs.readFile(toolsJsonPath, 'utf-8');
    const tools = JSON.parse(content);
    console.log(`Akira initialized with ${tools.length} tools`);
    this.stateManager.createSession();
    this.isInitialized = true;
  }

  async processRequest(userInput: string, options: any = {}): Promise<any> {
    if (!this.isInitialized) throw new Error('Not initialized');
    const correlationId = `req_${Date.now()}`;

    // Stage 1: Intent
    const intent = await this.classifyIntent(userInput);
    // Stage 2: Capabilities
    const candidates = await this.findTools(intent);
    if (candidates.length === 0) return { success: false, message: 'No tools found' };
    // Stage 3: Parameters
    const params = await this.extractParams(userInput, candidates);
    // Stage 4: Plan
    const plan = await this.createPlan(intent, candidates, params);
    // Stage 5: Execute
    const result = await this.executePlan(plan);
    // Stage 6: Interpret
    const interpreted = await this.interpretResult(result, options.outputFormat || 'summary');

    return { success: result.success, message: interpreted, rawResult: result, correlationId, executionTimeMs: result.executionTimeMs };
  }

  private async classifyIntent(input: string): Promise<any> {
    const normalized = input.toLowerCase();
    const scores: Map<string, number> = new Map();

    const patterns = [
      { cat: 'scanning', keywords: ['scan','probe','port','nmap','check ports'], weight: 1.5 },
      { cat: 'enumeration', keywords: ['enumerate','find subdomains','discover directories','fuzz','brute'], weight: 1.5 },
      { cat: 'reconnaissance', keywords: ['recon','gather info','osint','profile','footprint'], weight: 1.3 },
      { cat: 'detection', keywords: ['detect','identify tech','technology','what runs'], weight: 1.4 },
      { cat: 'analysis', keywords: ['analyze','inspect','examine','review','assess'], weight: 1.2 },
      { cat: 'exploitation', keywords: ['exploit','attack','inject','bypass'], weight: 1.0 },
      { cat: 'generation', keywords: ['generate','create','build','payload'], weight: 1.2 },
      { cat: 'inspection', keywords: ['inspect binary','reverse engineer','memory dump','malware'], weight: 1.3 },
    ];

    for (const p of patterns) {
      let score = 0;
      for (const kw of p.keywords) if (normalized.includes(kw)) score += p.weight;
      scores.set(p.cat, (scores.get(p.cat) || 0) + score);
    }

    let max = 0;
    let category = 'unknown';
    for (const [cat, score] of scores) if (score > max) { max = score; category = cat; }

    return {
      classification: {
        primaryIntent: { category, action: 'execute', modifiers: [], confidence: Math.min(max / 10, 1) },
        secondaryIntents: [], confidence: Math.min(max / 10, 1),
        entities: this.extractEntities(input), rawInput: input,
        requiresAI: max < 6, ambiguityScore: 0
      },
      suggestedCapabilities: [category],
      requiresExplanation: /how|what|explain|why/.test(normalized),
      requiresPlanning: /plan|strategy|workflow|step by step/.test(normalized),
      recommendedOutputFormat: /raw|json/.test(normalized) ? 'raw' : /detailed|verbose/.test(normalized) ? 'detailed' : 'summary'
    };
  }

  private extractEntities(input: string): any[] {
    const entities: any[] = [];
    const ipMatch = input.match(/\b(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b/g);
    if (ipMatch) ipMatch.forEach(v => entities.push({ type: 'ip_address', value: v, confidence: 0.95 }));
    const domainMatch = input.match(/\b(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}\b/g);
    if (domainMatch) domainMatch.forEach(v => entities.push({ type: 'domain', value: v, confidence: 0.95 }));
    const urlMatch = input.match(/https?:\/\/(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}(?:\/[^\s]*)?/gi);
    if (urlMatch) urlMatch.forEach(v => entities.push({ type: 'url', value: v, confidence: 0.95 }));
    const portMatch = input.match(/\bport\s*(?::|=|\s)\s*(\d{1,5})\b/gi);
    if (portMatch) portMatch.forEach(v => entities.push({ type: 'port', value: v.replace(/\D/g, ''), confidence: 0.9 }));
    const fileMatch = input.match(/\b(?:\/[^\s]+|\.\/[^\s]+)\b/g);
    if (fileMatch) fileMatch.forEach(v => entities.push({ type: 'file_path', value: v, confidence: 0.85 }));
    return entities;
  }

  private async findTools(intent: any): Promise<any[]> {
    const fs = await import('fs/promises');
    const content = await fs.readFile('./tools.json', 'utf-8');
    const tools = JSON.parse(content);
    const query = intent.classification.primaryIntent.category;

    return tools.map((t: any) => {
      const text = `${t.name} ${t.description || ''} ${t.endpoint}`.toLowerCase();
      const score = text.includes(query) ? 0.8 : text.includes(intent.suggestedCapabilities[0]) ? 0.6 : 0.1;
      return { tool: { ...t, id: `${t.category}_${t.name}` }, score, confidence: score, matchReasons: ['semantic'] };
    }).filter((c: any) => c.score > 0.2).sort((a: any, b: any) => b.score - a.score).slice(0, 3);
  }
    private async extractParams(input: string, _candidates: any[]): Promise<any> {
    const params: Record<string, unknown> = {};
    const ip = input.match(/\b(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b/);
    if (ip) params.target = ip[0];
    const domain = input.match(/\b(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}\b/);
    if (domain) params.target = domain[0];
    const url = input.match(/https?:\/\/(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}(?:\/[^\s]*)?/);
    if (url) params.url = url[0];
    const port = input.match(/\bport\s*(?::|=|\s)\s*(\d{1,5})\b/);
    if (port) params.port = parseInt(port[1], 10);
    const file = input.match(/\b(?:\/[^\s]+|\.\/[^\s]+)\b/);
    if (file) params.file = file[0];
    return params;
  }

 private async createPlan(_intent: any, candidates: any[], params: any): Promise<any> {
    return {
      planId: `plan_${Date.now()}`,
      steps: candidates.slice(0, 1).map((c: any) => ({
        stepId: 'step_0', tool: c.tool, endpoint: c.tool.endpoint, method: 'POST',
        parameters: params, dependencies: [], isParallel: false,
        retryConfig: { maxRetries: this.config.maxRetries, backoffMultiplier: 2, initialDelayMs: this.config.retryDelayMs, retryableStatusCodes: [408, 429, 500, 502, 503, 504] },
        timeoutMs: 300000, expectedOutputType: 'json'
      })),
      parallelGroups: [], estimatedDurationMs: 30000,
      requiresConfirmation: false, riskLevel: 'low'
    };
  }

  private async executePlan(plan: any): Promise<ExecutionResult> {
    const step = plan.steps[0];
    const url = `${this.config.hexstrikeBaseUrl}${step.endpoint}`;
    const startTime = Date.now();

    try {
      const response = await fetch(url, {
        method: step.method,
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: step.method !== 'GET' ? JSON.stringify(step.parameters) : undefined
      });
      const executionTimeMs = Date.now() - startTime;
      return {
        success: response.ok, tool: step.tool, endpoint: step.endpoint,
        params: step.parameters, rawResponse: response.ok ? await response.json() : null,
        executionTimeMs, error: response.ok ? undefined : new Error(`HTTP ${response.status}`)
      };
    } catch (error: any) {
      return { success: false, tool: step.tool, endpoint: step.endpoint, params: step.parameters, rawResponse: null, executionTimeMs: Date.now() - startTime, error };
    }
  }

  private async interpretResult(result: ExecutionResult, format: string): Promise<string> {
    if (format === 'raw') return JSON.stringify(result, null, 2);
    const lines: string[] = [];
    lines.push(`## ${result.tool.name}`);
    lines.push(`Status: ${result.success ? 'Success' : 'Failed'}`);
    lines.push(`Endpoint: ${result.endpoint}`);
    lines.push(`Duration: ${result.executionTimeMs}ms`);
    if (result.error) { lines.push(`Error: ${result.error.message}`); return lines.join('\n'); }
    if (result.rawResponse) {
      const data = result.rawResponse as any;
      if (Array.isArray(data)) lines.push(`Results: ${data.length} items`);
      else if (typeof data === 'object' && data !== null) {
        for (const [key, value] of Object.entries(data).slice(0, 10)) {
          if (Array.isArray(value)) lines.push(`- ${key}: ${value.length} items`);
          else if (typeof value === 'string' && (value as string).length < 100) lines.push(`- ${key}: ${value}`);
          else if (typeof value === 'number') lines.push(`- ${key}: ${value}`);
        }
      }
    }
    return lines.join('\n');
  }
}

