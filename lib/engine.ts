import { createCipheriv, createDecipheriv, createHash, pbkdf2Sync, randomBytes } from "node:crypto";

export type VaultMode = "restore" | "recover" | "export";

export interface VaultEnvelope {
  format: string;
  version: number;
  kdf: string;
  iterations: number;
  salt: string;
  iv: string;
  tag: string;
  ciphertext: string;
  hint: string;
  derivationPath: string;
  fingerprint: string;
}

export interface VaultPayload {
  label: string;
  network: string;
  address: string;
  derivationPath: string;
  fingerprint: string;
}

export interface RecoveryResult {
  mode: VaultMode;
  recovered: boolean;
  attempts: number;
  password?: string;
  payload?: VaultPayload;
  derivationPath?: string;
  fingerprint: string;
  message: string;
}

const FORMAT = "xumm-vault-v1";
const DEFAULT_ITERATIONS = 120000;
const DEFAULT_PATH = "m/44'/144'/0'/0/0";
const KEY_LENGTH = 32;
const IV_LENGTH = 12;

export function sha256Hex(input: string): string {
  return createHash("sha256").update(input, "utf8").digest("hex");
}

export function deriveKey(password: string, salt: string, iterations: number): Buffer {
  return pbkdf2Sync(password, Buffer.from(salt, "hex"), iterations, KEY_LENGTH, "sha256");
}

export function fingerprintFor(seed: string, derivationPath: string): string {
  return sha256Hex(`${seed}|${derivationPath}`).slice(0, 16);
}

export function normalizePath(path: string): string {
  const trimmed = path.trim();
  if (!/^m(\/\d+'?)+$/.test(trimmed)) {
    throw new Error(`invalid derivation path: ${path}`);
  }
  return trimmed;
}

export function createVault(
  password: string,
  payload: Omit<VaultPayload, "fingerprint">,
  options: { iterations?: number; salt?: string; iv?: string; hint?: string } = {},
): VaultEnvelope {
  const iterations = options.iterations ?? DEFAULT_ITERATIONS;
  const salt = options.salt ?? randomBytes(16).toString("hex");
  const iv = options.iv ?? randomBytes(IV_LENGTH).toString("hex");
  const derivationPath = normalizePath(payload.derivationPath || DEFAULT_PATH);
  const fingerprint = fingerprintFor(payload.address, derivationPath);
  const fullPayload: VaultPayload = { ...payload, derivationPath, fingerprint };
  const key = deriveKey(password, salt, iterations);
  const cipher = createCipheriv("aes-256-gcm", key, Buffer.from(iv, "hex"));
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(fullPayload), "utf8"),
    cipher.final(),
  ]).toString("hex");
  return {
    format: FORMAT,
    version: 1,
    kdf: "pbkdf2-sha256",
    iterations,
    salt,
    iv,
    tag: cipher.getAuthTag().toString("hex"),
    ciphertext,
    hint: options.hint ?? "",
    derivationPath,
    fingerprint,
  };
}

export function decryptVault(envelope: VaultEnvelope, password: string): VaultPayload | null {
  try {
    const key = deriveKey(password, envelope.salt, envelope.iterations);
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(envelope.iv, "hex"));
    decipher.setAuthTag(Buffer.from(envelope.tag, "hex"));
    const plaintext = Buffer.concat([
      decipher.update(Buffer.from(envelope.ciphertext, "hex")),
      decipher.final(),
    ]).toString("utf8");
    const parsed = JSON.parse(plaintext) as VaultPayload;
    if (parsed.fingerprint !== envelope.fingerprint) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function parseVaultEnvelope(raw: string): VaultEnvelope {
  const parsed = JSON.parse(raw) as Partial<VaultEnvelope>;
  const required: Array<keyof VaultEnvelope> = [
    "format",
    "version",
    "kdf",
    "iterations",
    "salt",
    "iv",
    "tag",
    "ciphertext",
    "hint",
    "derivationPath",
    "fingerprint",
  ];
  for (const field of required) {
    if (parsed[field] === undefined) {
      throw new Error(`vault envelope missing field: ${field}`);
    }
  }
  if (parsed.format !== FORMAT || parsed.version !== 1) {
    throw new Error(`unsupported vault format: ${String(parsed.format)} v${String(parsed.version)}`);
  }
  if (parsed.kdf !== "pbkdf2-sha256") {
    throw new Error(`unsupported kdf: ${String(parsed.kdf)}`);
  }
  if (typeof parsed.iterations !== "number" || parsed.iterations < 1000) {
    throw new Error("vault iterations must be at least 1000");
  }
  return parsed as VaultEnvelope;
}

export function restoreVault(envelope: VaultEnvelope, password: string): RecoveryResult {
  const payload = decryptVault(envelope, password);
  if (!payload) {
    return {
      mode: "restore",
      recovered: false,
      attempts: 1,
      fingerprint: envelope.fingerprint,
      message: "restore failed: password does not unlock this vault",
    };
  }
  return {
    mode: "restore",
    recovered: true,
    attempts: 1,
    password,
    payload,
    derivationPath: payload.derivationPath,
    fingerprint: payload.fingerprint,
    message: "vault restored",
  };
}

export function recoverPassword(envelope: VaultEnvelope, candidates: string[]): RecoveryResult {
  let attempts = 0;
  for (const candidate of candidates) {
    attempts += 1;
    const payload = decryptVault(envelope, candidate);
    if (payload) {
      return {
        mode: "recover",
        recovered: true,
        attempts,
        password: candidate,
        payload,
        derivationPath: payload.derivationPath,
        fingerprint: payload.fingerprint,
        message: `password recovered after ${attempts} attempt(s)`,
      };
    }
  }
  return {
    mode: "recover",
    recovered: false,
    attempts,
    fingerprint: envelope.fingerprint,
    message: `no candidate password unlocked the vault (${attempts} tried)`,
  };
}

export function exportDerivationPath(envelope: VaultEnvelope, password: string): RecoveryResult {
  const payload = decryptVault(envelope, password);
  if (!payload) {
    return {
      mode: "export",
      recovered: false,
      attempts: 1,
      fingerprint: envelope.fingerprint,
      message: "export failed: password does not unlock this vault",
    };
  }
  const derivationPath = normalizePath(payload.derivationPath || envelope.derivationPath);
  return {
    mode: "export",
    recovered: true,
    attempts: 1,
    password,
    payload,
    derivationPath,
    fingerprint: payload.fingerprint,
    message: `derivation path exported: ${derivationPath}`,
  };
}

export function runRecovery(
  mode: VaultMode,
  envelope: VaultEnvelope,
  password?: string,
  candidates: string[] = [],
): RecoveryResult {
  if (mode === "restore") {
    return restoreVault(envelope, password ?? "");
  }
  if (mode === "recover") {
    return recoverPassword(envelope, candidates);
  }
  return exportDerivationPath(envelope, password ?? "");
}
