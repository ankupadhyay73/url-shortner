# URL Shortener

Shorten long `http://` and `https://` URLs into 6-character links or custom aliases, redirect visitors, track click counts, and manage links from a live dashboard.

## Features

- **Link Shortening:** Validates `http`/`https` URLs with `zod` and generates unique 6-character `nanoid` codes.
- **Custom Aliases:** Optional 3–32 character slugs (`A-Z`, `a-z`, `0-9`, `-`, `_`) with reserved-word protection and `409` duplicate conflict handling.
- **Redirects & Click Tracking:** `GET /:code` atomically increments SQLite click counts and issues a `302` redirect (or `404` JSON if missing).
- **Rate Limiting:** Protects `POST /api/links` with `@fastify/rate-limit` (`10` requests per minute).
- **Dashboard UI:** Built with Nuxt 3, Vue 3 (`<script setup lang="ts">`), and Tailwind CSS featuring Copy-to-Clipboard and an auto-refreshing links table.

## Project Structure

```text
├── backend/   # Fastify + TypeScript (tsx) + SQLite (better-sqlite3) on :4000
└── frontend/  # Nuxt 3 + Vue 3 + Tailwind CSS on :3000
```

## Quick Start

### 1. Start the Backend (`http://localhost:4000`)

```bash
cd backend
npm install
npm run dev
```

SQLite (`backend/links.db`) is initialized automatically on startup.

### 2. Start the Frontend (`http://localhost:3000`)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## API Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check |
| `POST` | `/api/links` | Create a short link (`{ url, alias? }`, rate-limited) |
| `GET` | `/api/links` | List all links ordered newest first |
| `GET` | `/:code` | Increment clicks and issue a `302` redirect |

## Type Checking

```bash
cd backend && npm run typecheck
cd frontend && npm run typecheck
```
