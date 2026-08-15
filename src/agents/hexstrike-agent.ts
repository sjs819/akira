import { HexStrikeProvider } from '@/providers/hexstrike.provider';

const hexstrike = new HexStrikeProvider();

export interface ToolCall {
  name: string;
  arguments: Record<string, any>;
}

export class HexStrikeAgent {
  async execute(tool: ToolCall): Promise<string> {
    switch (tool.name) {
      case 'run_command':
        return await hexstrike.sendMessage([
          {
            id: crypto.randomUUID(),
            role: 'user',
            content: tool.arguments.command,
            timestamp: Date.now(),
          },
        ]);

      default:
        throw new Error(`Unknown tool: ${tool.name}`);
    }
  }
}

export const agent = new HexStrikeAgent();
