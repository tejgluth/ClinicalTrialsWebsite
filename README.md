# Brain Mets Trial Finder

A zero-cost MVP web app to help find clinical trials for brain metastases. Survey answers are stored only in your browser (localStorage); no user accounts or database. Deploys on Cloudflare Pages with Pages Functions for the trials API.

## Setup

```bash
npm install
```

## Development

- **UI only (Vite):**  
  `npm run dev`  
  Opens at http://localhost:5173. Survey and About work; the Results page will 404 when calling `/api/trials` because the API runs only in the full stack below.

- **Full stack (Cloudflare Pages + Functions):**  
  `npm run pages:dev`  
  Builds the app, then runs Wrangler to serve static assets from `dist` and Functions from `functions`. Opens at **http://localhost:8788**.

  Test at:
  - http://localhost:8788/ — Survey; submit to save profile and go to results.
  - http://localhost:8788/results — Loads profile from localStorage, POSTs to `/api/trials`, shows trial list.
  - http://localhost:8788/about — Disclaimer and privacy.

## Scripts

| Script        | Command                         | Description                          |
|---------------|----------------------------------|--------------------------------------|
| `dev`         | `vite dev`                      | Vite dev server (UI only)           |
| `build`       | `vite build`                    | Build for production                 |
| `preview`     | `vite preview`                  | Preview production build             |
| `pages:dev`   | `npm run build && npx wrangler pages dev dist` | Full stack locally (Pages + Functions) |

## Tech

- React + Vite + TypeScript
- React Router, Zod
- Cloudflare Pages (static) + Pages Functions (`/api/trials` only, via `_routes.json`)
- ClinicalTrials.gov API v2 for trial search
