#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { parseVaultEnvelope, runRecovery } from "../lib/engine.ts";
import type { VaultMode } from "../lib/engine.ts";
import { formatResult, parseOutputFormat } from "../lib/format.ts";

