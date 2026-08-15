import { AIProvider, type ProviderOptions, type StreamChunk } from './ai-provider.interface';
import type { Message } from '@/types';

export class HexStrikeProvider extends AIProvider {
  readonly id = 'hexstrike';
  readonly name = 'HexStrike AI';
  readonly supportsStreaming = false;

  private abortController: AbortController | null = null;
  private baseUrl: string;

  constructor(baseUrl = 'http://127.0.0.1:3001') {
    super();
    this.baseUrl = baseUrl;
  }

  async sendMessage(
    messages: Message[],
   _options?: ProviderOptions
  ): Promise<string> {
    this.abortController = new AbortController();

    const command =
      messages[messages.length - 1]?.content.trim() || "";

    try {
      const response = await fetch(`${this.baseUrl}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: command,
        }),
        signal: this.abortController.signal,
      });

      if (!response.ok) {
        throw new Error(`Akira API error: ${response.status}`);
      }

      const data = await response.json();

      if (data.interpreted?.summary) {
        return data.interpreted.summary;
      }

      if (data.plan) {
        return JSON.stringify(data.plan, null, 2);
      }

      return JSON.stringify(data, null, 2);

    } catch (error) {
      console.error("Akira request failed:", error);
      throw error;
    }
  }

  async *streamMessage(
    messages: Message[],
    options?: ProviderOptions
  ): AsyncGenerator<StreamChunk> {
    const result = await this.sendMessage(messages, options);

    yield {
      content: result,
      done: true,
    };
  }

  stopGeneration(): void {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }
}
