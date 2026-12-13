# PLAN.md

Reference: https://bytebytego.com/courses/system-design-interview/design-a-url-shortener

- [x] **Task 1 (Backend Init):** Initialize Node.js TypeScript project in `/backend` with `fastify`, `@fastify/cors`, `better-sqlite3`, `nanoid`, `zod`, and dev dependencies `typescript`, `@types/node`, `@types/better-sqlite3`, `tsx`. Add a basic health check `GET /api/health` and verify it runs.
- [x] **Task 2 (Database):** Create `backend/src/db.ts` to initialize a local SQLite database (`links.db`) with a `links` table (`id` INTEGER PRIMARY KEY, `short_code` TEXT UNIQUE, `original_url` TEXT, `clicks` INTEGER DEFAULT 0, `created_at` TEXT).
- [x] **Task 3 (API Routes):** Build `POST /api/links` (validate URL with `zod`, generate a 6-char `nanoid`, insert into SQLite, return the created record) and `GET /api/links` (return all links ordered by newest first). Test both with `curl`.
- [x] **Task 4 (Redirect Route):** Build `GET /:code` in `/backend` to look up `short_code`, increment `clicks`, and issue a `302` redirect (or return `404` JSON if missing). Test with `curl -I`.
- [x] **Task 5 (Frontend Init):** Initialize a minimal Nuxt 3 project in `/frontend` with Tailwind CSS configured and verify the dev server starts on port 3000.
- [x] **Task 6 (Shortener UI):** Build the main page in `/frontend` with a URL input form that posts to `http://localhost:4000/api/links` and displays the resulting short link (`http://localhost:4000/:code`) with a Copy-to-Clipboard button.
- [x] **Task 7 (Links Dashboard):** Below the form, display a table of existing links fetched from `GET http://localhost:4000/api/links` showing the original URL, clickable short URL, and click count, refreshing automatically when a new link is created.
- [x] **Task 8 (Optional Polish):** Support custom short aliases and add `@fastify/rate-limit` to `POST /api/links`.
