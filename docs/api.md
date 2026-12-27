# API overview

- `GET /api/health` — health check
- `POST /api/auth/demo` — create/retrieve local demo profile (only when DEMO_MODE=true)
- `POST /api/auth/telegram` — validate Telegram Mini App initData and sign in
- `GET /api/profile` — current player profile
- `GET /api/cases` — list available cases
- `GET /api/cases/{case_id}` — public case details (never includes solution)
- `POST /api/cases/{case_id}/start` — start/resume investigation
- `POST /api/cases/{case_id}/evidence/{evidence_id}` — collect evidence
- `POST /api/cases/{case_id}/submit` — submit culprit, motive, and evidence IDs

All game mutations require a bearer token returned by an auth endpoint.
