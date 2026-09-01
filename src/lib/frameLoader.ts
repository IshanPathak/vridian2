import { DFTA_FRAMES_FOLDER, DFTA_TOTAL_FRAMES } from './constants'

export function frameSrc(
  index: number,
  folder = DFTA_FRAMES_FOLDER,
  prefix = 'ezgif-frame',
) {
  const num = String(index + 1).padStart(3, '0')
  return `${folder}/${prefix}-${num}.jpg`
}

export function preloadFrames(
  onProgress: (pct: number) => void,
  onComplete: (frames: HTMLImageElement[]) => void,
  options?: { folder?: string; total?: number; prefix?: string },
): () => void {
  const folder = options?.folder ?? DFTA_FRAMES_FOLDER
  const total = options?.total ?? DFTA_TOTAL_FRAMES
  const prefix = options?.prefix ?? 'ezgif-frame'
  const frames: HTMLImageElement[] = new Array(total)
  let loaded = 0
  let cancelled = false

  for (let i = 0; i < total; i++) {
    const img = new Image()
    img.src = frameSrc(i, folder, prefix)

    img.onload = img.onerror = () => {
      if (cancelled) return
      loaded++
      onProgress(loaded / total)
      if (loaded === total) onComplete(frames)
    }

    frames[i] = img
  }

  return () => {
    cancelled = true
  }
}
