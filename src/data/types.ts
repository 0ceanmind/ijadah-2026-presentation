import type { L } from '../i18n'

export type Net = 1 | 2 | 3 | 4

export type ImageMedia = {
  kind: 'image'
  id: string
  /** file base name in /media/img and /media/full */
  file: string
  w: number
  h: number
  alt: L
}

export type VideoMedia = {
  kind: 'video'
  id: string
  file: string
  w: number
  h: number
  duration: number
  alt: L
}

export type MaterialMedia = {
  kind: 'material'
  id: string
  material: 'memory' | 'jfet' | 'logisim'
  title: L
  subtitle: L
}

export type Media = ImageMedia | VideoMedia | MaterialMedia

export type Probe = {
  /** "شاهد على الإنجاز رقم ..." label, verbatim */
  label: L
  text: L
  date?: L
  link?: { href: string; text: string }
  media: Media[]
  /** achievement number this probe is wired to (as labelled in the source) */
  achievement: number
}

export type Slide =
  | { type: 'cover'; id: string }
  | { type: 'map'; id: string }
  | {
      type: 'goal'
      id: string
      net: Net
      code: string
      title: L
      classification?: L
      items: L[]
      /** achievement index (1-based) -> evidence slide id */
      evidence: Record<number, string>
    }
  | {
      type: 'evidence'
      id: string
      net: Net
      code: string
      heading?: L
      probes: Probe[]
    }
  | { type: 'closing'; id: string }
