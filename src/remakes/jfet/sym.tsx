import { Fragment, type ReactNode } from 'react'

/**
 * Renders the source's LaTeX-ish notation (V_{GS}, (...)^{2}) as real
 * subscripts and superscripts. Everything else passes through untouched.
 */
const TOKEN = /_\{([^}]*)\}|\^\{([^}]*)\}/g

export function sym(text: string, keyBase = 's'): ReactNode {
  const out: ReactNode[] = []
  let last = 0
  let i = 0
  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0
    if (at > last) out.push(<Fragment key={`${keyBase}t${i++}`}>{text.slice(last, at)}</Fragment>)
    if (m[1] !== undefined) out.push(<sub key={`${keyBase}b${i++}`}>{m[1]}</sub>)
    else out.push(<sup key={`${keyBase}p${i++}`}>{m[2]}</sup>)
    last = at + m[0].length
  }
  if (last < text.length) out.push(<Fragment key={`${keyBase}t${i++}`}>{text.slice(last)}</Fragment>)
  return out
}

export function Sym({ children, className }: { children: string; className?: string }) {
  return <span className={className}>{sym(children)}</span>
}

/** Plain-text form for filtering and accessible names: V_{GS} becomes VGS. */
export const plain = (s: string) => s.replace(TOKEN, (_, a, b) => a ?? b ?? '')

/**
 * SVG label with a subscript, laid out with dy shifts (baseline-shift is not
 * reliable across browsers). `rest` is appended at the baseline, e.g. " = 0".
 */
export function SvgSym({
  x,
  y,
  base,
  sub,
  rest,
  anchor = 'start',
  size = 17,
  className,
}: {
  x: number
  y: number
  base: string
  sub?: string
  rest?: string
  anchor?: 'start' | 'middle' | 'end'
  size?: number
  className?: string
}) {
  const subSize = Math.round(size * 0.68)
  const shift = Math.round(size * 0.3)
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} className={className}>
      <tspan>{base}</tspan>
      {sub && (
        <tspan dy={shift} fontSize={subSize}>
          {sub}
        </tspan>
      )}
      {rest && <tspan dy={sub ? -shift : 0}>{rest}</tspan>}
    </text>
  )
}
