# Archival Linguistics Portal — Phase 1 Scaffold

MERN-stack portal cataloguing archival linguistic materials. See
`linguistics_portal_datamodel_newdraft.html` (client brief) for the full data model,
page list, and phasing. This scaffold implements Phase 1 only.

## Structure

- `/server` — Express + Mongoose API
- `/client` — Vite + React frontend

## Setup

1. Start MongoDB locally:
   ```
   docker compose up -d
   ```
2. Server:
   ```
   cd server
   cp .env.example .env
   npm install
   npm run seed   # inserts sample archive/estate/collection/languages/entries/items + an admin user
   npm run dev
   ```
3. Client (separate terminal):
   ```
   cd client
   npm install
   npm run dev
   ```

The client dev server proxies `/api` requests to the Express server (see `client/vite.config.js`).

## Seeded admin login

- email: `admin@example.com`
- password: `admin1234`

## Notes

- Auth uses a JWT stored in an httpOnly cookie.
- `Tag`, `Person`, `Publication`, full location history, `Bookmark`, and `AuditLog` are
  deferred to Phase 2/3 per the brief and are not implemented here.
