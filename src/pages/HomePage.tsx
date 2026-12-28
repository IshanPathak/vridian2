import Hero from '../components/Hero'
import Gigs from '../components/Gigs'
import Discography from '../components/Discography'
import MixList from '../components/MixList'
import PhotoStrip from '../components/PhotoStrip'
import Bio from '../components/Bio'
import LearnTeaser from '../components/LearnTeaser'
import Social from '../components/Social'

interface Props {
  isMobile: boolean
}

/**
 * Order of an artist page: who he is, where to see him next, the music, the
 * proof (live photos), then how to reach him.
 */
export default function HomePage({ isMobile }: Props) {
  return (
    <>
      <Hero isMobile={isMobile} />
      <Bio />
      <Gigs />
      <Discography />
      <MixList />
      <PhotoStrip />
      <LearnTeaser />
      <Social />
    </>
  )
}
