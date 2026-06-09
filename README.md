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

