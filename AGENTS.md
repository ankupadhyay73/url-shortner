# AGENTS.md

## Architecture
- `/backend`: Node.js + Fastify + TypeScript (`tsx`) + SQLite (`better-sqlite3`), running on `http://localhost:4000`.
- `/frontend`: Nuxt 3 + Vue 3 (`<script setup lang="ts">`) + Tailwind CSS, running on `http://localhost:3000`.

## Coding Standards
- Strict TypeScript everywhere; never use `any`.
- Keep `/backend` lean and modular (separate route handlers from DB queries). Do NOT add heavy ORMs or frameworks unless asked.
- In `/frontend`, use Vue 3 Composition API (`<script setup lang="ts">`) and Nuxt's `$fetch` or `useFetch`.
- Enable `@fastify/cors` in `/backend` to allow requests from `http://localhost:3000`.

## Routing Rules
- API routes must start with `/api` (`POST /api/links`, `GET /api/links`, `GET /api/health`).
- Redirect route must be at the root of the backend (`GET /:code`), returning a `302` redirect and incrementing the `clicks` count in SQLite.

## Workflow & Verification Rules
- Execute ONLY ONE task from `PLAN.md` per prompt.
- After each task, verify your work (run `npx tsc --noEmit`, start the server, or test endpoints with `curl`) before finishing.
- Never install unapproved packages without asking first.
- Never use local user credentials, personal git configs, SSH keys, auth tokens, or private/authenticated registries for fetching packages or accessing repositories in this project; use only public unauthenticated sources (e.g., public `https://registry.npmjs.org`) and isolated project-local configuration.

## System Design Reference
- Reference: https://bytebytego.com/courses/system-design-interview/design-a-url-shortener
