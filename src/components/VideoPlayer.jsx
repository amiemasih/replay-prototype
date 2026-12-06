import { forwardRef } from 'react'
import Icon from './Icon.jsx'

// Shows the real uploaded video when we have it (same browser session),
// otherwise a placeholder. Markers use a shape + text label, never color alone.
const VideoPlayer = forwardRef(function VideoPlayer({ src, label, markers = [], duration = 10 }, ref) {
  return (
    <figure className="video">
      {src ? (
        <video ref={ref} src={src} controls playsInline aria-label={label} />
      ) : (
        <div className="video-placeholder" role="img" aria-label={`Video: ${label}`}>
          <span className="play" aria-hidden="true">
            <Icon name="play" />
          </span>
          <span>{label}</span>
        </div>
      )}
      {markers.length > 0 && (
        <div className="timeline" aria-label="Coach markers on the video">
          <div className="track" aria-hidden="true">
            {markers.map((m, i) => (
              <span
                key={i}
                className="marker"
                style={{ left: `${Math.min(95, (toSeconds(m.time) / duration) * 100)}%` }}
              >
                <Icon name="marker" size="0.8rem" />
              </span>
            ))}
          </div>
          <ul className="marker-list">
            {markers.map((m, i) => (
              <li key={i}>
                <Icon name="marker" size="0.7rem" className="marker-icon" /> <strong>{m.time}</strong> {m.label}
              </li>
            ))}
          </ul>
        </div>
      )}
    </figure>
  )
})

export function toSeconds(t) {
  const [m, s] = String(t).split(':').map(Number)
  return (m || 0) * 60 + (s || 0)
}

export default VideoPlayer
