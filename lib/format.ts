import type { RecoveryResult } from "./engine.ts";

export type OutputFormat = "text" | "json";

function maskPassword(value: string): string {
  if (value.length <= 2) {
    return "*".repeat(value.length);
  }
  return `${value[0]}${"*".repeat(value.length - 2)}${value[value.length - 1]}`;
}

export function formatText(result: RecoveryResult, reveal: boolean): string {
