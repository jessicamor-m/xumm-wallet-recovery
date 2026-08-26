import type { RecoveryResult } from "./engine.ts";

export type OutputFormat = "text" | "json";

function maskPassword(value: string): string {
  if (value.length <= 2) {
    return "*".repeat(value.length);
  }
  return `${value[0]}${"*".repeat(value.length - 2)}${value[value.length - 1]}`;
}

export function formatText(result: RecoveryResult, reveal: boolean): string {
  const lines: string[] = [];
  lines.push(`mode: ${result.mode}`);
  lines.push(`status: ${result.recovered ? "recovered" : "failed"}`);
  lines.push(`attempts: ${result.attempts}`);
  lines.push(`fingerprint: ${result.fingerprint}`);
  if (result.derivationPath) {
    lines.push(`derivation-path: ${result.derivationPath}`);
  }
  if (result.password !== undefined) {
    lines.push(`password: ${reveal ? result.password : maskPassword(result.password)}`);
  }
  if (result.payload) {
    lines.push(`label: ${result.payload.label}`);
    lines.push(`network: ${result.payload.network}`);
    lines.push(`address: ${result.payload.address}`);
  }
  lines.push(`message: ${result.message}`);
  return `${lines.join("\n")}\n`;
}

export function formatJson(result: RecoveryResult, reveal: boolean): string {
  const safe: RecoveryResult = { ...result };
  if (!reveal && safe.password !== undefined) {
    safe.password = maskPassword(safe.password);
  }
  return `${JSON.stringify(safe, null, 2)}\n`;
}

export function formatResult(result: RecoveryResult, format: OutputFormat, reveal: boolean): string {
  if (format === "json") {
    return formatJson(result, reveal);
  }
  return formatText(result, reveal);
}

export function parseOutputFormat(value: string | undefined): OutputFormat {
  if (value === undefined || value === "" || value === "text") {
    return "text";
  }
  if (value === "json") {
    return "json";
  }
  throw new Error(`unsupported output format: ${value}`);
}
