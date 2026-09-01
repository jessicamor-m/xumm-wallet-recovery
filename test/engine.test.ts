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
      label: "primary",
      network: "mainnet",
      address: "rExampleVaultAddress",
      derivationPath: "m/44'/144'/0'/0/0",
    },
    { iterations: 1000, salt: FIXED_SALT, iv: FIXED_IV, hint: "four words" },
  );
}

test("restores a vault with the right password and rejects a wrong one", () => {
  const envelope = buildVault();
  const roundTrip = parseVaultEnvelope(JSON.stringify(envelope));

  const ok = restoreVault(roundTrip, "correct horse battery staple");
  assert.equal(ok.recovered, true);
  assert.equal(ok.payload?.address, "rExampleVaultAddress");
  assert.equal(ok.derivationPath, "m/44'/144'/0'/0/0");

  const bad = restoreVault(roundTrip, "wrong phrase entirely");
  assert.equal(bad.recovered, false);
  assert.equal(bad.payload, undefined);
  assert.equal(decryptVault(roundTrip, "wrong phrase entirely"), null);
});

test("recovers a password from candidates and exports the derivation path", () => {
  const envelope = buildVault();
  const recovery = recoverPassword(envelope, [
    "alpha beta",
    "correct horse battery staple",
    "gamma delta",
  ]);
  assert.equal(recovery.recovered, true);
  assert.equal(recovery.attempts, 2);
  assert.equal(recovery.password, "correct horse battery staple");

  const exported = exportDerivationPath(envelope, "correct horse battery staple");
  assert.equal(exported.recovered, true);
  assert.equal(exported.derivationPath, "m/44'/144'/0'/0/0");
  assert.equal(exported.fingerprint, envelope.fingerprint);

  const masked = formatResult(exported, "text", false);
  assert.match(masked, /derivation-path: m\/44'\/144'\/0'\/0\/0/);
  assert.doesNotMatch(masked, /correct horse battery staple/);
});
