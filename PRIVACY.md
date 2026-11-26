# Privacy, Resilience & Data Sovereignty Architecture

UHDG (Universal Health Data Gateway) is built on the premise that digital sovereignty and offline resilience should be **architectural defaults**, not buried settings.

## 1. Zero-Knowledge & BYOS (Bring Your Own Storage)
* **No Central Database:** UHDG operates as a stateless client-side application (PWA). We do not store, process, or see user health records on any central server.
* **User-Owned Infrastructure:** Users retain full custody of their data, choosing between local device storage (`IndexedDB`/File System) or their own encrypted personal cloud providers (Google Drive, OneDrive, iCloud) via OAuth/Passkeys.
* **Open, Human-Readable Formats:** All health summaries are exported in standard, non-proprietary formats (JSON / Markdown / PDF). Even without UHDG, the user's data remains completely readable and portable.

## 2. Offline-First & Air-Gap ("Flight Mode")
* **Zero-Network Resilience:** Designed to function seamlessly in offline environments (medical emergencies, remote areas, flights) or strict air-gapped setups (`?mode=airgap`), completely disabling external network calls.
* **No Passive Ambient Listening:** UHDG rejects continuous background audio capture. Any voice-to-text transcription is strictly push-to-talk and processed locally on-device.
