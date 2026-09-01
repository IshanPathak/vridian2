/**
 * One-shot import of the existing content.json into Sanity.
 *
 *   SANITY_PROJECT_ID=xxxx SANITY_WRITE_TOKEN=sk... node scripts/migrate-to-sanity.mjs
 *
 * Safe to re-run: every document has a deterministic _id and is created-or-replaced,
 * so a second run updates rather than duplicates. Images are only uploaded once
 * per source URL/file within a run.
 */

import { readFile, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'

const PROJECT = process.env.SANITY_PROJECT_ID
const DATASET = process.env.SANITY_DATASET || 'production'
const TOKEN = process.env.SANITY_WRITE_TOKEN
const API = '2024-10-01'

if (!PROJECT || !TOKEN) {
  console.error('Set SANITY_PROJECT_ID and SANITY_WRITE_TOKEN first. See SANITY_SETUP.md.')
  process.exit(1)
}

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const uploadCache = new Map()

const slug = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60)

async function uploadImage(source) {
  if (!source) return null
  if (uploadCache.has(source)) return uploadCache.get(source)

  let body
  let filename
  try {
    if (source.startsWith('http')) {
      const res = await fetch(source)
      if (!res.ok) throw new Error(`${res.status}`)
      body = Buffer.from(await res.arrayBuffer())
      filename = path.basename(new URL(source).pathname) || 'image.jpg'
    } else {
      if (!existsSync(source)) return null
      body = await readFile(source)
      filename = path.basename(source)
    }
  } catch (err) {
    console.warn(`  ! could not read image ${source} — ${err.message}`)
    return null
  }

  const res = await fetch(
    `https://${PROJECT}.api.sanity.io/v${API}/assets/images/${DATASET}?filename=${encodeURIComponent(filename)}`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/octet-stream' },
      body,
    },
  )

  if (!res.ok) {
    console.warn(`  ! upload failed for ${filename} — ${res.status} ${await res.text()}`)
    return null
  }

  const { document } = await res.json()
  const ref = { _type: 'image', asset: { _type: 'reference', _ref: document._id } }
  uploadCache.set(source, ref)
  console.log(`  · uploaded ${filename}`)
  return ref
}

async function commit(mutations) {
  const res = await fetch(
    `https://${PROJECT}.api.sanity.io/v${API}/data/mutate/${DATASET}?returnIds=true`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ mutations }),
    },
  )
  if (!res.ok) {
    console.error(await res.text())
    process.exit(1)
  }
  const out = await res.json()
  return out.results?.length ?? 0
}

/** "11.09.26" → "2026-09-11" */
function shortToIso(d) {
  const m = String(d).match(/^(\d{2})\.(\d{2})\.(\d{2})$/)
  return m ? `20${m[3]}-${m[2]}-${m[1]}` : null
}

/** Best-guess release date from a year, so ordering is stable. */
const yearToDate = (y) => `${y}-01-01`

async function postersForGig(iso) {
  const dir = path.join(root, 'public', 'assets', 'dfta', 'posters')
  if (!existsSync(dir)) return []
  const files = await readdir(dir)
  const KINDS = {
    poster: 'Poster',
    flyer: 'Flyer',
    a3: 'Poster',
    post: 'IG Post',
    story: 'IG Story',
    cover: 'Event Cover',
    district: 'District',
  }
  const mine = files.filter((f) => f.startsWith(iso) && !f.includes('-thumb') && /\.(jpg|jpeg|png)$/i.test(f))
  const out = []
  for (const f of mine) {
    const suffix = f.replace(`${iso}-`, '').replace(/\.\w+$/, '')
    const kind = KINDS[suffix] ?? 'Poster'
    const image = await uploadImage(path.join(dir, f))
    if (image) out.push({ _type: 'object', _key: slug(f), image, kind, lead: kind === 'Poster' || kind === 'Flyer' })
  }
  // Exactly one lead per gig.
  let seenLead = false
  for (const p of out) {
    if (p.lead && !seenLead) seenLead = true
    else p.lead = false
  }
  if (!seenLead && out.length) out[0].lead = true
  return out
}

