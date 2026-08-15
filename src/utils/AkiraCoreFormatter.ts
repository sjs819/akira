// ============================================
// Akira Core Formatter (Skeleton)
// ============================================

interface AkiraReport {
  intent?: any;
  plan?: any;
  interpreted?: any;
  aiAssisted?: boolean;
  lowConfidence?: boolean;
  message?: string;
  error?: string;
}

export class AkiraCoreFormatter {
  static format(raw: unknown): string {
    if (!raw || typeof raw !== "object") {
      return "⚠️ Invalid Akira Core response.";
    }

    const report = raw as AkiraReport;

    if (report.error) {
      return `❌ ${report.error}`;
    }

    const lines: string[] = [];

    lines.push("# :) Akira Report");
    lines.push("");

    // ---------- Intent ----------
    if (report.intent) {
      lines.push("## Intent");

      const capability =
        report.intent.capabilities?.[0]?.capability ??
        "Unknown";

      lines.push(`Capability: ${capability}`);

      if (typeof report.intent.confidence === "number") {
        lines.push(
          `Confidence: ${(report.intent.confidence * 100).toFixed(0)}%`
        );
      }

      lines.push("");
    }

    // ---------- Plan ----------
    if (report.plan?.steps?.length) {
      lines.push("## Plan");

      report.plan.steps.forEach((step: any, index: number) => {
        lines.push(
          `${index + 1}. ${step.tool?.name ?? "Unknown Tool"}`
        );
      });

      lines.push("");
    }

    // ---------- Result ----------
    if (report.interpreted?.summary) {
      lines.push("## Result");
      lines.push(report.interpreted.summary);
      lines.push("");
    }

    if (report.aiAssisted) {
      lines.push("_AI assisted intent resolution._");
    }

    if (report.lowConfidence) {
      lines.push("_Low confidence classification._");
    }

    return lines.join("\n");
  }
}
