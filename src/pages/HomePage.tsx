import Hero from '../components/Hero'
import Bio from '../components/Bio'
import PhotoStrip from '../components/PhotoStrip'
import Gigs from '../components/Gigs'
import Discography from '../components/Discography'
import MixList from '../components/MixList'
import LearnTeaser from '../components/LearnTeaser'
import Social from '../components/Social'

interface Props {
  isMobile: boolean
}

export default function HomePage({ isMobile }: Props) {
  return (
    <>
      <Hero isMobile={isMobile} />
      <Bio />
      <PhotoStrip />
      <Gigs />
      <Discography />
      <MixList />
      <LearnTeaser />
      <Social />
    </>
  )
}
