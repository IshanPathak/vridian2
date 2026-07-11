import Releases from './Releases'
import Mixes from './Mixes'

export default function Music() {
  return (
    <div id="music">
      <Releases />
      <div
        className="h-24 pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, #080f08 0%, #050805 100%)',
        }}
      />
      <Mixes />
    </div>
  )
}
