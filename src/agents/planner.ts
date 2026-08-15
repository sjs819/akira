import { TOOLS } from "./tool-registry";
import { createProvider } from "@/providers/provider.factory";

export interface Plan {
  useTool: boolean;
  tool?: string;
  args?: Record<string, unknown>;
}

const ai = createProvider("openrouter");

export class Planner {

  private categories(): string[] {
    return [...new Set(TOOLS.map(t => t.category))];
  }

  async plan(input: string): Promise<Plan> {
      const text = input.trim().toLowerCase();

if (text === "whoami" || text === "who am i") {
  return {
    useTool: true,
    tool: "run_command",
    args: {
      command: "whoami"
    }
  };
}

if (text === "pwd" || text.includes("current directory")) {
  return {
    useTool: true,
    tool: "run_command",
    args: {
      command: "pwd"
    }
  };
}

if (text === "ls" || text.includes("list files")) {
  return {
    useTool: true,
    tool: "run_command",
    args: {
      command: "ls"
    }
  };
}
    // Fast local commands
    if (text.includes("whoami") || text.includes("who am i")) {
      return {
        useTool: true,
        tool: "run_command",
        args: {
          command: "whoami",
        },
      };
    }

    if (text === "pwd" || text.includes("current directory")) {
      return {
        useTool: true,
        tool: "run_command",
        args: {
          command: "pwd",
        },
      };
    }

    if (text === "ls" || text.includes("list files")) {
      return {
        useTool: true,
        tool: "run_command",
        args: {
          command: "ls",
        },
      };
    }
    // ---------- Stage 1 ----------
    const categoryPrompt = `
You are Akira's planning engine.

Available categories:

${this.categories().join("\n")}

User request:

"${input}"

Reply with ONLY the category name.

If no tool is needed reply:

chat
`;

    const category = (
      await ai.sendMessage([
        {
          id: crypto.randomUUID(),
          role: "user",
          content: categoryPrompt,
          timestamp: Date.now(),
        },
      ])
    ).trim();

    if (category.toLowerCase() === "chat") {
      return { useTool: false };
    }

    // ---------- Stage 2 ----------
    const tools = TOOLS.filter(t => t.category === category);

    const toolPrompt = `
Available ${category} tools:

${tools.map(t => `${t.name} -> ${t.endpoint}`).join("\n")}

User request:

"${input}"

Reply ONLY with JSON.

Example:

{
  "useTool": true,
  "tool": "nmap",
  "args": {
    "target": "scanme.nmap.org"
  }
}
`;

    const response = await ai.sendMessage([
      {
        id: crypto.randomUUID(),
        role: "user",
        content: toolPrompt,
        timestamp: Date.now(),
      },
    ]);

    try {
      return JSON.parse(response);
    } catch {
      return { useTool: false };
    }
  }
}

export const planner = new Planner();
