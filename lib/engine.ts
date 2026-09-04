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
