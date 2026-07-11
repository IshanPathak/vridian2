import Hero from '../components/Hero'
import Music from '../components/Music'
import Gigs from '../components/Gigs'
import Social from '../components/Social'

interface Props {
  isMobile: boolean
}

export default function HomePage({ isMobile }: Props) {
  return (
    <>
      <Hero isMobile={isMobile} />
      <Music />
      <Gigs />
      <Social />
    </>
  )
}
