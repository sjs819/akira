import type { Message } from "@/types";
import { planner } from "./planner";
import { executor } from "./executor";

const AKIRA_CORE_URL = "http://127.0.0.1:3001/chat";

// Instant local commands — skip the full pipeline entirely, same as before.
const FAST_COMMANDS: Record<string, string> = {
  whoami: "whoami",
  "who am i": "whoami",
  pwd: "pwd",
  ls: "ls",
};

export class AkiraAgent {
  // Remembers the most recent real mission's report so follow-up
  // questions (which produce plan: null, since nothing new was executed)
  // can still be answered using real prior data instead of nothing.
  private lastMissionJson: any = null;
  private lastRawReport: string | null = null;

  async chat(messages: Message[], labsEnabled = false): Promise<string> {
    const latest = messages[messages.length - 1]?.content || "";
    const normalized = latest.trim().toLowerCase();

    console.log("AKIRA AGENT INPUT:", latest);

    // Fast path: trivial system commands never need the full pipeline.
    if (FAST_COMMANDS[normalized]) {
      try {
        const result = await executor.execute({
          useTool: true,
          tool: "run_command",
          args: { command: FAST_COMMANDS[normalized] },
        });
        return result;
      } catch (error) {
        console.error("FAST COMMAND ERROR:", error);
        return `Command error: ${error}`;
      }
    }

    // Primary path: hand the request to akira-core's full pipeline
    // (intent -> capability -> plan -> execute -> interpret).
    try { 

           const res = await fetch(AKIRA_CORE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: latest,
          labsEnabled,
        }),
      });

      if (!res.ok) {
        throw new Error(`Akira Core error: HTTP ${res.status}`);
      }

      const report = await res.json();
      if (report.needsInput) {
        return report.message ?? "Additional input is required.";
      }
      console.log("AKIRA CORE REPORT:", report);

      const currentRawReport = report.formatted ?? JSON.stringify(report, null, 2);
      const isRealMission = report.plan !== null || report.toolUnavailable === true;

      if (isRealMission) {
        // A real mission ran — remember it (and its report) for follow-ups.
        this.lastMissionJson = report;
        this.lastRawReport = currentRawReport;
      }

      // If nothing was executed this turn (plan: null — a follow-up or
      // conversational message), fall back to the last real mission's
      // data AND its report, so the AI answer and the "show full report"
      // button stay consistent with each other rather than one being
      // about the prior scan and the other showing generic "no mission" text.
      const missionJsonForConvo = isRealMission
        ? report
        : (this.lastMissionJson ?? report);

      const rawReport = isRealMission
        ? currentRawReport
        : (this.lastRawReport ?? currentRawReport);

      // Ask Conversation AI to respond. Return both pieces — the frontend
      // shows the AI response primarily, with the raw report available on
      // demand only when a real mission actually ran (hasReport).
      try {
        const convoRes = await fetch("http://127.0.0.1:3001/api/conversation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ missionJson: missionJsonForConvo, userMessage: latest }),
        });
        const convo = await convoRes.json();
        const hasAnyReport = isRealMission || this.lastMissionJson !== null;
        if (convo.response && !convo.adapterFailed) {
          return JSON.stringify({ summary: convo.response, rawReport, hasSummary: true, hasReport: hasAnyReport });
        }
      } catch (convoError) {
        console.error("CONVERSATION AI UNREACHABLE, falling back to raw formatted report:", convoError);
      }

      return JSON.stringify({ summary: null, rawReport, hasSummary: false, hasReport: isRealMission || this.lastMissionJson !== null });

    }  catch (error) {
      console.error("AKIRA CORE UNREACHABLE, falling back to direct path:", error);

      // Safety net: if akira-core isn't running, fall back to the old
      // direct-to-HexStrike path instead of failing outright.
      try {
        const plan = await planner.plan(latest);
        if (!plan.useTool) {
          return "No matching tool found, and Akira Core is unreachable.";
        }
        return await executor.execute(plan);
      } catch (fallbackError) {
        console.error("FALLBACK ERROR:", fallbackError);
        return `Akira Core is unreachable and the fallback also failed: ${fallbackError}`;
      }
    }
  }
}

export const agent = new AkiraAgent();
