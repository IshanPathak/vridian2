/**
 * One fixed layer over the whole page: a soft fall-off toward the corners,
 * like the edge of an OLED panel. Nothing else, so blacks stay true black
 * and text stays sharp.
 */
export default function Atmosphere() {
  return (
    <div
      aria-hidden
      className="fixed inset-0 z-[90] pointer-events-none"
      style={{
        background:
          'radial-gradient(ellipse 90% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.3) 100%)',
      }}
    />
  )
}
