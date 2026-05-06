# BigBasket-Style Telegram Mini App

Mock-first Telegram Mini App + Bot + Fastify backend for lawful learning and architecture practice. This repository intentionally avoids unauthorized private API proxying, device spoofing, anti-detection behavior, and bypass guidance.

## Phase Status

- Phase 0: scaffold and local skeleton
- Phase 1: lawful traffic-analysis documentation completed
- Phase 2: mock backend implementation
- Phase 3: Mini App UI
- Phase 4: integration and polish
- Phase 5: deployment docs

## Local Setup

Requirements: Node.js 20+, npm, VS Code.

```bash
npm install
npm run check
npm run build
```

Create environment files from `.env.example` before running real bot/backend processes.

## Compliance Note

Use only documented APIs, mock APIs, or systems you are explicitly authorized to test. Keep captured traffic notes out of git unless they are sanitized and legally obtained.

## Phase 1: Official Reference Map

Primary references to follow while building:

- Telegram Mini Apps: https://core.telegram.org/bots/webapps
- Telegram Bot API: https://core.telegram.org/bots/api
- Telegram WebApp JS SDK: https://telegram.org/js/telegram-web-app.js
- Mini App initData validation: https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
- Telegraf: https://telegraf.js.org/
- Vite + React + TypeScript: https://vite.dev/guide/
- React: https://react.dev/
- Tailwind CSS: https://tailwindcss.com/docs/installation
- Fastify: https://fastify.io/docs/latest/
- mitmproxy: https://docs.mitmproxy.org/stable/
- Frida: https://frida.re/docs/home/
- Vercel: https://vercel.com/docs
- Render: https://render.com/docs

Telegram implementation rules for this repo:

- Include the official Telegram script in the Mini App HTML: `https://telegram.org/js/telegram-web-app.js`.
- Treat `Telegram.WebApp.initData` as untrusted until the backend validates it with the bot token.
- Use official `web_app` inline buttons from the bot to launch the Mini App.
- Keep Mini App UI mobile-first, responsive, theme-aware, and fast.

## Phase 1: Lawful Traffic Analysis Guide

This project is mock-first. Traffic analysis notes are for learning and for APIs you are authorized to inspect or integrate with. Do not capture other users' data, bypass platform protections, publish secrets, or commit raw personal traffic to git.

Recommended local workflow:

1. Create a Thunder Client workspace collection named `bb-mini-authorized-api-notes`.
2. Record each authorized endpoint as a sanitized request with method, path, required headers, request body shape, response body shape, and error examples.
3. Store only redacted examples. Replace tokens, cookies, phone numbers, addresses, and account identifiers with placeholders.
4. Translate each endpoint into the backend adapter boundary in `backend/src/lib/proxy-client.ts` before wiring frontend UI to it.
5. Keep frontend calls pointed only at the backend API client in `frontend/src/lib/api.ts`.

mitmproxy setup notes:

- Use the official mitmproxy documentation for installation and certificate setup.
- Capture only traffic from devices, apps, and accounts you own and are authorized to test.
- Export sanitized endpoint observations into Thunder Client or markdown notes.
- Do not commit generated certificates, raw flows, cookies, or bearer tokens.

Frida setup notes:

- Use the official Frida documentation for general instrumentation concepts in a local lab.
- Keep scripts limited to your own test apps or systems where you have explicit permission.
- This repository must not include bypass scripts, certificate-pinning defeat logic, anti-detection logic, or code copied from bypass-oriented script repositories.

Adapter mapping template:

| Field | Description |
| --- | --- |
| Feature | Search, product detail, cart, checkout, auth, etc. |
| Authorized source | Mock, documented API, or explicitly approved test system |
| Backend route | Public route exposed by this Fastify app |
| Adapter method | Function in `backend/src/lib/proxy-client.ts` |
| Request shape | Zod schema or TypeScript type |
| Response shape | TypeScript type returned to frontend |
| Failure modes | Timeout, validation error, unauthorized, unavailable |

Phase 1 acceptance criteria:

- Official documentation links are captured in this README.
- Legal and privacy boundaries are explicit.
- Traffic observations have a sanitized template.
- No bypass, evasion, or unauthorized API instructions are included.
# bigbasket_mini_app
