import { TOOLS } from "./tool-registry";
import type { Plan } from "./planner";

const BASE_URL = "http://127.0.0.1:8888";

export class Executor {
  async execute(plan: Plan): Promise<string> {
    if (!plan.useTool || !plan.tool) {
      throw new Error("No tool selected.");
    }

    const tool = TOOLS.find(t => t.name === plan.tool);

    if (!tool) {
      throw new Error(`Unknown tool: ${plan.tool}`);
    }

    console.log("EXECUTOR TOOL:", tool.name);
console.log("EXECUTOR ARGS:", plan.args);

const response = await fetch(`${BASE_URL}${tool.endpoint}`, {    
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(plan.args ?? {}),
    });

    const data = await response.json();
  console.log("EXECUTOR RESPONSE:", data);	
    return JSON.stringify(data, null, 2);
  }
}

export const executor = new Executor();
