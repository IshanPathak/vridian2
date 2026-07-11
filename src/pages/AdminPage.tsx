import { useState, useEffect } from 'react'
import { useContent } from '../context/ContentContext'
import {
  ADMIN_PIN,
  exportContentJson,
  isAdminSession,
  saveToStorage,
  setAdminSession,
} from '../lib/contentStore'
import { navigateTo } from '../lib/routing'
import type { Gig, MixLink, Post, Release, SiteContent, SocialLink } from '../types/content'

type Tab = 'music' | 'mixes' | 'gigs' | 'dfta' | 'posts' | 'social'

const emptyGig = (): Gig => ({ date: '', artists: 'VRIDIAN', venue: '', time: '', past: false })
const emptyRelease = (): Release => ({ title: '', type: 'Single', label: '', year: new Date().getFullYear().toString() })
const emptyMix = (): MixLink => ({ title: '', href: 'https://linktr.ee/vridianmusic', type: 'Mix' })
const emptyPost = (): Post => ({
  id: crypto.randomUUID(),
  title: '',
  body: '',
  createdAt: new Date().toISOString().slice(0, 10),
})
const emptySocial = (): SocialLink => ({ label: '', href: '' })

export default function AdminPage() {
  const { content, setContent } = useContent()
  const [authed, setAuthed] = useState(isAdminSession())
  const [pin, setPin] = useState('')
  const [draft, setDraft] = useState<SiteContent>(content)
  const [tab, setTab] = useState<Tab>('music')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (authed) setDraft(content)
  }, [content, authed])

  const login = () => {
    if (pin === ADMIN_PIN) {
      setAdminSession(true)
      setAuthed(true)
      setDraft(content)
    }
  }

  const logout = () => {
    setAdminSession(false)
    setAuthed(false)
    navigateTo('home')
  }

  const save = () => {
    saveToStorage(draft)
    setContent(draft)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const publish = () => {
    save()
    exportContentJson(draft)
  }

  if (!authed) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center px-[8vw]">
        <div className="w-full max-w-sm border border-green-dark p-8">
          <h1 className="font-display text-4xl text-white/90 mb-2">Private</h1>
          <p className="font-mono text-[10px] uppercase tracking-widest text-green-muted mb-8">
            Artist dashboard — enter PIN
          </p>
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && login()}
            placeholder="PIN"
            className="w-full bg-deep border border-green-dark px-4 py-3 font-mono text-sm text-white/90 mb-4 outline-none focus:border-acid"
          />
          <button
            type="button"
            onClick={login}
            className="w-full font-mono text-[10px] uppercase tracking-widest py-3 border border-acid text-acid hover:bg-acid hover:text-void transition-colors"
          >
            Enter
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
    { id: 'music', label: 'Music' },
    { id: 'mixes', label: 'Mixes' },
    { id: 'gigs', label: 'Gigs' },
    { id: 'dfta', label: 'DFTA Gigs' },
    { id: 'posts', label: 'Posts' },
    { id: 'social', label: 'Social' },
  ]

  const inputClass =
    'w-full bg-deep border border-green-dark px-3 py-2 font-mono text-xs text-white/90 outline-none focus:border-acid'

  return (
    <div className="min-h-screen bg-void text-white/90">
      <header className="sticky top-0 z-50 border-b border-green-dark bg-void/95 backdrop-blur px-[8vw] py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl">Private Dashboard</h1>
          <p className="font-mono text-[9px] uppercase tracking-widest text-green-muted">Edit content without coding</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={save} className="font-mono text-[9px] uppercase tracking-widest px-4 py-2 border border-green-dark hover:border-acid text-green-muted hover:text-acid transition-colors">
            {saved ? 'Saved ✓' : 'Save'}
          </button>
          <button type="button" onClick={publish} className="font-mono text-[9px] uppercase tracking-widest px-4 py-2 border border-acid text-acid hover:bg-acid hover:text-void transition-colors">
            Publish JSON
          </button>
          <button type="button" onClick={logout} className="font-mono text-[9px] uppercase tracking-widest px-4 py-2 text-green-muted hover:text-acid transition-colors">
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
            className={`font-mono text-[10px] uppercase tracking-widest transition-colors ${tab === t.id ? 'text-acid' : 'text-green-muted hover:text-acid-dim'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="px-[8vw] py-10 max-w-3xl pb-24">
        {tab === 'music' && (
          <div className="space-y-6">
            <p className="font-mono text-[10px] text-green-muted uppercase tracking-widest">Releases</p>
            {draft.releases.map((r, i) => (
              <div key={i} className="grid gap-2 border border-green-dark p-4">
                <input className={inputClass} placeholder="Title" value={r.title} onChange={(e) => { const releases = [...draft.releases]; releases[i] = { ...r, title: e.target.value }; setDraft({ ...draft, releases }) }} />
                <div className="grid grid-cols-2 gap-2">
                  <input className={inputClass} placeholder="Label" value={r.label} onChange={(e) => { const releases = [...draft.releases]; releases[i] = { ...r, label: e.target.value }; setDraft({ ...draft, releases }) }} />
                  <input className={inputClass} placeholder="Year" value={r.year} onChange={(e) => { const releases = [...draft.releases]; releases[i] = { ...r, year: e.target.value }; setDraft({ ...draft, releases }) }} />
                </div>
                <input className={inputClass} placeholder="Type (EP, Single...)" value={r.type} onChange={(e) => { const releases = [...draft.releases]; releases[i] = { ...r, type: e.target.value }; setDraft({ ...draft, releases }) }} />
                <input className={inputClass} placeholder="URL (optional)" value={r.url || ''} onChange={(e) => { const releases = [...draft.releases]; releases[i] = { ...r, url: e.target.value }; setDraft({ ...draft, releases }) }} />
                <input className={inputClass} placeholder="Artwork URL (optional)" value={r.imageUrl || ''} onChange={(e) => { const releases = [...draft.releases]; releases[i] = { ...r, imageUrl: e.target.value }; setDraft({ ...draft, releases }) }} />
                <button type="button" onClick={() => setDraft({ ...draft, releases: draft.releases.filter((_, j) => j !== i) })} className="font-mono text-[9px] text-green-muted hover:text-acid text-left">Remove</button>
              </div>
            ))}
            <button type="button" onClick={() => setDraft({ ...draft, releases: [...draft.releases, emptyRelease()] })} className="font-mono text-[10px] uppercase tracking-widest text-acid">+ Add release</button>
          </div>
        )}

        {tab === 'mixes' && (
          <div className="space-y-6">
            {draft.mixes.map((m, i) => (
              <div key={i} className="grid gap-2 border border-green-dark p-4">
                <input className={inputClass} placeholder="Title" value={m.title} onChange={(e) => { const mixes = [...draft.mixes]; mixes[i] = { ...m, title: e.target.value }; setDraft({ ...draft, mixes }) }} />
                <input className={inputClass} placeholder="URL" value={m.href} onChange={(e) => { const mixes = [...draft.mixes]; mixes[i] = { ...m, href: e.target.value }; setDraft({ ...draft, mixes }) }} />
                <input className={inputClass} placeholder="Type" value={m.type || ''} onChange={(e) => { const mixes = [...draft.mixes]; mixes[i] = { ...m, type: e.target.value }; setDraft({ ...draft, mixes }) }} />
                <input className={inputClass} placeholder="Artwork URL (optional)" value={m.imageUrl || ''} onChange={(e) => { const mixes = [...draft.mixes]; mixes[i] = { ...m, imageUrl: e.target.value }; setDraft({ ...draft, mixes }) }} />
                <button type="button" onClick={() => setDraft({ ...draft, mixes: draft.mixes.filter((_, j) => j !== i) })} className="font-mono text-[9px] text-green-muted hover:text-acid text-left">Remove</button>
              </div>
            ))}
            <button type="button" onClick={() => setDraft({ ...draft, mixes: [...draft.mixes, emptyMix()] })} className="font-mono text-[10px] uppercase tracking-widest text-acid">+ Add mix</button>
          </div>
        )}

        {tab === 'gigs' && (
          <GigEditor gigs={draft.vridianGigs} onChange={(vridianGigs) => setDraft({ ...draft, vridianGigs })} inputClass={inputClass} />
        )}

        {tab === 'dfta' && (
          <GigEditor gigs={draft.dftaGigs} onChange={(dftaGigs) => setDraft({ ...draft, dftaGigs })} inputClass={inputClass} />
        )}

        {tab === 'posts' && (
          <div className="space-y-6">
            {draft.posts.map((p, i) => (
              <div key={p.id} className="grid gap-2 border border-green-dark p-4">
                <input className={inputClass} placeholder="Title" value={p.title} onChange={(e) => { const posts = [...draft.posts]; posts[i] = { ...p, title: e.target.value }; setDraft({ ...draft, posts }) }} />
                <textarea className={inputClass + ' min-h-[80px]'} placeholder="Body" value={p.body} onChange={(e) => { const posts = [...draft.posts]; posts[i] = { ...p, body: e.target.value }; setDraft({ ...draft, posts }) }} />
                <input className={inputClass} placeholder="URL (optional)" value={p.url || ''} onChange={(e) => { const posts = [...draft.posts]; posts[i] = { ...p, url: e.target.value }; setDraft({ ...draft, posts }) }} />
                <button type="button" onClick={() => setDraft({ ...draft, posts: draft.posts.filter((_, j) => j !== i) })} className="font-mono text-[9px] text-green-muted hover:text-acid text-left">Remove</button>
              </div>
            ))}
            <button type="button" onClick={() => setDraft({ ...draft, posts: [...draft.posts, emptyPost()] })} className="font-mono text-[10px] uppercase tracking-widest text-acid">+ Add post</button>
          </div>
        )}

        {tab === 'social' && (
          <div className="space-y-6">
            <textarea
              className={inputClass + ' min-h-[100px]'}
              placeholder="Bio"
              value={draft.artist.bio}
              onChange={(e) => setDraft({ ...draft, artist: { ...draft.artist, bio: e.target.value } })}
            />
            {draft.socialLinks.map((s, i) => (
              <div key={i} className="grid grid-cols-2 gap-2 border border-green-dark p-4">
                <input className={inputClass} placeholder="Label" value={s.label} onChange={(e) => { const socialLinks = [...draft.socialLinks]; socialLinks[i] = { ...s, label: e.target.value }; setDraft({ ...draft, socialLinks }) }} />
                <input className={inputClass} placeholder="URL" value={s.href} onChange={(e) => { const socialLinks = [...draft.socialLinks]; socialLinks[i] = { ...s, href: e.target.value }; setDraft({ ...draft, socialLinks }) }} />
                <button type="button" onClick={() => setDraft({ ...draft, socialLinks: draft.socialLinks.filter((_, j) => j !== i) })} className="col-span-2 font-mono text-[9px] text-green-muted hover:text-acid text-left">Remove</button>
              </div>
            ))}
            <button type="button" onClick={() => setDraft({ ...draft, socialLinks: [...draft.socialLinks, emptySocial()] })} className="font-mono text-[10px] uppercase tracking-widest text-acid">+ Add link</button>
          </div>
        )}

        <p className="mt-12 font-mono text-[9px] text-green-dark uppercase tracking-widest leading-relaxed">
          Save = instant preview on this browser. Publish JSON = download content.json → replace assets/content.json on your host (no full rebuild needed).
        </p>
      </div>
    </div>
  )
}

function GigEditor({ gigs, onChange, inputClass }: { gigs: Gig[]; onChange: (g: Gig[]) => void; inputClass: string }) {
  return (
    <div className="space-y-6">
      {gigs.map((g, i) => (
        <div key={i} className="grid gap-2 border border-green-dark p-4">
          <input className={inputClass} placeholder="Date (DD.MM.YY)" value={g.date} onChange={(e) => { const next = [...gigs]; next[i] = { ...g, date: e.target.value }; onChange(next) }} />
          <input className={inputClass} placeholder="Artists" value={g.artists} onChange={(e) => { const next = [...gigs]; next[i] = { ...g, artists: e.target.value }; onChange(next) }} />
          <input className={inputClass} placeholder="Venue" value={g.venue} onChange={(e) => { const next = [...gigs]; next[i] = { ...g, venue: e.target.value }; onChange(next) }} />
          <input className={inputClass} placeholder="Time" value={g.time} onChange={(e) => { const next = [...gigs]; next[i] = { ...g, time: e.target.value }; onChange(next) }} />
          <label className="flex items-center gap-2 font-mono text-[9px] text-green-muted uppercase">
            <input type="checkbox" checked={g.past} onChange={(e) => { const next = [...gigs]; next[i] = { ...g, past: e.target.checked }; onChange(next) }} />
            Past event
          </label>
          <button type="button" onClick={() => onChange(gigs.filter((_, j) => j !== i))} className="font-mono text-[9px] text-green-muted hover:text-acid text-left">Remove</button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...gigs, emptyGig()])} className="font-mono text-[10px] uppercase tracking-widest text-acid">+ Add gig</button>
    </div>
  )
}
