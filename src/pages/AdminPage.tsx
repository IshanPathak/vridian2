import { useState, useEffect, type ChangeEvent } from 'react'
import { useContent } from '../context/ContentContext'
import {
  ADMIN_CONFIGURED,
  checkAdminCredentials,
  isAdminSession,
  setAdminSession,
} from '../lib/adminAuth'
import { applyAutoArchive, gigStatusLabel } from '../lib/autoArchive'
import { exportContentJson, saveToStorage } from '../lib/contentStore'
import { navigateTo } from '../lib/routing'
import { sanitizeSiteContentUrls } from '../lib/sanitizeContent'
import type { BannerConfig, Gig, MixLink, Post, Release, SiteContent, SocialLink } from '../types/content'

type Tab = 'banner' | 'music' | 'mixes' | 'gigs' | 'dfta' | 'posts' | 'social'

const emptyGig = (): Gig => ({
  date: '',
  artists: 'VRIDIAN',
  venue: '',
  time: '',
  past: false,
})
const emptyRelease = (): Release => ({
  title: '',
  type: 'Single',
  label: '',
  year: new Date().getFullYear().toString(),
})
const emptyMix = (): MixLink => ({
  title: '',
  href: 'https://linktr.ee/vridianmusic',
  type: 'Mix',
})
const emptyPost = (): Post => ({
  id: crypto.randomUUID(),
  title: '',
  body: '',
  createdAt: new Date().toISOString().slice(0, 10),
})
const emptySocial = (): SocialLink => ({ label: '', href: '' })

const DEFAULT_BANNER: BannerConfig = { enabled: true, showGigs: true }

