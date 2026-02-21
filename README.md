# Contributing to Stellar Fee Tracker UI

Thank you for contributing! This guide gets you from zero to a fully running local stack in minutes.

---

## Prerequisites

| Tool | Version | Install |
|---|---|---|
| Rust toolchain | stable ≥ 1.75 | https://rustup.rs |
| Node.js | ≥ 20 | https://nodejs.org |
| Git | any recent | https://git-scm.com |
| Docker Desktop | ≥ 4.x | https://www.docker.com/products/docker-desktop *(Option A only)* |

---

## Directory layout

Both repos must be cloned as **siblings** under the same parent directory. The `docker-compose.yml` relies on this layout:

```
parent-directory/
├── stellar-fee-tracker/       ← Rust backend
└── stellar-fee-tracker-ui/    ← This repo (Next.js frontend)
```

---

## Option A — Run with Docker (easiest, single command)

```bash
# 1. Clone both repos as siblings
git clone https://github.com/your-org/stellar-fee-tracker
git clone https://github.com/your-org/stellar-fee-tracker-ui

# 2. Start the full stack
cd stellar-fee-tracker-ui
docker compose up --build

# 3. Open http://localhost:3000
# The dashboard shows live fee data within ~30 seconds (first poll cycle)
```

To stop:
```bash
docker compose down
```

---

## Option B — Run manually (faster iteration)

Open two terminal windows.

**Terminal 1 — Rust backend:**
```bash
cd stellar-fee-tracker
cp .env.example .env
# Defaults are fine for local dev — edit if needed
cargo run
```

You should see:
```
INFO stellar_fee_tracker: Configuration loaded
INFO stellar_fee_tracker: API server listening on 0.0.0.0:8080
INFO stellar_fee_tracker: Fee polling started (interval: 30s)
INFO stellar_fee_tracker: Polled fee stats — base: 100, min: 100, max: ...
```

**Terminal 2 — Next.js frontend:**
```bash
cd stellar-fee-tracker-ui
cp .env.local.example .env.local
# NEXT_PUBLIC_API_URL=/api  ← leave as-is to use the Next.js proxy
npm install
npm run dev
```

Open http://localhost:3000.

---

## Verify the connection

```bash
# Backend health
curl http://localhost:8080/health
# Expected: ok

# Frontend proxy (routes through Next.js to the backend)
curl http://localhost:3000/api/fees/current
# Expected: {"base_fee":"100","min_fee":"100","max_fee":"...","avg_fee":"..."}
```

---

## How the proxy works

In local development, the browser calls `/api/fees/current` on the **same origin** (`localhost:3000`). Next.js intercepts the request and proxies it server-side to `http://localhost:8080/fees/current`. The browser never makes a cross-origin request, so CORS is not an issue.

This is configured in `next.config.ts`. The `BACKEND_URL` env var controls where Next.js forwards the request — it is **never** sent to the browser.

```
Browser → localhost:3000/api/fees/current
            ↓ (Next.js proxy, server-side)
         localhost:8080/fees/current
```

---

## Troubleshooting

| Problem | Likely cause | Fix |
|---|---|---|
| Dashboard shows no data | Backend not running | Start backend first (`cargo run`) |
| "Failed to load fee data" toast | Wrong `BACKEND_URL` | Set `BACKEND_URL=http://localhost:8080` in `.env.local` |
| CORS errors in browser console | Using direct URL without proxy | Set `NEXT_PUBLIC_API_URL=/api` (use the proxy) |
| `cargo run` exits immediately | Missing env vars | Copy `.env.example` to `.env` |
| Port 8080 already in use | Another process | `lsof -ti:8080 \| xargs kill` |
| Port 3000 already in use | Another process | `lsof -ti:3000 \| xargs kill` |
| Docker build fails | Missing sibling directory | Check both repos are cloned as siblings |

---

## Running tests

**Backend:**
```bash
cd stellar-fee-tracker
cargo test
cargo clippy -- -D warnings
```

**Frontend:**
```bash
cd stellar-fee-tracker-ui
npm run test        # unit tests
npm run lint        # ESLint
```

---

## Making a PR

1. Fork the relevant repo and create a branch from `main`
2. Implement your changes following the issue spec
3. Ensure all tests pass and clippy/lint is clean
4. Open a PR with `Closes #<issue-number>` in the description
5. Assign yourself to the issue before starting work

Issues are structured with explicit dependency chains — check the issue's **Depends on** section before starting to avoid blocking conflicts.