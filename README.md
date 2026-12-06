# Ankit Jaiswal — Motion Portfolio

Motion-driven personal portfolio — Next.js 16 (static export) · React 19 · Three.js · GSAP + ScrollTrigger · Lenis · cannon-es · Cloudflare Workers.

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

## Deploy
- **Automatic:** every push to `master` is built and deployed by Cloudflare Workers Builds (~3 min). Work on a branch and merge only when it's ready to go live.
- **Manual:** `npx wrangler login` (first time) → `npm run deploy`.
- Contact form backend: set `NEXT_PUBLIC_CONTACT_ENDPOINT` as a Cloudflare **Build** variable (and in a local `.env`, see `.env.example`). It's read at build time; while empty, the form offers an "Email me directly" link instead.

## Edit content
All visible text lives in **`src/content.js`** — sections render from it, so most edits need no component changes:

| What | Key in `content.js` |
|---|---|
| Name, titles, rotating roles, tagline, experience, location, links | `identity` |
| "Why work with me" statement · "How I work" cards · counters | `why` · `howIWork` · `stats` |
| What I Do cards | `whatIDo` |
| Career timeline · Education section | `career` · `education` |
| Industries | `industries` |
| Projects and their case-study pages (`/projects/<id>/`) | `projects` |
| Tech stack balls (16) and chip groups | `stack.balls` · `stack.groups` |
| Resume band | `resume` |
| Contact heading, "Open to" badges, footer | `contact` |
| Section headings, buttons, form messages | `labels` |

Files you may swap:
- **Resume:** replace `public/resume/Ankit_Jaiswal_Resume.pdf` (keep the file name); update `resume.meta` if the page count or date changes.
- **Avatar:** `public/models/ankit.glb` (Mixamo rig with clips `idle`, `wave`, `sit`, `typing`); `public/img/avatar-fallback.png` shows if WebGL or the model fails.

## Design
Colours, type, spacing and motion rules: `src/styles/tokens.css` (design tokens) and `docs/design.md`. Every animation has a `prefers-reduced-motion` fallback (no pinning, no smooth scroll, final states shown).

## Tests
```bash
npm test                          # unit (Vitest)
npx playwright install chromium   # first time only (or set CHROME_PATH to installed Chrome)
npm run e2e                       # browser tests (Playwright, builds and serves out/ on :4173)
```

## Docs
`CLAUDE.md` (project guide for Claude Code) · `START-HERE.md` · `docs/spec.md` (approved content) · `docs/design.md` · `docs/superpowers/plans/` · `shots/` (stage screenshots)
