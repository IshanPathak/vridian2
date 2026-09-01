import { navigateTo } from '../lib/routing'

/** Short Home teaser — one job: invite into the classroom. */
export default function LearnTeaser() {
  return (
    <section
      id="learn"
      className="relative bg-void border-y border-white/10 py-[12vh] px-[6vw]"
    >
      <div className="mx-auto max-w-5xl flex flex-col md:flex-row md:items-end md:justify-between gap-10">
        <div className="max-w-xl">
          <span className="block font-mono text-[10px] tracking-[0.25em] uppercase text-acid/70 mb-5">
            07 ———— Classroom
          </span>
          <h2
            className="font-display text-white/95 leading-[0.92] tracking-tight mb-5"
            style={{ fontSize: 'clamp(36px, 6vw, 72px)' }}
          >
            Learn with VRIDIAN.
          </h2>
          <p className="font-body text-white/50 text-[15px] sm:text-base leading-relaxed max-w-md">
            Sound design, DJ craft, and production — coursework for students who want the
            booth and the headphones to agree.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigateTo('learn')}
          className="self-start md:self-auto font-mono text-[11px] tracking-[0.2em] uppercase
                     px-6 py-3 border border-acid text-acid hover:bg-acid hover:text-void
                     transition-colors duration-300"
        >
          Enter the classroom →
        </button>
      </div>
    </section>
  )
}
