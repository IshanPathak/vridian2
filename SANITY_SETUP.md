# Sanity setup

The site reads its content from Sanity. Until a project ID is set it falls back to
`public/content.json`, so nothing breaks while this is half-done.

Source order at runtime: **Sanity → the old /admin draft in your browser → content.json → built-in defaults.**

---

## 1. Create the project (you, once)

Needs a Sanity account — do this yourself, it involves a login.

```bash
cd studio
npm install
npx sanity login          # opens a browser
npx sanity init --create-project "VRIDIAN" --dataset production
```

Note the **project ID** it prints. If `init` asks about a template, choose to keep the
existing config — the schemas in `studio/schemaTypes` are already written.

## 2. Point the site at it

Create `.env` in the repo root (copy `.env.example`):

```
VITE_SANITY_PROJECT_ID=your_project_id
VITE_SANITY_DATASET=production
```

On Netlify or Cloudflare Pages, add the same two as environment variables.

## 3. Import what already exists

Create a write token: sanity.io/manage → your project → API → Tokens → **Editor**.

```bash
SANITY_PROJECT_ID=your_project_id \
SANITY_WRITE_TOKEN=sk_your_token \
node scripts/migrate-to-sanity.mjs
```

This pushes settings, all releases, all mixes, all gigs and every DFTA poster it can
find in `public/assets/dfta/posters`, uploading the cover art as it goes. It is safe
to run twice — documents have fixed ids, so a second run updates rather than duplicates.

## 4. Let the site read it publicly

sanity.io/manage → API → **CORS origins**: add `http://localhost:5173` and the live
domain. Leave "Allow credentials" off.

Also confirm the dataset is **public** (API → Datasets). The site reads with no token.

## 5. Run the Studio

```bash
cd studio
SANITY_STUDIO_PROJECT_ID=your_project_id npm run dev     # http://localhost:3333
```

To give Mallika a URL instead of a terminal:

```bash
cd studio
SANITY_STUDIO_PROJECT_ID=your_project_id npx sanity deploy
```

That publishes to `https://<name>.sanity.studio`. Then invite her:
sanity.io/manage → Members → Invite → role **Editor**.

---

## What she'll see

- **Site settings** — name, bio, both email addresses, every platform link, and the
  social row. One document, always there.
- **Gigs** — date, lineup, venue, city, start time, ticket link, which page it belongs
  to (VRIDIAN / DFTA / both), and its posters. **There is no "past" tick** — upcoming
  vs past is worked out from the date, so nothing goes stale if she forgets.
- **Releases** — title, release date, format, label, "with", listen link, cover art.
  The year shown on the site comes from the date, and the date drives the order.
- **Mixes** — title, link, kind, artwork.
- **Posts** — short updates, optional.

Images are uploaded once and Sanity generates every size the site needs. The manual
`-thumb.jpg` step disappears.

## Notes

- The app talks to Sanity over plain HTTP GROQ — no SDK, nothing to install in the
  main project, nothing to keep in version step with the Studio.
- Reads go through `apicdn.sanity.io`, which is cached at the edge. A publish can take
  up to a minute to appear; a hard refresh shows it immediately.
- The browser `/admin` page still works as a local draft editor (email/password from
  your `.env`; see `.env.example` for the names). That gate is **client-side only** — credentials ship in the JS
  bundle. Prefer Studio login for production; see `ADMIN.md`.
- Once Sanity is the source of truth, treat `/admin` as optional; delete it later if
  you no longer need the JSON export path.
