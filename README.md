# Ankit Jaiswal — Motion Portfolio

Motion-driven personal portfolio — Next.js (static export) · Three.js · GSAP · Lenis · Cloudflare.

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
```

## Build & preview
```bash
npm run build      # static site in out/
npm start          # serve out/ on http://localhost:4173
```

## Deploy (Cloudflare)
```bash
npx wrangler login # first time only
npm run deploy
```

## Edit content
All text lives in `src/content.js`.

## Tests
```bash
npm test                          # unit (Vitest)
npx playwright install chromium   # first time only
npm run e2e                       # browser tests (Playwright)
```

## Docs
`CLAUDE.md` (project guide for Claude Code) · `START-HERE.md` · `docs/spec.md` · `docs/superpowers/plans/` · `shots/`
