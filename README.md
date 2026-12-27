# SHADOW FILES — Telegram Detective Game

A runnable MVP starter for a Telegram Mini App detective game.

## Included
- FastAPI backend with SQLite for a zero-configuration local MVP
- Telegram Mini App `initData` validation
- Optional aiogram bot
- React + TypeScript + Vite frontend
- Server-side case progress and answer validation
- CASE #001: The Aurora Hotel Disappearance
- Ukrainian / English interface
- Demo mode for local testing without a Telegram bot

## Requirements
- Python 3.11+
- Node.js 20+
- (Optional) Docker + Docker Compose
- A Telegram bot token for Telegram integration

## 1. Configure backend

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
```

Open `.env` and set `BOT_TOKEN` and `BOT_USERNAME` after creating a bot with @BotFather.
Do not share your bot token or commit `.env` to Git.

For a local demo, leave `BOT_TOKEN` empty. The frontend will use demo login.

## 2. Run backend

From `backend/`:

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API docs: http://127.0.0.1:8000/docs

## 3. Run frontend

In another terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open the Vite URL shown in the terminal (usually http://localhost:5173).

## 4. Run the Telegram bot (optional)

With `BOT_TOKEN` configured, from `backend/` run:

```bash
python -m app.bot_runner
```

Set the Mini App URL in BotFather when the frontend is deployed over HTTPS.
For local Telegram testing, use a secure tunnel such as Cloudflare Tunnel or ngrok.
Set `WEBAPP_URL` in backend `.env`.

## 5. Docker (optional)

From the project root:

```bash
docker compose up --build
```

This starts the backend API with a persistent SQLite database volume. The frontend can still be run separately with `npm run dev`.

## Project structure

```text
shadow-files/
├── backend/
│   └── app/
│       ├── api/
│       ├── bot/
│       ├── game/
│       ├── seed/
│       ├── config.py
│       ├── database.py
│       └── main.py
├── frontend/
│   └── src/
├── docs/
└── docker-compose.yml
```

## Important production checklist
- Deploy backend and frontend to HTTPS hosting.
- Set a strong `APP_SECRET`.
- Set `DEMO_MODE=false`.
- Move to PostgreSQL and configure automated backups before scaling beyond the MVP.
- Configure Telegram BotFather Mini App URL.
- Add rate limiting, monitoring, privacy policy, terms, and abuse reporting.
- Review all story content and translations before public release.

This is a functional MVP foundation, not yet a production-hardened commercial service.
