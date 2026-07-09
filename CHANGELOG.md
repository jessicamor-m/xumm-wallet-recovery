# Changelog

## v1.0.0

- Added vault envelope parser with format and KDF validation.
- Added AES-256-GCM vault restore using PBKDF2-SHA256 key derivation.
- Added candidate password recovery with attempt counting.
- Added derivation-path export and fingerprint verification.
- Added text and JSON report formatting with password masking.
- Added positional CLI commands: restore, recover, export.
- Added unit tests for restore, recovery, export and formatting.
