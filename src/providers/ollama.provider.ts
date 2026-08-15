/**
 * Ollama Provider — Stub
 * For local model serving via Ollama.
 */

import { AIProvider, type ProviderOptions, type StreamChunk } from './ai-provider.interface';
import type { Message } from '@/types';

export class OllamaProvider extends AIProvider {
  readonly id = 'ollama';
  readonly name = 'Ollama';
  readonly supportsStreaming = true;

  constructor(_baseUrl = 'http://localhost:11434') {
    super();
  }

  async sendMessage(_messages: Message[], _options?: ProviderOptions): Promise<string> {
    throw new Error('OllamaProvider not yet implemented');
  }

  async *streamMessage(_messages: Message[], _options?: ProviderOptions): AsyncGenerator<StreamChunk> {
    throw new Error('OllamaProvider streaming not yet implemented');
  }

  stopGeneration(): void {
    // TODO
  }
}
