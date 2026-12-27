<<<<<<< HEAD
# WatchNepal

Website reliability and security monitoring platform built to detect downtime, degradation, and tampering—starting with free status monitoring for major Nepali services.

## Overview

WatchNepal monitors target URLs, classifies responses into healthy, warning, or problem states, and tracks session incidents in a lightweight web dashboard. The current integrated build pairs a standalone `frontend/index.html` dashboard with a FastAPI backend (`backend/main.py`) and an adapter layer (`backend/api_adapter.py`) that routes `/api/*` calls to `backend.services.monitoring.check_website`.

### What the Current Integration Covers
* **Live batch checks:** Submit one or more URLs via `POST /api/check` with optional `watch_content` toggling.
* **Status & error classification:** Normalizes responses into `ok`, `status_code`, `response_ms`, and `issues`, grouping errors into `http_error`, `dns_error`, `connection_refused`, `timeout`, `ssl_expiring`, and `check_error`.
* **Session incident log & auto-monitoring:** Tracks state transitions (`Healthy` ↔ `Problem`/`Warning`), summary cards, and configurable polling intervals (15s, 30s, 60s, 300s).
* **CORS & session support:** Configures `CORSMiddleware` alongside `SessionMiddleware` in `backend/main.py`.

### Planned / Experimental Capabilities (Deck & v2 Engine)
* **v2 monitoring engine (`checker.py`):** Includes retries before confirming failures, TLS certificate expiry checks, HTML defacement pattern matching, baseline snapshots (`content_hash`, `<title>`, script hosts, DNS IPs), confidence levels, and a `demo()` flow for `http://localhost:9000/`.
* **Placeholder / unimplemented endpoints:** `/api/baseline/reset` currently returns a placeholder reset response, and `/api/stress` and `/api/ddos` return `501 Not Implemented`.
* **Broader roadmap:** Multi-region probes, Playwright flow checks, Telegram/email alerts (SMS/Viber planned), status pages, PDF downtime reports, PostgreSQL/Supabase + Redis persistence, and future paid plans.

## Project Structure

```text
WatchNepal/
├── backend/
│   ├── main.py              # FastAPI app, middleware (CORS, Session), router mounts
│   ├── api_adapter.py       # /api/check, /api/baseline/reset, /api/stress, /api/ddos
│   └── domains/             # Domain routes and monitoring services (check_website)
├── frontend/
│   └── index.html           # Dashboard UI (configured for [http://127.0.0.1:8000](http://127.0.0.1:8000))
└── checker.py               # Standalone v2 monitoring & tamper-detection reference engine
=======
# WatchNepal
A watchMan for websites that monitors websites every few seconds and provide reliable alerts.
>>>>>>> origin/feature-2
