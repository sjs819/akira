import { AIProvider } from './ai-provider.interface';
import { HexStrikeProvider } from './hexstrike.provider';
import { OpenAIProvider } from './openai.provider';

export type ProviderType = 'hexstrike' | 'openrouter';

export function createProvider(type: ProviderType): AIProvider {
  switch (type) {
    case 'openrouter':
      return new OpenAIProvider(
        import.meta.env.VITE_OPENROUTER_API_KEY,
        import.meta.env.VITE_OPENROUTER_BASE_URL,
        import.meta.env.VITE_OPENROUTER_MODEL
      );

    case 'hexstrike':
    default:
      return new HexStrikeProvider();
  }
}
