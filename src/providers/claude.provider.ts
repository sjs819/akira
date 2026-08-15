/**
 * Anthropic Claude Provider — Stub
 */

import { AIProvider, type ProviderOptions, type StreamChunk } from './ai-provider.interface';
import type { Message } from '@/types';

export class ClaudeProvider extends AIProvider {
  readonly id = 'claude';
  readonly name = 'Anthropic Claude';
  readonly supportsStreaming = true;

  async sendMessage(_messages: Message[], _options?: ProviderOptions): Promise<string> {
    throw new Error('ClaudeProvider not yet implemented');
  }

  async *streamMessage(_messages: Message[], _options?: ProviderOptions): AsyncGenerator<StreamChunk> {
    throw new Error('ClaudeProvider streaming not yet implemented');
  }

  stopGeneration(): void {
    // TODO
  }
}

