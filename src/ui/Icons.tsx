/* Authored icon set: 24px grid, 1.75 stroke, round caps. */
type P = { size?: number; className?: string }
const base = (size = 22) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
})

export const IconChevron = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M9 5l7 7-7 7" />
  </svg>
)
export const IconClose = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)
/** board map: chip with pins */
export const IconBoard = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <rect x="7" y="7" width="10" height="10" rx="1.5" />
    <path d="M10 4v3M14 4v3M10 17v3M14 17v3M4 10h3M4 14h3M17 10h3M17 14h3" />
  </svg>
)
export const IconFullscreen = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
)
export const IconPlay = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" />
  </svg>
)
export const IconPause = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M8 5v14M16 5v14" strokeWidth={3} />
  </svg>
)
export const IconSound = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M4 10v4h4l5 4V6l-5 4H4z" />
    <path d="M16.5 9a4 4 0 010 6M19 6.5a7.5 7.5 0 010 11" />
  </svg>
)
export const IconMute = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M4 10v4h4l5 4V6l-5 4H4z" />
    <path d="M17 10l4 4M21 10l-4 4" />
  </svg>
)
export const IconZoomIn = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4 4M8.5 11h5M11 8.5v5" />
  </svg>
)
export const IconZoomOut = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4 4M8.5 11h5" />
  </svg>
)
export const IconExternal = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" />
  </svg>
)
/** probe: oscilloscope probe tip */
export const IconProbe = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M14.5 3.5l6 6-5 5-6-6zM9.5 8.5L4 14l2 2-2.5 4.5L8 18l2 2 5.5-5.5" />
  </svg>
)
export const IconDoc = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M6 3h8l4 4v14H6z" />
    <path d="M14 3v4h4M9 12h6M9 16h6" />
  </svg>
)
export const IconSlides = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <rect x="3" y="4" width="18" height="12" rx="1.5" />
    <path d="M12 16v4M8 20h8" />
  </svg>
)
export const IconCircuit = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M3 8h5M3 16h5M8 5v14h3a7 7 0 000-14zM18 12h3" />
  </svg>
)
