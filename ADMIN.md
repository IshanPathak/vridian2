# Admin guide (Malika / Vridian)

Short ops notes for updating the site without a developer.

## Preferred production path: Sanity Studio

For live site edits, use **Sanity Studio** (invite + login). Setup: [SANITY_SETUP.md](./SANITY_SETUP.md).

The local `/admin` page is a fallback editor that saves to **this browser’s** storage (and can export JSON). It is fine for drafts; Sanity is the durable CMS.

> **Security note:** `/admin` email/password is baked into the Vite client bundle. It only hides the UI from casual visitors — it is **not** real auth. Prefer Sanity Studio login in production.

---

## Log in (`/admin`)

1. Open `/admin` on the site.
2. Sign in with the email and password that Ishan gave you. They are not written in this repo.

**Setup (developer):** the login reads `VITE_ADMIN_EMAIL` and `VITE_ADMIN_PASSWORD`.
Set them in `.env` for local work (copy `.env.example`) and in the host's environment
settings for the live site. Add more emails with `VITE_ADMIN_EMAILS`. With either
value missing, the login stays shut and the form says so.

---

## What you can edit

| Tab | What it does |
| --- | --- |
| **Banner** | Toggle the top strip, optional custom message, whether upcoming gigs appear |
| **Music** | Releases (title, label, year, link, artwork) |
| **Mixes** | Mix links + artwork |
| **Gigs** / **DFTA Gigs** | Date (`DD.MM.YY`), artists, venue, time, **ticket link**, notes, poster |
| **Posts** | Title, body, optional link, date |
| **Social** | Bio + platform links |

Past dates auto-archive (Upcoming → Archive) from the gig date — no checkbox needed.

---

## Save vs Publish JSON

- **Save** — updates the live preview **in this browser** only (localStorage).
- **Publish JSON** — downloads `content.json`. Replace `public/content.json` on the host (or commit it) so everyone else sees the changes when Sanity is not configured.

Unsafe links (`javascript:`, etc.) are stripped on save.

---

## Quick checklist

1. Sign in at `/admin`
2. Edit banner / add a gig with ticket URL / add a post
3. **Save** → check the public site in the same browser
4. When ready for everyone: either publish via **Sanity Studio**, or **Publish JSON** and deploy `content.json`
