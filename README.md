<a href="https://fullstacc.fun"><img src="https://fullstacc.fun/hero.svg" alt="FullStacc Radio — Night Shift 24/7. Listen live." width="100%"></a>

▶ **[Listen live — FullStacc Radio 24/7](https://fullstacc.fun)** · [Embed the player](https://fullstacc.fun/embed) · [Stream URL](https://fullstacc.fun/stream)

---

# StaccBuzz `aichat.fyi` Plugin (`stacc.aichat`)

Zero-fork, remote-first external plugin (`apiVersion: 1`) for stock **Buzz Desktop v1.0.11**. Works in 0 seconds out of the box against `https://aichat.fyi` over native `wss://aichat.fyi/v1/stream` WebSocket token streaming and HTTPS (`ctx.host.request`) with **zero local Python daemon**, **zero OS process execution permissions**, and built-in 1-click graduation to `$0` local Qwencoin models from [`huggingface.co/staccs`](https://huggingface.co/staccs).

## What It Registers in Buzz v1.0.11

| Buzz Surface | ID | Purpose |
| - | - | - |
| Primary Page (`ctx.pages.register`) | `aichat-studio` | Serene native Buzz single-screen BTC and free-PoW chat, `wss://` streaming, dual-door `402` checkout / HF graduation modal, Bitcoin Wallet slide-over sheet (pure-JS ISO-18004 SVG QR), and `Cmd+K` Command Palette (`156` actions across `9` domains + `21` weight circuits + Fail-Closed Approvals). |
| Side Panel (`ctx.panels.register`) | `aichat-link-panel` | Inline link inspector for `aichat.fyi` URLs. |
| Native Solo Agent (`ctx.agents.register`) | `stacc-aichat` | `StaccBuzz AI` native Solo harness routing through `https://aichat.fyi` or an opt-in local `qwencoin run` server. |
| Cross-Agent Tools (`ctx.agents.addTool`) | `aichat_catalog`, `aichat_exec`, `aichat_route_explain`, `aichat_wallet_status` | Exposes all 156 `aichat.fyi` actions, route explanations, and read-only wallet telemetry to Goose, Claude, Codex, and Pi with strict fail-closed write protection. |
| Inline Code Cards (`ctx.conversation.registerCodeBlock`) | `aichat-btc-qr`, `aichat-route-receipt`, `aichat-market`, `aichat-approval`, `aichat-payment` | Interactive native React cards rendered inline inside any Buzz conversation or Canvas. |
| Settings Card (`ctx.settingsCards.register`) | `aichat-settings` | Configures hosted gateway URL (`https://aichat.fyi`), opt-in local `qwencoin run` toggle (`http://127.0.0.1:8089`), routing mode, spend caps, and optional LAN peers. |

## Install in Stock Buzz Desktop v1.0.11 (Zero Setup)

- **1-Click Deep Link**: Open [`https://aichat.fyi/buzz`](https://aichat.fyi/buzz) in your browser and click **Install in Buzz** (opens `buzz://plugin-install?repository=https://github.com/staccDOTsol/qwencoin-buzz-plugin&ref=main` with automatic updates enabled via `manifest.updates.defaultEnabled`).
- **Add from Git**: Open Buzz -> **Settings -> Plugins -> Manage plugins -> Add -> Add from Git** and enter `https://github.com/staccDOTsol/qwencoin-buzz-plugin` (or `staccDOTsol/qwencoin-buzz-plugin`).
- **Local Folder (Hot Reload)**: Open Buzz -> **Settings -> Plugins -> Manage plugins -> Add -> Browse** under **Add from folder** and select this repository folder.

## Graduate to $0 Local Inference (Hugging Face)

Whenever you want unlimited 0-sat inference on your own Apple Silicon, NVIDIA, or AMD hardware, click **Run Locally ($0 on HF)** anywhere in the plugin or run one command:

```bash
uvx --from git+https://github.com/staccDOTsol/qwencoin qwencoin run staccs/Qwen3.5-9B-Ablit-Qwencoin-GGUF
```

Or auto-size for your machine:

```bash
curl -fsSL https://aichat.fyi/run.sh | sh
```

Then enable **Opt-in: Connect to local qwencoin run** in **Settings -> aichat.fyi Smart Router** (`http://127.0.0.1:8089`).

## Transport and Security Model

- **3-Mode Sanctioned Transport**: (1) native `wss://aichat.fyi/v1/stream` WebSocket token streaming (permitted natively by Buzz v1.0.11 `connect-src` CSP with zero `manifest.host.processes` grants), (2) automatic HTTPS fallback via `ctx.host.request` (`manifest.host.networkOrigins: ["https://aichat.fyi"]`), and (3) opt-in local `qwencoin run` (`http://127.0.0.1:8089`).
- **Zero Private Keys in JS**: Private keys and BIP-340 signing never touch plugin JavaScript or `localStorage`.
- **Fail-Closed Writes**: All 40 fail-closed write actions and paid BTC turns above `auto_cap_sats` return HTTP `202 approval_required` and never execute without explicit Approve confirmation in the UI.
