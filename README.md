# Rivers Seas Oceans

![CI/CD](https://github.com/remnasa/riversseasoceans/actions/workflows/ci.yml/badge.svg)

Personal learning platform and portfolio at [riversseasoceans.org](https://riversseasoceans.org).

## Stack

- **Backend:** FastAPI + Uvicorn + SQLAlchemy + Alembic + PostgreSQL
- **Frontend:** React 19 + Vite + React Router + react-markdown
- **Infra:** DigitalOcean droplet, Nginx, Let's Encrypt SSL

## Architecture

```
Browser (HTTPS)
  ↓
Nginx (port 443, SSL)
  ├─ /api/     → unix:/run/uvicorn/uvicorn.sock → Uvicorn → FastAPI
  └─ /         → frontend/dist/ (React SPA)
```

## Local Development

**Prerequisites:** Python 3.11+, Node 24+

```bash
# Terminal 1 — backend
cd backend
uv sync                     # exact versions from uv.lock into .venv
uv run uvicorn app.main:app --reload --port 8000

# Terminal 2 — frontend
cd frontend
npm ci
npm run dev   # Vite on :5173, proxies /api → :8000
```

Open `http://localhost:5173` in your browser.

## Running Tests

```bash
# Backend
cd backend
uv run ruff check .
uv run mypy app tests alembic/env.py
uv run pytest

# Frontend
cd frontend
npm run lint
npm run typecheck
npm test              # Vitest component tests
npm run test:e2e      # Playwright browser + accessibility tests
                      # (first time: npx playwright install chromium)
```

### Changing backend dependencies

Dependencies live in `backend/pyproject.toml` and are locked in `backend/uv.lock`. The
server still installs with pip from `backend/requirements.txt`, which is exported from
the lock with hashes. After any change:

```bash
cd backend
uv add <package>            # or: uv add --dev <package>
uv export --frozen --no-dev --no-emit-project --format requirements-txt -o requirements.txt
```

Commit `pyproject.toml`, `uv.lock` and `requirements.txt` together. CI fails if they
disagree. Dependabot opens weekly update PRs that change only `pyproject.toml` and
`uv.lock`, so their export check fails: check out the Dependabot branch, run the
`uv export` line above, commit and push, and CI goes green.

## Database Migrations

```bash
cd backend
export DB_PASSWORD=your_password

# Apply all migrations
uv run alembic upgrade head

# Create a new migration after model changes
uv run alembic revision --autogenerate -m "description"
```

## CI/CD

On every pull request and every push to `main`, GitHub Actions runs:

1. **Test** — lock checks, `ruff check`, `mypy`, `pytest`, migrations up and down on a throwaway PostgreSQL, `pip-audit`
2. **Build** — `npm ci`, lint, type check, Vitest, `npm run build`, `npm audit` (Node 24)
3. **E2E** — Playwright browser and accessibility tests

Only a push to `main` then runs:

4. **Deploy** — SSH into the server, move to the tested commit, install deps, run migrations, rebuild frontend, restart Uvicorn, then check health for 30 seconds and roll back the code, packages and site if it fails

Manual deploy (if needed):

```bash
ssh remnasa@164.92.86.239
cd ~/riversseasoceans
git pull
source venv/bin/activate
pip install -r backend/requirements.txt
cd backend && alembic upgrade head
cd ~/riversseasoceans/frontend && npm ci && npm run build
sudo systemctl restart uvicorn
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/posts` | List published posts (newest first) |
| `GET` | `/api/posts/{slug}` | Get a single published post by slug |

## Project Structure

```
riversseasoceans/
├── .github/
│   ├── dependabot.yml         # Weekly update PRs (uv, npm, actions), 7-day cooldown
│   └── workflows/
│       └── ci.yml             # Test, build and e2e on every PR; deploy on push to main
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI app entry point
│   │   ├── config.py          # Settings via env vars (pydantic-settings)
│   │   ├── database.py        # SQLAlchemy async engine, URL built with URL.create
│   │   ├── routers/
│   │   │   ├── health.py      # GET /api/health
│   │   │   └── posts.py       # GET /api/posts, GET /api/posts/{slug}
│   │   ├── models/
│   │   │   └── post.py        # Post ORM model
│   │   └── schemas/
│   │       └── post.py        # PostResponse Pydantic schema
│   ├── tests/                 # pytest + pytest-asyncio, in-memory SQLite
│   ├── alembic/               # DB migrations
│   ├── alembic.ini
│   ├── pyproject.toml         # Dependencies, Ruff, mypy and pytest config
│   ├── uv.lock                # Exact versions of every package
│   └── requirements.txt       # Exported from uv.lock with hashes, for the server
└── frontend/
    ├── src/
    │   ├── main.tsx            # React entry point
    │   ├── App.tsx             # React Router: / /blog /blog/:slug
    │   ├── api/                # Typed fetch helpers and response types
    │   ├── pages/              # Home, BlogList, PostDetail (+ CSS Modules and Vitest tests)
    │   └── test/               # Vitest setup
    ├── e2e/                    # Playwright browser + axe accessibility tests
    ├── eslint.config.js        # ESLint with typescript-eslint
    └── vite.config.ts          # /api proxy → :8000 in dev
```
