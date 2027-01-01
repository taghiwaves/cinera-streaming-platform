# CINERA

CINERA is a responsive, bilingual streaming-platform frontend built with the Next.js App Router, React, and TypeScript. The catalog, titles, and artwork are fictional demo material created for this project.

## Run locally

```sh
npm install
npm run dev
```

Open `http://localhost:3000`.

## Included

- English and German interface messages in `locales/`, with a saved language preference.
- Responsive home, film, series, search, watchlist, and title-detail routes.
- Localized fictional catalog metadata and original SVG artwork.
- Client-side watchlist and playback progress persistence through `localStorage`.
- A browser video player with seek, volume, keyboard shortcuts, fullscreen, and English/German caption tracks. It plays a short open-licensed sample clip and is clearly labeled as a preview.
- Accessible labels, visible focus styling, reduced-motion support, and mobile navigation.

## Admin catalog

The admin area at `/admin` has a single-admin login and lets the admin create, edit, and delete bilingual movie and series metadata. Managed titles appear in the public home, movie and series lists, search, and detail pages. Artwork can point to a local public path or an HTTPS URL.

Configure a PostgreSQL database and admin credentials in `.env.local`:

```text
DATABASE_URL=postgresql://...
AUTH_SECRET=<random value of at least 32 characters>
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD_HASH=<generated below>
```

Generate a password hash without putting the password in shell history:

```sh
npm run admin:hash
```

Copy the printed `scrypt$...` value into `ADMIN_PASSWORD_HASH`, then create the tables:

```sh
npm run db:init
```

Admin sessions use a signed, 12-hour, HttpOnly, SameSite Strict cookie. Login attempts are stored as keyed IP hashes in PostgreSQL and limited to eight per 15-minute window.

## GitHub Actions and Vercel

`.github/workflows/ci.yml` checks types and builds on pull requests and pushes to `main`. `.github/workflows/deploy.yml` deploys the production build through the Vercel CLI after a push to `main` or a manual workflow dispatch.

Connect the repository to a Vercel project, provision PostgreSQL, and add `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD_HASH` to the Vercel production environment. Add these repository secrets in GitHub Actions:

- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`
- Set the repository variable `VERCEL_DEPLOY_ENABLED` to `true` after those secrets and the Vercel production environment are ready. Until then, the deploy job is skipped while CI still runs.

Run `npm run db:init` once against the provisioned production database before using `/admin`. The deployment workflow pulls Vercel's production settings, builds with them, and publishes the prebuilt output.

## Other production services

The app includes a browser video player for a short open-licensed sample clip. Protected media delivery, uploads, real episode assets, user accounts, subscriptions, and billing still need their own provider integrations. `.env.example` lists the reserved provider settings.

