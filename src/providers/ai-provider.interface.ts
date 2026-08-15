/**
 * AI Provider Interface — Phase 4
 * 
 * This abstract class defines the contract that all AI backend
 * implementations must satisfy. To add a new provider:
 * 
 * 1. Create a new class extending AIProvider
 * 2. Implement all three methods
 * 3. Register in the provider factory
 * 
 * Supported backends (stubs provided):
 * - HexStrike (local Flask API)
 * - OpenAI (GPT-4, GPT-3.5)
 * - Anthropic Claude
 * - Google Gemini
 * - Ollama (local models)
 * - LM Studio
 */

import type { Message } from '@/types';

export interface StreamChunk {
  content: string;
  done: boolean;
}

export interface ProviderOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
}

export abstract class AIProvider {
  /** Unique identifier for this provider */
  abstract readonly id: string;
  
  /** Human-readable display name */
  abstract readonly name: string;
  
  /** Whether the provider supports streaming */
  abstract readonly supportsStreaming: boolean;

  /**
   * Send a single message and wait for the complete response.
   * Use for non-interactive or short queries.
   */
  abstract sendMessage(
    messages: Message[],
    options?: ProviderOptions
  ): Promise<string>;

  /**
   * Stream responses chunk by chunk.
   * Yields partial content as it arrives from the backend.
   * The frontend renders each chunk in real-time.
   */
  abstract streamMessage(
    messages: Message[],
    options?: ProviderOptions
  ): AsyncGenerator<StreamChunk, void, unknown>;

  /**
   * Abort an in-flight generation.
   * Must clean up any active connections or requests.
   */
  abstract stopGeneration(): void;
}

