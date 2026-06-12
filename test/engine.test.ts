import test from "node:test";
import assert from "node:assert/strict";
import {
  createVault,
  decryptVault,
  exportDerivationPath,
  parseVaultEnvelope,
  recoverPassword,
  restoreVault,
} from "../lib/engine.ts";
import { formatResult } from "../lib/format.ts";

const FIXED_SALT = "00112233445566778899aabbccddeeff";
