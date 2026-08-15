import tools from "@/tools.json";

export interface ToolDefinition {
  name: string;
  category: string;
  endpoint: string;
}

export const TOOLS: ToolDefinition[] = [
  {
    name: "run_command",
    category: "system",
    endpoint: "/api/command",
  },
  ...(tools as ToolDefinition[]),
];

export function findTool(name: string): ToolDefinition | undefined {
  return TOOLS.find(
    t => t.name.toLowerCase() === name.toLowerCase()
  );
}
