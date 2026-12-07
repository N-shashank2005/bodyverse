# Beyond the Surface: Human Digital Twin (Vercel edition)

Static frontend + Vercel serverless backend.

## What is in it
- Sidebar menu (Twin, Log day, Why, Future, Ask, Devices, History) and installable mobile app (manifest)
- Devices: Web Bluetooth heart-rate monitor (live BPM drives the 3D heart and heart score); phone pairing by 6-letter code and link
- `api/ai.js` Claude proxy (key stays on the server), `api/log.js` daily history, `api/pair.js` phone pairing
- 3D body, 3D skeleton scan, day-text parser, alarm and .ics download (see js/app.js)

## Deploy
1. `npm i -g vercel` then `vercel` in this folder (or import the folder in the Vercel dashboard).
2. Project Settings, Environment Variables: add `ANTHROPIC_API_KEY`.
3. Storage: add Upstash Redis from the Vercel Marketplace (sets the REST url and token). Without it, data lives in memory and resets.
4. Redeploy. Open the site over HTTPS (needed for Bluetooth).

## Notes
- Web Bluetooth works in Chrome and Edge (Android, desktop), not in iOS Safari. Only standard BLE heart-rate devices are supported.
- Before going public, add rate limiting or auth to `api/ai.js`, otherwise anyone can spend your API credit.
- Pairing codes expire after one hour. History is keyed by an anonymous device id; add real sign-in for multi-device accounts.
- Scores are educational, not medical advice.