function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export default function AdminPage() {
  const { content, setContent } = useContent()
  const [authed, setAuthed] = useState(isAdminSession())
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState(false)
  const [draft, setDraft] = useState<SiteContent>(content)
  const [tab, setTab] = useState<Tab>('banner')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (authed) setDraft(content)
  }, [content, authed])

  const login = () => {
    if (checkAdminCredentials(email, password)) {
      setAdminSession(true)
      setAuthed(true)
      setDraft(content)
      setLoginError(false)
    } else {
      setLoginError(true)
    }
  }

  const logout = () => {
    setAdminSession(false)
    setAuthed(false)
    navigateTo('home')
  }

  const save = () => {
    // Reject javascript:/data: etc. on ticketUrl, social href, post url, …
    const cleaned = sanitizeSiteContentUrls(applyAutoArchive(draft))
    saveToStorage(cleaned)
    setContent(cleaned)
    setDraft(cleaned)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const publish = () => {
    const cleaned = sanitizeSiteContentUrls(applyAutoArchive(draft))
    saveToStorage(cleaned)
    setContent(cleaned)
    setDraft(cleaned)
    exportContentJson(cleaned)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const banner = draft.banner ?? DEFAULT_BANNER

  const setBanner = (patch: Partial<BannerConfig>) => {
    setDraft({
      ...draft,
      banner: { ...banner, ...patch },
    })
  }

  if (!authed) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center px-[8vw]">
        <div className="w-full max-w-sm border border-green-dark p-8">
          <h1 className="font-display text-4xl text-white/90 mb-2">Private</h1>
          <p className="font-mono text-[10px] uppercase tracking-widest text-green-muted mb-8">
            Artist dashboard — sign in
          </p>
          {!ADMIN_CONFIGURED && (
            <p className="font-mono text-[10px] leading-relaxed tracking-wide text-amber mb-6">
              Login is not set up. Set VITE_ADMIN_EMAIL and VITE_ADMIN_PASSWORD, then rebuild.
            </p>
          )}
          <label className="block font-mono text-[9px] uppercase tracking-widest text-green-muted mb-2">
            Email
          </label>
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setLoginError(false)
            }}
            onKeyDown={(e) => e.key === 'Enter' && login()}
            placeholder="you@example.com"
            className="w-full bg-deep border border-green-dark px-4 py-3 font-mono text-sm text-white/90 mb-4 outline-none focus:border-acid"
          />
          <label className="block font-mono text-[9px] uppercase tracking-widest text-green-muted mb-2">
            Password
          </label>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setLoginError(false)
            }}
            onKeyDown={(e) => e.key === 'Enter' && login()}
            placeholder="Password"
            className="w-full bg-deep border border-green-dark px-4 py-3 font-mono text-sm text-white/90 mb-4 outline-none focus:border-acid"
          />
          {loginError && (
            <p className="font-mono text-[10px] text-red-400 mb-4">Wrong email or password.</p>
          )}
          <button
            type="button"
            onClick={login}
            className="w-full font-mono text-[10px] uppercase tracking-widest py-3 border border-acid text-acid hover:bg-acid hover:text-void transition-colors"
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="w-full mt-4 font-mono text-[10px] uppercase tracking-widest text-green-muted hover:text-acid transition-colors"
          >
            ← Back to site
          </button>
        </div>
      </div>
    )
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'banner', label: 'Banner' },
    { id: 'music', label: 'Music' },
    { id: 'mixes', label: 'Mixes' },
    { id: 'gigs', label: 'Gigs' },
    { id: 'dfta', label: 'DFTA Gigs' },
    { id: 'posts', label: 'Posts' },
    { id: 'social', label: 'Social' },
  ]

  const inputClass =
    'w-full bg-deep border border-green-dark px-3 py-2 font-mono text-xs text-white/90 outline-none focus:border-acid'

  const labelClass = 'font-mono text-[9px] uppercase tracking-widest text-green-muted'

  return (
    <div className="min-h-screen bg-void text-white/90">
      <header className="sticky top-0 z-50 border-b border-green-dark bg-void/95 backdrop-blur px-[8vw] py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl">Private Dashboard</h1>
          <p className="font-mono text-[9px] uppercase tracking-widest text-green-muted">
            Edit content without coding
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={save}
            className="font-mono text-[9px] uppercase tracking-widest px-4 py-2 border border-green-dark hover:border-acid text-green-muted hover:text-acid transition-colors"
          >
            {saved ? 'Saved ✓' : 'Save'}
          </button>
          <button
            type="button"
            onClick={publish}
            className="font-mono text-[9px] uppercase tracking-widest px-4 py-2 border border-acid text-acid hover:bg-acid hover:text-void transition-colors"
          >
            Publish JSON
          </button>
          <button
            type="button"
            onClick={logout}
            className="font-mono text-[9px] uppercase tracking-widest px-4 py-2 text-green-muted hover:text-acid transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="px-[8vw] py-6 border-b border-green-dark flex flex-wrap gap-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`font-mono text-[10px] uppercase tracking-widest transition-colors ${
              tab === t.id ? 'text-acid' : 'text-green-muted hover:text-acid-dim'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="px-[8vw] py-10 max-w-3xl pb-24">
        {tab === 'banner' && (
          <div className="space-y-6">
            <p className="font-mono text-[10px] text-green-muted uppercase tracking-widest">
              Top site banner (GigBanner)
            </p>
            <label className="flex items-center gap-3 font-mono text-[11px] text-white/80">
              <input
                type="checkbox"
                checked={banner.enabled}
                onChange={(e) => setBanner({ enabled: e.target.checked })}
              />
              Show banner
            </label>
            <div className="grid gap-2">
              <label className={labelClass}>Custom message (optional)</label>
              <input
                className={inputClass}
                placeholder="e.g. New mix out now — link in bio"
                value={banner.customText ?? ''}
                onChange={(e) => setBanner({ customText: e.target.value || undefined })}
              />
              <p className="font-mono text-[9px] text-green-dark">
                If set, this text appears in the marquee. Leave blank to show only upcoming gigs.
              </p>
            </div>
            <label className="flex items-center gap-3 font-mono text-[11px] text-white/80">
              <input
                type="checkbox"
                checked={banner.showGigs}
                onChange={(e) => setBanner({ showGigs: e.target.checked })}
              />
              Also show upcoming gigs in banner
            </label>
          </div>
        )}

        {tab === 'music' && (
          <div className="space-y-6">
            <p className="font-mono text-[10px] text-green-muted uppercase tracking-widest">Releases</p>
            {draft.releases.map((r, i) => (
              <div key={i} className="grid gap-2 border border-green-dark p-4">
                <input
                  className={inputClass}
                  placeholder="Title"
                  value={r.title}
                  onChange={(e) => {
                    const releases = [...draft.releases]
                    releases[i] = { ...r, title: e.target.value }
                    setDraft({ ...draft, releases })
                  }}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    className={inputClass}
                    placeholder="Label"
                    value={r.label}
                    onChange={(e) => {
                      const releases = [...draft.releases]
                      releases[i] = { ...r, label: e.target.value }
                      setDraft({ ...draft, releases })
                    }}
                  />
                  <input
                    className={inputClass}
                    placeholder="Year"
                    value={r.year}
                    onChange={(e) => {
                      const releases = [...draft.releases]
                      releases[i] = { ...r, year: e.target.value }
                      setDraft({ ...draft, releases })
                    }}
                  />
                </div>
                <input
                  className={inputClass}
                  placeholder="Type (EP, Single...)"
                  value={r.type}
                  onChange={(e) => {
                    const releases = [...draft.releases]
                    releases[i] = { ...r, type: e.target.value }
                    setDraft({ ...draft, releases })
                  }}
                />
                <input
                  className={inputClass}
                  placeholder="URL (optional)"
                  value={r.url || ''}
                  onChange={(e) => {
                    const releases = [...draft.releases]
                    releases[i] = { ...r, url: e.target.value }
                    setDraft({ ...draft, releases })
                  }}
                />
                <input
                  className={inputClass}
                  placeholder="Artwork URL (optional)"
                  value={r.imageUrl || ''}
                  onChange={(e) => {
                    const releases = [...draft.releases]
                    releases[i] = { ...r, imageUrl: e.target.value }
                    setDraft({ ...draft, releases })
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft({ ...draft, releases: draft.releases.filter((_, j) => j !== i) })
                  }
                  className="font-mono text-[9px] text-green-muted hover:text-acid text-left"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setDraft({ ...draft, releases: [...draft.releases, emptyRelease()] })}
              className="font-mono text-[10px] uppercase tracking-widest text-acid"
            >
              + Add release
            </button>
          </div>
        )}

        {tab === 'mixes' && (
          <div className="space-y-6">
            {draft.mixes.map((m, i) => (
              <div key={i} className="grid gap-2 border border-green-dark p-4">
                <input
                  className={inputClass}
                  placeholder="Title"
                  value={m.title}
                  onChange={(e) => {
                    const mixes = [...draft.mixes]
                    mixes[i] = { ...m, title: e.target.value }
                    setDraft({ ...draft, mixes })
                  }}
                />
                <input
                  className={inputClass}
                  placeholder="URL"
                  value={m.href}
                  onChange={(e) => {
                    const mixes = [...draft.mixes]
                    mixes[i] = { ...m, href: e.target.value }
                    setDraft({ ...draft, mixes })
                  }}
                />
                <input
                  className={inputClass}
                  placeholder="Type"
                  value={m.type || ''}
                  onChange={(e) => {
                    const mixes = [...draft.mixes]
                    mixes[i] = { ...m, type: e.target.value }
                    setDraft({ ...draft, mixes })
                  }}
                />
                <input
                  className={inputClass}
                  placeholder="Artwork URL (optional)"
                  value={m.imageUrl || ''}
                  onChange={(e) => {
                    const mixes = [...draft.mixes]
                    mixes[i] = { ...m, imageUrl: e.target.value }
                    setDraft({ ...draft, mixes })
                  }}
                />
                <button
                  type="button"
                  onClick={() => setDraft({ ...draft, mixes: draft.mixes.filter((_, j) => j !== i) })}
                  className="font-mono text-[9px] text-green-muted hover:text-acid text-left"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setDraft({ ...draft, mixes: [...draft.mixes, emptyMix()] })}
              className="font-mono text-[10px] uppercase tracking-widest text-acid"
            >
              + Add mix
            </button>
          </div>
        )}

        {tab === 'gigs' && (
          <GigEditor
            gigs={draft.vridianGigs}
            onChange={(vridianGigs) => setDraft({ ...draft, vridianGigs })}
            inputClass={inputClass}
            labelClass={labelClass}
          />
        )}

        {tab === 'dfta' && (
          <GigEditor
            gigs={draft.dftaGigs}
            onChange={(dftaGigs) => setDraft({ ...draft, dftaGigs })}
            inputClass={inputClass}
            labelClass={labelClass}
            defaultArtists="DFTA"
          />
        )}

        {tab === 'posts' && (
          <div className="space-y-6">
            <p className="font-mono text-[10px] text-green-muted uppercase tracking-widest">
              News / posts
            </p>
            {draft.posts.length === 0 && (
              <p className="font-mono text-[11px] text-green-dark">No posts yet. Add one below.</p>
            )}
            {draft.posts.map((p, i) => (
              <div key={p.id} className="grid gap-2 border border-green-dark p-4">
                <div className="grid gap-1">
                  <label className={labelClass}>Title</label>
                  <input
                    className={inputClass}
                    placeholder="Post title"
                    value={p.title}
                    onChange={(e) => {
                      const posts = [...draft.posts]
                      posts[i] = { ...p, title: e.target.value }
                      setDraft({ ...draft, posts })
                    }}
                  />
                </div>
                <div className="grid gap-1">
                  <label className={labelClass}>Body</label>
                  <textarea
                    className={inputClass + ' min-h-[100px]'}
                    placeholder="Write the post…"
                    value={p.body}
                    onChange={(e) => {
                      const posts = [...draft.posts]
                      posts[i] = { ...p, body: e.target.value }
                      setDraft({ ...draft, posts })
                    }}
                  />
                </div>
                <div className="grid gap-1">
                  <label className={labelClass}>Link (optional)</label>
                  <input
                    className={inputClass}
                    placeholder="https://…"
                    value={p.url || ''}
                    onChange={(e) => {
                      const posts = [...draft.posts]
                      posts[i] = { ...p, url: e.target.value || undefined }
                      setDraft({ ...draft, posts })
                    }}
                  />
                </div>
                <div className="grid gap-1">
                  <label className={labelClass}>Date (YYYY-MM-DD)</label>
                  <input
                    className={inputClass}
                    type="date"
                    value={p.createdAt.slice(0, 10)}
                    onChange={(e) => {
                      const posts = [...draft.posts]
                      posts[i] = { ...p, createdAt: e.target.value }
                      setDraft({ ...draft, posts })
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setDraft({ ...draft, posts: draft.posts.filter((_, j) => j !== i) })}
                  className="font-mono text-[9px] text-green-muted hover:text-acid text-left"
                >
                  Delete post
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setDraft({ ...draft, posts: [...draft.posts, emptyPost()] })}
              className="font-mono text-[10px] uppercase tracking-widest text-acid"
            >
              + Add post
            </button>
          </div>
        )}

        {tab === 'social' && (
          <div className="space-y-6">
            <div className="grid gap-1">
              <label className={labelClass}>Bio</label>
              <textarea
                className={inputClass + ' min-h-[100px]'}
                placeholder="Bio"
                value={draft.artist.bio}
                onChange={(e) =>
                  setDraft({ ...draft, artist: { ...draft.artist, bio: e.target.value } })
                }
              />
            </div>
            {draft.socialLinks.map((s, i) => (
              <div key={i} className="grid grid-cols-2 gap-2 border border-green-dark p-4">
                <div className="grid gap-1">
                  <label className={labelClass}>Label</label>
                  <input
                    className={inputClass}
                    placeholder="Instagram"
                    value={s.label}
                    onChange={(e) => {
                      const socialLinks = [...draft.socialLinks]
                      socialLinks[i] = { ...s, label: e.target.value }
                      setDraft({ ...draft, socialLinks })
                    }}
                  />
                </div>
                <div className="grid gap-1">
                  <label className={labelClass}>URL</label>
                  <input
                    className={inputClass}
                    placeholder="https://…"
                    value={s.href}
                    onChange={(e) => {
                      const socialLinks = [...draft.socialLinks]
                      socialLinks[i] = { ...s, href: e.target.value }
                      setDraft({ ...draft, socialLinks })
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      socialLinks: draft.socialLinks.filter((_, j) => j !== i),
                    })
                  }
                  className="col-span-2 font-mono text-[9px] text-green-muted hover:text-acid text-left"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setDraft({ ...draft, socialLinks: [...draft.socialLinks, emptySocial()] })
              }
              className="font-mono text-[10px] uppercase tracking-widest text-acid"
            >
              + Add link
            </button>
          </div>
        )}

        <p className="mt-12 font-mono text-[9px] text-green-dark uppercase tracking-widest leading-relaxed">
          Save = instant preview on this browser. Publish JSON = download content.json → replace
          public/content.json on your host (no full rebuild needed). Poster uploads become data URLs
          inside the JSON — fine for MVP.
        </p>
      </div>
    </div>
  )
}

function GigEditor({
  gigs,
  onChange,
  inputClass,
  labelClass,
  defaultArtists = 'VRIDIAN',
}: {
  gigs: Gig[]
  onChange: (g: Gig[]) => void
  inputClass: string
  labelClass: string
  defaultArtists?: string
}) {
  const update = (i: number, patch: Partial<Gig>) => {
    const next = [...gigs]
    next[i] = { ...gigs[i], ...patch }
    onChange(next)
  }

  const onPosterFile = async (i: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await readImageAsDataUrl(file)
      update(i, { posterUrl: dataUrl })
    } catch {
      /* ignore read errors */
    }
    e.target.value = ''
  }

  return (
    <div className="space-y-6">
      <p className="font-mono text-[10px] text-green-muted uppercase tracking-widest">
        Dates auto-archive after the day ends (Upcoming / Archive). Format: DD.MM.YY
      </p>
      {gigs.map((g, i) => {
        const status = g.date ? gigStatusLabel(g) : 'Upcoming'
        return (
          <div key={i} className="grid gap-3 border border-green-dark p-4">
            <div className="flex items-center justify-between gap-3">
              <span
                className={`font-mono text-[9px] uppercase tracking-widest px-2 py-1 border ${
                  status === 'Archive'
                    ? 'text-green-dark border-green-dark/40'
                    : 'text-acid border-acid/30'
                }`}
              >
                {status}
              </span>
              <button
                type="button"
                onClick={() => onChange(gigs.filter((_, j) => j !== i))}
                className="font-mono text-[9px] text-green-muted hover:text-acid"
              >
                Remove
              </button>
            </div>

            <div className="grid gap-1">
              <label className={labelClass}>Date (DD.MM.YY)</label>
              <input
                className={inputClass}
                placeholder="11.09.26"
                value={g.date}
                onChange={(e) => update(i, { date: e.target.value })}
              />
            </div>

            <div className="grid gap-1">
              <label className={labelClass}>Artists</label>
              <input
                className={inputClass}
                placeholder="VRIDIAN × …"
                value={g.artists}
                onChange={(e) => update(i, { artists: e.target.value })}
              />
            </div>

            <div className="grid gap-1">
              <label className={labelClass}>Venue</label>
              <input
                className={inputClass}
                placeholder="Venue, City"
                value={g.venue}
                onChange={(e) => update(i, { venue: e.target.value })}
              />
            </div>

            <div className="grid gap-1">
              <label className={labelClass}>Time</label>
              <input
                className={inputClass}
                placeholder="21:00"
                value={g.time}
                onChange={(e) => update(i, { time: e.target.value })}
              />
            </div>

            <div className="grid gap-1">
              <label className={labelClass}>Ticket link</label>
              <input
                className={inputClass}
                placeholder="https://…"
                value={g.ticketUrl || ''}
                onChange={(e) => update(i, { ticketUrl: e.target.value || undefined })}
              />
            </div>

            <div className="grid gap-1">
              <label className={labelClass}>Notes (optional)</label>
              <input
                className={inputClass}
                placeholder="Doors, guest list, etc."
                value={g.notes || ''}
                onChange={(e) => update(i, { notes: e.target.value || undefined })}
              />
            </div>

            <div className="grid gap-2">
              <label className={labelClass}>Poster</label>
              {g.posterUrl && (
                <img
                  src={g.posterUrl}
                  alt=""
                  className="max-h-32 w-auto border border-green-dark object-contain"
                />
              )}
              <input
                className={inputClass}
                placeholder="Poster URL or upload below"
                value={g.posterUrl?.startsWith('data:') ? '' : g.posterUrl || ''}
                onChange={(e) => update(i, { posterUrl: e.target.value || undefined })}
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => onPosterFile(i, e)}
                className="font-mono text-[10px] text-green-muted file:mr-3 file:border file:border-green-dark file:bg-deep file:px-3 file:py-1 file:text-acid"
              />
              {g.posterUrl && (
                <button
                  type="button"
                  onClick={() => update(i, { posterUrl: undefined })}
                  className="font-mono text-[9px] text-green-muted hover:text-acid text-left"
                >
                  Clear poster
                </button>
              )}
            </div>
          </div>
        )
      })}
      <button
        type="button"
        onClick={() =>
          onChange([...gigs, { ...emptyGig(), artists: defaultArtists }])
        }
        className="font-mono text-[10px] uppercase tracking-widest text-acid"
      >
        + Add gig
      </button>
    </div>
  )
}
