// ============================================
// Akira Core response formatter
// Converts raw Akira Core /chat JSON into clean
// Markdown for ChatMessage.tsx
// ============================================

interface ToolInfo {
  name?: string;
  category?: string;
  endpoint?: string;
  [key: string]: unknown;
}

interface PlanStep {
  stepId?: string;
  tool?: ToolInfo;
  params?: Record<string, unknown>;
  reason?: string;
}

interface Plan {
  planId?: string;
  steps?: PlanStep[];
  strategy?: string;
}

interface Intent {
  rawText?: string;
  confidence?: number;
  extractedParams?: {
    domains?: string[];
    ips?: string[];
    urls?: string[];
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

interface RawStepResult {
  stepId?: string;
  tool?: string;
  success?: boolean;
  httpStatus?: number;
  durationMs?: number;
  attempts?: number;
  data?: unknown;
  error?: string;
}

interface Interpreted {
  summary?: string;
  raw?: RawStepResult[];
  usedAI?: boolean;
}

export interface AkiraCoreResponse {
  intent?: Intent;
  plan?: Plan;
  interpreted?: Interpreted;
  aiAssisted?: boolean;
  lowConfidence?: boolean;
  error?: string;
  message?: string;
  [key: string]: unknown;
}

// ---------- helpers ----------

function truncate(str: string, max = 2500): string {
  if (!str) return "";
  if (str.length <= max) return str;
  return str.slice(0, max) + `\n... (truncated, ${str.length - max} more chars)`;
}

function fmtSeconds(value: unknown): string {
  const n = typeof value === "number" ? value : Number(value);
  if (Number.isNaN(n)) return "-";
  return `${n.toFixed(2)}s`;
}

function fmtMs(ms: unknown): string {
  const n = typeof ms === "number" ? ms : Number(ms);
  if (Number.isNaN(n)) return "-";
  return `${(n / 1000).toFixed(2)}s`;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function getTarget(data: AkiraCoreResponse): string {
  const params = data.intent?.extractedParams;
  if (params?.domains?.length) return params.domains[0];
  if (params?.ips?.length) return params.ips[0];
  if (params?.urls?.length) return params.urls[0];

  const firstStepParams = data.plan?.steps?.[0]?.params;
  if (isRecord(firstStepParams) && typeof firstStepParams.target === "string") {
    return firstStepParams.target;
  }
  return "unknown target";
}

// ---------- specialized renderer for HexStrike "scan_results" shape ----------

interface ToolsExecutedEntry {
  tool?: string;
  status?: string;
  success?: boolean;
  execution_time?: number;
  stdout?: string;
  stderr?: string;
  vulnerabilities_found?: number;
}

function formatScanResults(scanResults: Record<string, unknown>): string {
  const lines: string[] = [];

  const summary = scanResults.execution_summary as Record<string, unknown> | undefined;
  const profile = scanResults.target_profile as Record<string, unknown> | undefined;
  const toolsExecuted = scanResults.tools_executed as ToolsExecutedEntry[] | undefined;
  const totalVulns = scanResults.total_vulnerabilities;
  const combinedOutput = scanResults.combined_output;

  if (summary) {
    lines.push(
      `**Tools:** ${summary.successful_tools ?? 0}/${summary.total_tools ?? 0} succeeded ` +
      `(${summary.success_rate ?? 0}%) — total time ${fmtSeconds(summary.total_execution_time)}`
    );
  }

  if (profile) {
    const bits: string[] = [];
    if (profile.risk_level) bits.push(`**Risk:** ${profile.risk_level}`);
    if (typeof profile.attack_surface_score === "number") {
      bits.push(`**Attack surface score:** ${profile.attack_surface_score}`);
    }
    if (Array.isArray(profile.ip_addresses) && profile.ip_addresses.length) {
      bits.push(`**IPs:** ${(profile.ip_addresses as string[]).join(", ")}`);
    }
    if (bits.length) lines.push(bits.join(" · "));
  }

  if (typeof totalVulns === "number") {
    lines.push(`**Vulnerabilities found:** ${totalVulns}`);
  }

  if (Array.isArray(toolsExecuted) && toolsExecuted.length) {
    lines.push("");
    lines.push("| Tool | Status | Time | Vulns |");
    lines.push("|---|---|---|---|");
    for (const t of toolsExecuted) {
      const ok = t.success ? "✅" : "❌";
      lines.push(
        `| ${t.tool ?? "-"} | ${ok} ${t.status ?? ""} | ${fmtSeconds(t.execution_time)} | ${t.vulnerabilities_found ?? 0} |`
      );
    }

    const failed = toolsExecuted.filter((t) => !t.success && t.stderr);
    if (failed.length) {
      lines.push("");
      lines.push("**Errors:**");
      for (const t of failed) {
        lines.push(`- \`${t.tool}\`: ${String(t.stderr).trim().split("\n")[0]}`);
      }
    }
  }

  if (typeof combinedOutput === "string" && combinedOutput.trim()) {
    lines.push("");
    lines.push("**Terminal output:**");
    lines.push("```");
    lines.push(truncate(combinedOutput.trim()));
    lines.push("```");
  }

  return lines.join("\n");
}

// ---------- generic fallback for unknown tool data shapes ----------

function formatGenericToolData(data: unknown): string {
  if (data === null || data === undefined) return "_No data returned._";

  if (typeof data === "string") {
    return "```\n" + truncate(data) + "\n```";
  }

  if (!isRecord(data)) {
    return "```\n" + truncate(JSON.stringify(data, null, 2)) + "\n```";
  }

  const outputFields = ["combined_output", "output", "stdout", "result", "results"];
  for (const field of outputFields) {
    const val = data[field];
    if (typeof val === "string" && val.trim()) {
      return "```\n" + truncate(val.trim()) + "\n```";
    }
  }

  const lines: string[] = [];
  const primitiveEntries = Object.entries(data).filter(
    ([, v]) => typeof v === "string" || typeof v === "number" || typeof v === "boolean"
  );
  if (primitiveEntries.length) {
    lines.push("| Field | Value |");
    lines.push("|---|---|");
    for (const [k, v] of primitiveEntries) {
      lines.push(`| ${k} | ${String(v)} |`);
    }
  } else {
    lines.push("```json");
    lines.push(truncate(JSON.stringify(data, null, 2)));
    lines.push("```");
  }
  return lines.join("\n");
}

// ---------- findings / vulnerabilities renderer ----------

function severityEmoji(sev: unknown): string {
  const s = String(sev ?? "").toLowerCase();
  if (s.includes("crit")) return "🔴";
  if (s.includes("high")) return "🟠";
  if (s.includes("med")) return "🟡";
  if (s.includes("low")) return "🔵";
  if (s.includes("info")) return "⚪";
  return "•";
}

function formatFindings(findings: unknown[]): string {
  const lines: string[] = [];
  lines.push("");
  lines.push(`### 🎯 Findings (${findings.length})`);
  lines.push("");
  lines.push("| | Type | Severity | Location |");
  lines.push("|---|---|---|---|");

  for (const f of findings) {
    if (!isRecord(f)) continue;
    const type = f.vulnerability_type ?? f.type ?? f.name ?? "unknown";
    const severity = f.severity ?? f.risk ?? "-";
    const location = f.url ?? f.endpoint ?? f.parameter ?? f.location ?? "-";
    lines.push(`| ${severityEmoji(severity)} | ${type} | ${severity} | \`${location}\` |`);
  }

  for (const f of findings) {
    if (!isRecord(f)) continue;
    const detail = f.description ?? f.evidence ?? f.detail;
    if (typeof detail === "string" && detail.trim()) {
      lines.push("");
      lines.push(`**${f.vulnerability_type ?? f.type ?? "Finding"}:** ${truncate(detail as string, 400)}`);
    }
  }

  return lines.join("\n");
}

function findVulnerabilityCount(obj: Record<string, unknown>): number | null {
  for (const key of ["total_vulnerabilities", "vulnerabilities_found", "vuln_count", "findings_count"]) {
    const v = obj[key];
    if (typeof v === "number") return v;
  }
  return null;
}

function findFindingsArray(obj: Record<string, unknown>): unknown[] | null {
  for (const key of ["vulnerabilities", "findings", "results", "issues"]) {
    const v = obj[key];
    if (Array.isArray(v) && v.length) return v;
  }
  return null;
}

function formatWorkflow(workflow: Record<string, unknown>): string {
  const lines: string[] = [];

  const vulnCount = findVulnerabilityCount(workflow);
  const findings = findFindingsArray(workflow);

  if (vulnCount !== null) {
    const badge = vulnCount > 0
      ? `⚠️ **${vulnCount} vulnerability${vulnCount === 1 ? "" : "ies"} found**`
      : `✅ **No vulnerabilities found**`;
    lines.push(badge);
  }

  if (findings) {
    lines.push(formatFindings(findings));
  }

  if (typeof workflow.priority_score === "number") {
    lines.push("");
    lines.push(`**Priority score:** ${workflow.priority_score}`);
  }
  if (typeof workflow.estimated_time === "number") {
    lines.push(`**Estimated scan time:** ${fmtSeconds(workflow.estimated_time)}`);
  }

  const tests = workflow.vulnerability_tests;
  if (Array.isArray(tests) && tests.length) {
    lines.push("");
    lines.push("### 🧪 Planned Vulnerability Tests");
    for (const t of tests as Record<string, unknown>[]) {
      lines.push("");
      lines.push(`**${String(t.vulnerability_type ?? "unknown").toUpperCase()}** — priority ${t.priority ?? "-"}, ~${fmtSeconds(t.estimated_time)}`);
      if (Array.isArray(t.tools) && t.tools.length) {
        lines.push(`- Tools: ${(t.tools as string[]).join(", ")}`);
      }
      if (Array.isArray(t.test_scenarios)) {
        for (const s of t.test_scenarios as Record<string, unknown>[]) {
          if (Array.isArray(s.payloads) && s.payloads.length) {
            lines.push(`- _${s.name}_: \`${(s.payloads as string[])[0]}\``);
          }
        }
      }
    }
  }

  if (vulnCount === null && !findings && !(Array.isArray(tests) && tests.length)) {
    lines.push("_No structured findings or test plan in this response._");
  }

  return lines.join("\n");
}

function formatStepData(_toolName: string | undefined, data: unknown): string {
  if (isRecord(data) && isRecord(data.scan_results)) {
    return formatScanResults(data.scan_results as Record<string, unknown>);
  }
  if (isRecord(data) && isRecord(data.workflow)) {
    return formatWorkflow(data.workflow as Record<string, unknown>);
  }
  if (isRecord(data) && (findVulnerabilityCount(data) !== null || findFindingsArray(data))) {
    return formatWorkflow(data);
  }
  return formatGenericToolData(data);
}

// ---------- main formatter ----------

export class AkiraFormatter {
  static format(raw: unknown): string {
    if (!isRecord(raw)) {
      return "⚠️ Akira Core returned an unexpected response format.";
    }
    const data = raw as AkiraCoreResponse;

    if (data.error) {
      return `⚠️ **Akira Core Error**\n\n${data.error}`;
    }

    const lines: string[] = [];
    const target = getTarget(data);

    lines.push(`## 🧠 Akira Report`);
    lines.push(`**Target:** \`${target}\``);

    if (data.plan?.planId) {
      lines.push(`**Plan ID:** \`${data.plan.planId}\``);
    }
    if (typeof data.intent?.confidence === "number") {
      lines.push(`**Confidence:** ${(data.intent.confidence * 100).toFixed(0)}%`);
    }
    if (data.lowConfidence) {
      lines.push(`> ⚠️ Low confidence intent match — results may be off-target.`);
    }

    const steps = data.plan?.steps ?? [];
    if (steps.length) {
      lines.push("");
      lines.push("### 📋 Execution Plan");
      steps.forEach((step, i) => {
        const name = step.tool?.name ?? "unknown-tool";
        const category = step.tool?.category ? ` (${step.tool.category})` : "";
        lines.push(`${i + 1}. **${name}**${category}`);
        if (step.reason) lines.push(`   - _${step.reason}_`);
      });
    }

    const results = data.interpreted?.raw ?? [];
    if (results.length) {
      lines.push("");
      lines.push("### 📊 Results");
      for (const step of results) {
        const statusEmoji = step.success ? "✅" : "❌";
        const dur = fmtMs(step.durationMs);
        const attempts = step.attempts ? ` · ${step.attempts} attempt${step.attempts > 1 ? "s" : ""}` : "";
        lines.push("");
        lines.push(`#### ${statusEmoji} ${step.tool ?? "tool"} — ${dur}${attempts}`);

        if (step.error) {
          lines.push(`\`\`\`\n${truncate(step.error)}\n\`\`\``);
          continue;
        }

        lines.push(formatStepData(step.tool, step.data));
      }
    } else if (data.interpreted?.summary) {
      lines.push("");
      lines.push("### 📝 Summary");
      lines.push(truncate(data.interpreted.summary, 1500));
    }

    if (data.aiAssisted) {
      lines.push("");
      lines.push("_This plan was AI-assisted._");
    }

    return lines.join("\n");
  }
}
