// Simple line icons drawn with SVG. Decorative only: always aria-hidden,
// so the text next to an icon carries the meaning.
const PATHS = {
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  upload: <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />,
  speaker: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </>
  ),
  stop: <rect x="6.5" y="6.5" width="11" height="11" rx="1" fill="currentColor" stroke="none" />,
  alert: <path d="M12 4l9 16H3zM12 10v4.5M12 17.2v.3" />,
  play: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" />,
  marker: <path d="M12 5l7 12H5z" fill="currentColor" stroke="none" />,
  circle: <circle cx="12" cy="12" r="6" />,
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 19.5c1.2-3.3 3.9-5 7-5s5.8 1.7 7 5" />
    </>
  ),
  replay: (
    <>
      <path d="M4 14a8.5 8.5 0 1 0 8.5-8.5" fill="none" strokeWidth="2.6" strokeLinecap="butt" />
      <path d="M5 5.5l7-4v8z" fill="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </>
  ),
}

export default function Icon({ name, size = '1.1em', className = '' }) {
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  )
}
