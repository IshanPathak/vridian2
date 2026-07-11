import { useState } from 'react'
import ReleaseArt from './ReleaseArt'

interface Props {
  title: string
  index: number
  imageUrl?: string
}

export default function ReleaseCover({ title, index, imageUrl }: Props) {
  const [failed, setFailed] = useState(false)

  if (imageUrl && !failed) {
    return (
      <>
        <img
          src={imageUrl}
          alt={`${title} artwork`}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-void via-void/20 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-void/10 group-hover:bg-transparent transition-colors duration-500 pointer-events-none" />
      </>
    )
  }

  return <ReleaseArt title={title} index={index} />
}
