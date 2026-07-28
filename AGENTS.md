# Skjalvís

Skjalvís is a minimal Node.js/Express web app: an AI document reader for Icelandic. The backend proxies requests to the Anthropic Claude API; the frontend is a single static page (`public/index.html`, Tailwind via CDN, vanilla JS).

## Cursor Cloud specific instructions

- Single service only. Run it with `npm start` (`node server.js`); it serves the static frontend and the `POST /ask` (text) and `POST /ask-image` (vision) endpoints on `PORT` (defaults to `3000`). There is no separate dev/watch script — restart the process after editing `server.js`.
- No lint, test, or build tooling is configured (no scripts, no bundler). The frontend needs no build step.
- Requires the `CLAUDE_KEY` env var (Anthropic API key). The server still starts without it (logs `⚠️ CLAUDE_KEY vantar`), but `/ask` and `/ask-image` return `{"answer":"Villa"}` ("Error") because the upstream call is unauthorized. Set `CLAUDE_KEY` to get real AI answers. Outbound access to `api.anthropic.com` works from this environment.
- The frontend serves `public/index.html`. The root-level `index.html` is unused/legacy.
- `node_modules` is committed to the repo. Running `npm install` regenerates `package-lock.json` and modifies many `node_modules` files (the committed tree lacks `@anthropic-ai/sdk`, which `server.js` does not actually use — it calls the REST API via `fetch`). Avoid committing those churn changes.
