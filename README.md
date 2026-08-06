# Xumm Wallet Vault Recovery

Offline-first command line utility for restoring an Xumm wallet vault file, testing candidate passwords against it, and exporting the stored derivation path. Everything runs locally with Node.js builtins: no network calls, no telemetry, and no third-party packages.

The tool reads a JSON vault envelope encrypted with AES-256-GCM using a PBKDF2-SHA256 derived key. It supports three positional commands: `restore`, `recover`, and `export`. Reports can be printed as text or JSON, with the recovered password masked unless `--reveal` is passed.

## Download

| OS | Package | Download |
| --- | --- | --- |
| Windows | zip | [Download](../../releases/latest/download/xumm-wallet-win-x64.zip) |
| macOS | zip | [Download](../../releases/latest/download/xumm-wallet-macos-universal.zip) |
| Linux | tar.gz | [Download](../../releases/latest/download/xumm-wallet-linux-x86_64.tar.gz) |

Runs on Windows x64, macOS Universal, and Linux x86_64.

## What's New

<img src="screenshots/xumm-wallet-windows-77c1ce.png" width="730" alt="Xumm Wallet Vault Recovery terminal session">

| Linux | macOS |
| --- | --- |
| <img src="screenshots/xumm-wallet-linux-c20363.webp" width="250" alt="Xumm Wallet Vault Recovery Linux"> | <img src="screenshots/xumm-wallet-macos-de438d.webp" width="250" alt="Xumm Wallet Vault Recovery macOS"> |

Version 1.0.0 introduces deterministic vault envelope parsing, password candidate recovery, derivation-path export, and masked or revealed report output.

## Output

![Xumm Wallet Vault Recovery result view](screenshots/xumm-wallet-view1-7f0116.jpg)

A successful run reports the mode, attempt count, fingerprint, derivation path, and wallet label. Failed runs explain why the vault could not be unlocked and exit with a non-zero status.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for the full release history.

## Source Layout

```text
xumm-wallet-recovery/
  package.json                 manifest and scripts
  tsconfig.json                strict TypeScript configuration
  bin/xumm-wallet-recovery.ts  positional CLI entry point
  lib/engine.ts                vault restore, recovery and export logic
  lib/format.ts                text and JSON report formatting
  test/engine.test.ts          unit tests for engine behavior
```

Run the test suite with `node --test` after compiling, or use the package script `node --experimental-strip-types --test`. Syntax-check the entry point with `node --experimental-strip-types --check bin/xumm-wallet-recovery.ts`.

## License

MIT. See [LICENSE](LICENSE).