const content = JSON.parse(await readFile(path.join(root, 'public', 'content.json'), 'utf8'))
const mutations = []

// ── site settings ────────────────────────────────────────────────────────────
const a = content.artist
mutations.push({
  createOrReplace: {
    _id: 'siteSettings',
    _type: 'siteSettings',
    name: a.name,
    realName: a.realName,
    city: a.city,
    bio: a.bio,
    email: a.email,
    booking: a.booking,
    links: {
      fanlink: a.fanlink,
      linktree: a.linktree,
      soundcloud: a.soundcloud,
      beatport: a.beatport,
      ra: a.ra,
      spotify: a.spotify,
      bandcamp: a.bandcamp,
      instagram: a.instagram,
    },
    socialLinks: (content.socialLinks ?? []).map((l) => ({
      _type: 'object',
      _key: slug(l.label),
      label: l.label,
      href: l.href,
    })),
  },
})

// ── releases ─────────────────────────────────────────────────────────────────
console.log('Releases…')
for (const r of content.releases ?? []) {
  const cover = await uploadImage(r.imageUrl)
  mutations.push({
    createOrReplace: {
      _id: `release-${slug(r.title)}`,
      _type: 'release',
      title: r.title,
      releaseDate: yearToDate(r.year),
      type: r.type,
      label: r.label,
      collab: r.collab,
      url: r.url,
      ...(cover ? { cover } : {}),
    },
  })
}

// ── mixes ────────────────────────────────────────────────────────────────────
console.log('Mixes…')
for (const m of content.mixes ?? []) {
  const cover = await uploadImage(m.imageUrl)
  mutations.push({
    createOrReplace: {
      _id: `mix-${slug(m.title)}`,
      _type: 'mix',
      title: m.title,
      href: m.href,
      type: m.type,
      ...(cover ? { cover } : {}),
    },
  })
}

// ── gigs (the two lists are merged; overlaps become brand "both") ────────────
console.log('Gigs…')
const gigs = new Map()
const add = (g, brand) => {
  const iso = shortToIso(g.date)
  if (!iso) return
  const key = `${iso}-${slug(g.venue)}`
  const existing = gigs.get(key)
  if (existing) {
    if (existing.brand !== brand) existing.brand = 'both'
    return
  }
  const [venue, city] = String(g.venue).split(',').map((s) => s.trim())
  gigs.set(key, {
    key,
    iso,
    artists: g.artists,
    venue: venue || g.venue,
    city: city || '',
    time: g.time || '',
    brand,
  })
}
;(content.vridianGigs ?? []).forEach((g) => add(g, 'vridian'))
;(content.dftaGigs ?? []).forEach((g) => add(g, 'dfta'))

for (const g of gigs.values()) {
  const posters = await postersForGig(g.iso)
  mutations.push({
    createOrReplace: {
      _id: `gig-${g.key}`,
      _type: 'gig',
      date: g.iso,
      artists: g.artists,
      venue: g.venue,
      city: g.city,
      time: g.time,
      brand: g.brand,
      ...(posters.length ? { posters } : {}),
    },
  })
}

// ── posts ────────────────────────────────────────────────────────────────────
for (const p of content.posts ?? []) {
  mutations.push({
    createOrReplace: {
      _id: `post-${slug(p.title || p.id)}`,
      _type: 'post',
      title: p.title,
      body: p.body,
      url: p.url,
      publishedAt: p.createdAt || new Date().toISOString(),
    },
  })
}

console.log(`\nCommitting ${mutations.length} documents…`)
const n = await commit(mutations)
console.log(`Done — ${n} documents written to ${PROJECT}/${DATASET}.`)
