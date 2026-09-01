/**
 * Persistent fixed layers that never leave the viewport — scanlines, gloom and
 * vignette. They are what makes the page feel like one continuous surface
 * rather than a stack of unrelated sections.
 */
export default function Atmosphere() {
  return (
    <div aria-hidden className="fixed inset-0 z-[90] pointer-events-none">
      {/* CRT scanlines — barely there, but they unify every section */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, rgba(255,255,255,0.030) 0px, rgba(255,255,255,0.030) 1px, transparent 1px, transparent 3px)',
          mixBlendMode: 'overlay',
        }}
      />
      {/* Gloom — weight at the top and bottom edges */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.42) 0%, transparent 16%, transparent 84%, rgba(0,0,0,0.46) 100%)',
        }}
      />
      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 78% 68% at 50% 50%, transparent 42%, rgba(0,0,0,0.44) 100%)',
        }}
      />
    </div>
  )
}
