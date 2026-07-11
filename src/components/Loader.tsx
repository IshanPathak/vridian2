interface Props {
  progress: number
  visible: boolean
}

export default function Loader({ progress, visible }: Props) {
  return (
    <div
      className={`fixed inset-0 z-[99999] flex flex-col items-center justify-center gap-6
                     bg-void transition-opacity duration-700
                     ${visible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
    >
      <h1 className="font-display text-8xl tracking-widest text-white/90">VRIDIAN</h1>
      <div className="w-48 h-px bg-green-dark overflow-hidden">
        <div
          className="h-full transition-[width] duration-300 ease-out"
          style={{
            width: `${progress}%`,
            background: '#7fff00',
            boxShadow: '0 0 12px rgba(127,255,0,0.6)',
          }}
        />
      </div>
      <p className="font-mono text-xs tracking-widest text-green-muted">
        {progress < 100 ? 'Loading' : 'Ready'}
      </p>
    </div>
  )
}
