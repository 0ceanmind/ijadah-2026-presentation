/* Verbatim content of the "Computer Memory" deck, read straight from the transcription
   so source spelling, punctuation and typos stay exactly as written. */
import raw from '../../../content/memory-deck.json'

export type TNode = { label: string; children?: TNode[] }
export type Item = { text: string; sub?: boolean }

type RawSlide = {
  n: number
  heading: string | null
  bullets: string[]
  subitems: Record<string, string[]>
  diagram: { kind: string; data: unknown }
}

const deck = raw as unknown as { title: string; date: string; slides: RawSlide[] }

export const deckTitle = deck.title
export const deckDate = deck.date

/** The DRAM sentence is cut off in the source slide; only the transcription marker is removed. */
const clean = (s: string) => s.replace('[unreadable]', '').trimEnd()

export const slideRaw = (n: number) => deck.slides[n - 1]
export const heading = (n: number) => slideRaw(n).heading

/** Bullets with their sub-items interleaved, in reading order; each one is a reveal step. */
export function items(n: number): Item[] {
  const s = slideRaw(n)
  const out: Item[] = []
  s.bullets.forEach((b, i) => {
    out.push({ text: clean(b) })
    for (const sub of s.subitems[String(i)] ?? []) out.push({ text: clean(sub), sub: true })
  })
  return out
}

type FlowData = { nodes: { id: string; label: string }[]; edges: { label_lines?: string[]; transfer?: string; speed?: string }[] }
export const flow = (n: number) => slideRaw(n).diagram.data as FlowData

type TreeData = { caption?: string; root: TNode }
export const tree = (n: number) => slideRaw(n).diagram.data as TreeData

export type Level = { level: string; size: string; latency: string; cost: string | null }
type PyramidData = { axes: { left: { label: string }; right: { label: string } }; levels_top_to_bottom: Level[] }
export const pyramid = () => slideRaw(16).diagram.data as PyramidData

export type TableData = { caption?: string; columns: string[]; rows: string[][] }
export const table = (n: number) => slideRaw(n).diagram.data as TableData

/** First number in a cell such as "1320MHz", "2.5GB/S" or "1.8V". */
export const num = (cell: string) => parseFloat(cell.replace(/[^0-9.]/g, ' ').trim().split(/\s+/)[0])
