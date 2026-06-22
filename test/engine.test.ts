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
const FIXED_IV = "aabbccddeeff001122334455";

function buildVault() {
  return createVault(
    "correct horse battery staple",
    {
