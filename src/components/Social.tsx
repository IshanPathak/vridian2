import { motion } from 'framer-motion'
import { useContent } from '../context/ContentContext'

export default function Social() {
  const { content } = useContent()
  const { artist, socialLinks, posts } = content

  return (
    <section id="social" className="relative min-h-screen bg-deep flex flex-col">
      <div className="flex-1 px-[8vw] pt-[15vh] pb-20 flex flex-col justify-center max-w-2xl">
        <span className="block font-mono text-[10px] tracking-[0.25em] uppercase text-green-muted mb-6">
          Connect
        </span>

        <motion.h2
          initial={{ y: 30 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-white/90 leading-[0.9] mb-10"
          style={{ fontSize: 'clamp(50px, 6vw, 100px)' }}
        >
          Social
        </motion.h2>

        <a
          href={artist.soundcloud}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-3 font-mono text-[10px] tracking-[0.2em] uppercase text-green-muted hover:text-acid border border-green-dark hover:border-acid px-5 py-3 mb-14 transition-colors"
        >
          SoundCloud ↗
        </a>

        {posts.length > 0 && (
          <div className="mb-14 space-y-6">
            {posts.map((post) => (
              <div key={post.id} className="border-l-2 border-acid-dim pl-4">
                <p className="font-body text-white/80 text-sm">{post.title}</p>
                {post.body && <p className="font-body text-white/50 text-sm mt-2">{post.body}</p>}
                {post.url && (
                  <a href={post.url} target="_blank" rel="noreferrer" className="font-mono text-[9px] text-acid mt-2 inline-block">
                    Read more ↗
                  </a>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 gap-10 mb-14">
          {[
            { type: 'General', email: artist.email },
            { type: 'Bookings & Management', email: artist.booking },
          ].map((c) => (
            <motion.div
              key={c.type}
              initial={{ y: 16 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7 }}
            >
              <span className="block font-mono text-[9px] tracking-[0.25em] uppercase text-green-muted mb-2">
                {c.type}
              </span>
              <a
                href={`mailto:${c.email}`}
                className="font-body text-white/85 hover:text-acid transition-colors border-b border-green-dark pb-1 hover:border-acid"
                style={{ fontSize: 'clamp(14px, 1.2vw, 18px)' }}
              >
                {c.email}
              </a>
            </motion.div>
          ))}
        </div>

        <div className="flex flex-wrap gap-8">
          {socialLinks.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[9px] tracking-[0.2em] uppercase text-green-muted hover:text-acid transition-colors"
            >
              {l.label}
            </a>
          ))}
        </div>
      </div>

      <footer
        className="border-t border-green-dark px-[8vw] py-6 flex flex-col sm:flex-row justify-between gap-3
                       font-mono text-[10px] tracking-widest uppercase text-green-dark"
      >
        <span>© 2025 VRIDIAN — All Rights Reserved</span>
        <span>{artist.city}</span>
      </footer>
    </section>
  )
}
