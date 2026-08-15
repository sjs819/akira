/**
 * OpenRouter Provider (OpenAI-compatible API)
 */

import {
  AIProvider,
  type ProviderOptions,
  type StreamChunk,
} from './ai-provider.interface';

import type { Message } from '@/types';

export class OpenAIProvider extends AIProvider {
  readonly id = 'openrouter';
  readonly name = 'OpenRouter';
  readonly supportsStreaming = true;

  private abortController: AbortController | null = null;
  private apiKey: string;
  private baseUrl: string;
  private model: string;

  constructor(
    apiKey: string,
    baseUrl = 'https://openrouter.ai/api/v1',
    model = 'deepseek/deepseek-r1:free'
  ) {
    super();

    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
    this.model = model;
  }

  async sendMessage(
    messages: Message[],
    _options?: ProviderOptions
  ): Promise<string> {
    this.abortController = new AbortController();

    const response = await fetch(
      `${this.baseUrl}/chat/completions`,
      {
        method: 'POST',
        signal: this.abortController.signal,
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'Akira AI',
        },
        body: JSON.stringify({
          model: this.model,
          messages: messages.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error?.message || 'OpenRouter request failed'
      );
    }

    return data.choices[0].message.content;
  }
 async sendRawMessage(
  messages: Message[],
  _options?: ProviderOptions
): Promise<any> {
  this.abortController = new AbortController();

  const response = await fetch(
    `${this.baseUrl}/chat/completions`,
    {
      method: "POST",
      signal: this.abortController.signal,
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": window.location.origin,
        "X-Title": "Akira AI",
      },
      body: JSON.stringify({
        model: this.model,
        messages: messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error?.message || "OpenRouter request failed"
    );
  }

  return data;
}

  async *streamMessage(
    messages: Message[],
    options?: ProviderOptions
  ): AsyncGenerator<StreamChunk> {
    const result = await this.sendMessage(
      messages,
      options
    );

    yield {
      content: result,
      done: true,
    };
  }

  stopGeneration(): void {
    this.abortController?.abort();
    this.abortController = null;
  }
}
