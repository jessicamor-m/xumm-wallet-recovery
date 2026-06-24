import { createCipheriv, createDecipheriv, createHash, pbkdf2Sync, randomBytes } from "node:crypto";

export type VaultMode = "restore" | "recover" | "export";

export interface VaultEnvelope {
  format: string;
