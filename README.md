# VibeCard

A responsive birthday card gallery and editor built with React, Vite, and Express.

## Run locally

1. Install Node.js 18 or newer.
2. Run `npm install`.
3. Run `npm start` to launch the Express API on port 3001 and Vite on port 5173.
4. Open `http://localhost:5173`.

Use `npm run build` to create a production bundle. Start the API with `npm run server`; it serves `dist` when a production build exists. The app uses a Vite proxy for `/api` requests in development.

## Features

- Filterable, searchable birthday templates and milestone age chips.
- Live editor with editable text, typography, card colors, sticker toggle, photo upload, browser print-to-PDF, and design saving.
- Prompt-based card concepts through `POST /api/ai/generate`.
- Shareable card slugs, public card view, and RSVP storage.
- Express REST routes for templates, saved designs, concepts, share links, and RSVPs.

Saved data is stored in `data/store.json`, created on first API write. Set `VIBECARD_DATA_DIR` to a writable persistent directory when deploying so shared cards and RSVPs survive restarts. AI concepts are generated locally from the supplied prompt details; connect a model provider in `server/index.js` to replace the starter concept generator. Email sign-in is represented by a UI placeholder; add an identity provider before using it for accounts.
