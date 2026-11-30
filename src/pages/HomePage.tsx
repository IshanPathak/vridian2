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
 * Order of an artist page: where to see him next, then the music, then the
 * proof (live photos), then the story, then how to reach him.
 */
export default function HomePage({ isMobile }: Props) {
  return (
    <>
      <Hero isMobile={isMobile} />
      <Gigs />
      <Discography />
      <MixList />
      <PhotoStrip />
      <Bio />
      <LearnTeaser />
      <Social />
    </>
  )
}
