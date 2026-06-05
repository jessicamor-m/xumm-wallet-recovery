import type { RecoveryResult } from "./engine.ts";

export type OutputFormat = "text" | "json";

function maskPassword(value: string): string {
  if (value.length <= 2) {
