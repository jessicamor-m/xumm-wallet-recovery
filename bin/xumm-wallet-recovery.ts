#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { parseVaultEnvelope, runRecovery } from "../lib/engine.ts";
import type { VaultMode } from "../lib/engine.ts";
import { formatResult, parseOutputFormat } from "../lib/format.ts";

interface CliOptions {
  mode: VaultMode;
  vaultPath: string;
  password?: string;
  candidatesPath?: string;
  output?: string;
  format: "text" | "json";
  reveal: boolean;
}

const USAGE = [
  "Usage: xumm-wallet-recovery <restore|recover|export> <vault.json> [options]",
  "",
  "Options:",
  "  --password <value>        Password for restore or export",
  "  --candidates <file>       Newline-separated candidate passwords for recover",
  "  --format <text|json>      Output format (default: text)",
  "  --out <file>              Write report to a file instead of stdout",
  "  --reveal                  Show the recovered password unmasked",
  "",
  "Examples:",
  "  xumm-wallet-recovery restore vault.json --password 'my vault phrase'",
  "  xumm-wallet-recovery recover vault.json --candidates candidates.txt --reveal",
  "  xumm-wallet-recovery export vault.json --password 'my vault phrase' --format json",
].join("\n");

function parseArgs(argv: string[]): CliOptions {
  if (argv.length < 2) {
    throw new Error("missing command or vault path");
  }
  const mode = argv[0] as VaultMode;
  if (mode !== "restore" && mode !== "recover" && mode !== "export") {
    throw new Error(`unknown command: ${argv[0]}`);
  }
  const vaultPath = argv[1];
  const options: CliOptions = { mode, vaultPath, format: "text", reveal: false };
  for (let i = 2; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--password") {
      options.password = requireValue(argv, ++i, arg);
    } else if (arg === "--candidates") {
      options.candidatesPath = requireValue(argv, ++i, arg);
    } else if (arg === "--format") {
      options.format = parseOutputFormat(requireValue(argv, ++i, arg));
    } else if (arg === "--out") {
      options.output = requireValue(argv, ++i, arg);
    } else if (arg === "--reveal") {
      options.reveal = true;
    } else if (arg === "--help" || arg === "-h") {
      process.stdout.write(`${USAGE}\n`);
      process.exit(0);
    } else {
      throw new Error(`unknown option: ${arg}`);
    }
  }
  if ((mode === "restore" || mode === "export") && options.password === undefined) {
    throw new Error(`--password is required for ${mode}`);
  }
  if (mode === "recover" && options.candidatesPath === undefined) {
    throw new Error("--candidates is required for recover");
  }
  return options;
}

function requireValue(argv: string[], index: number, flag: string): string {
  const value = argv[index];
  if (value === undefined || value.startsWith("--")) {
    throw new Error(`missing value for ${flag}`);
  }
  return value;
}

function readCandidates(filePath: string): string[] {
  return readFileSync(filePath, "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function main(): number {
  let options: CliOptions;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`error: ${(error as Error).message}\n\n${USAGE}\n`);
    return 2;
  }

  let envelope;
  try {
    envelope = parseVaultEnvelope(readFileSync(options.vaultPath, "utf8"));
  } catch (error) {
    process.stderr.write(`error: cannot read vault: ${(error as Error).message}\n`);
    return 1;
  }

  const candidates = options.candidatesPath ? readCandidates(options.candidatesPath) : [];
  const result = runRecovery(options.mode, envelope, options.password, candidates);
  const report = formatResult(result, options.format, options.reveal);

  if (options.output) {
    writeFileSync(options.output, report, "utf8");
  } else {
    process.stdout.write(report);
  }
  return result.recovered ? 0 : 1;
}

process.exitCode = main();
