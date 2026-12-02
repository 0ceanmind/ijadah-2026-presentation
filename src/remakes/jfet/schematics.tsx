import { createContext, useContext, type ReactNode } from 'react'
import { SvgSym } from './sym'

/*
 * The three bias circuits of the source document, redrawn on the board:
 * copper traces, ENIG pads at nodes, silkscreen ink labels.
 * Colour roles follow the source figures: currents blue (net-2 arrows),
 * voltage drops red (net-3 text), node voltages green (net-1 traces and pads).
 * Every element belongs to a named part so a formula can light the parts it uses.
 */

type HotCtx = { hot: ReadonlySet<string> }
const Hot = createContext<HotCtx>({ hot: new Set() })

function P({ id, children }: { id: string | string[]; children: ReactNode }) {
  const { hot } = useContext(Hot)
  const ids = Array.isArray(id) ? id : [id]
  const on = ids.some((i) => hot.has(i))
  const cls = 'jf-p' + (on ? ' is-hot' : hot.size > 0 ? ' is-dim' : '')
  return <g className={cls}>{children}</g>
}

/** A trace: a soft gold halo underneath (shown when hot) and the copper line that draws on. */
function W({ d, kind = 'cu' }: { d: string; kind?: 'cu' | 'node' | 'ink' }) {
  return (
    <>
      <path className="jf-halo" d={d} />
      <path className={`jf-w jf-w-${kind}`} d={d} pathLength={1} />
    </>
  )
}

const zigV = (x: number, y1: number, y2: number) => {
  const n = 6
  const step = (y2 - y1) / n
  let d = `M${x} ${y1}`
  for (let i = 0; i < n; i++) {
    const yy = y1 + step * (i + 0.5)
    d += ` L${x + (i % 2 === 0 ? 10 : -10)} ${yy}`
  }
  return d + ` L${x} ${y2}`
}
const zigH = (x1: number, x2: number, y: number) => {
  const n = 6
  const step = (x2 - x1) / n
  let d = `M${x1} ${y}`
  for (let i = 0; i < n; i++) {
    const xx = x1 + step * (i + 0.5)
    d += ` L${xx} ${y + (i % 2 === 0 ? -10 : 10)}`
  }
  return d + ` L${x2} ${y}`
}

function Ground({ x, y }: { x: number; y: number }) {
  return <path className="jf-w jf-w-ink jf-gnd" d={`M${x - 16} ${y} h32 M${x - 10} ${y + 7} h20 M${x - 4} ${y + 14} h8`} pathLength={1} />
}

function Pad({ x, y, tone = 'gold' }: { x: number; y: number; tone?: 'gold' | 'node' }) {
  return <circle className={`jf-pad jf-pad-${tone}`} cx={x} cy={y} r={5.5} />
}

/** Current arrow: blue stroke, label in ink. Vertical (down) or horizontal (right). */
function Arrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const down = x1 === x2
  const head = down ? `M${x2 - 6} ${y2 - 10} L${x2} ${y2} L${x2 + 6} ${y2 - 10}` : `M${x2 - 10} ${y2 - 6} L${x2} ${y2} L${x2 - 10} ${y2 + 6}`
  return (
    <>
      <path className="jf-halo" d={`M${x1} ${y1} L${x2} ${y2}`} />
      <path className="jf-arrow" d={`M${x1} ${y1} L${x2} ${y2} ${head}`} />
    </>
  )
}

/** Polarity marks and a red voltage label on the right of a vertical element. */
function Drop({ x, yTop, yLabel, yBot, sub }: { x: number; yTop: number; yLabel: number; yBot: number; sub: string }) {
  return (
    <>
      <text className="jf-pol" x={x + 14} y={yTop} textAnchor="middle">+</text>
      <SvgSym className="jf-vlab" x={x} y={yLabel} base="V" sub={sub} size={16} />
      <text className="jf-pol" x={x + 14} y={yBot} textAnchor="middle">&#8722;</text>
    </>
  )
}

/** n-channel JFET in a round package; returns the drawing only, leads are traces. */
function Jfet({ x, cy }: { x: number; cy: number }) {
  const ch = x - 16
  return (
    <>
      <circle className="jf-pkg" cx={x - 8} cy={cy} r={44} />
      <path className="jf-halo" d={`M${ch} ${cy - 28} V${cy + 28}`} />
      <path className="jf-chan" d={`M${ch} ${cy - 28} V${cy + 28}`} />
      <path className="jf-arrowhead" d={`M${ch - 2} ${cy} L${ch - 15} ${cy - 7} L${ch - 15} ${cy + 7} Z`} />
    </>
  )
}

function Label({ x, y, children, anchor = 'start' }: { x: number; y: number; children: string; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <text className="jf-lab" x={x} y={y} textAnchor={anchor}>
      {children}
    </text>
  )
}

function Frame({ hot, vb, title, children }: { hot: ReadonlySet<string>; vb: string; title: string; children: ReactNode }) {
  return (
    <Hot.Provider value={{ hot }}>
      <svg className="jf-sch" viewBox={vb} role="img" aria-label={title}>
        {children}
      </svg>
    </Hot.Provider>
  )
}

const X = 305

export function DividerCircuit({ hot }: { hot: ReadonlySet<string> }) {
  const L = 130
  const cy = 300
  return (
    <Frame hot={hot} vb="0 0 440 530" title="FET voltage divider bias circuit">
      <P id="VDD">
        <W d={`M240 34 V70`} />
        <circle className="jf-term" cx={240} cy={28} r={6} />
        <SvgSym className="jf-lab" x={226} y={34} base="V" sub="DD" anchor="end" />
        <W d={`M${L} 70 H${X}`} />
        <Pad x={240} y={70} />
      </P>
      <P id="R1">
        <W d={`M${L} 70 V100`} />
        <path className="jf-halo" d={zigV(L, 100, 190)} />
        <path className="jf-w jf-w-ink" d={zigV(L, 100, 190)} pathLength={1} />
        <SvgSym className="jf-lab" x={110} y={150} base="R" sub="1" anchor="end" />
      </P>
      <P id="VR1">
        <text className="jf-pol" x={30} y={118} textAnchor="middle">+</text>
        <SvgSym className="jf-vlab" x={12} y={152} base="V" sub="R1" size={16} />
        <text className="jf-pol" x={30} y={190} textAnchor="middle">&#8722;</text>
      </P>
      <P id="IR1">
        <Arrow x1={162} y1={110} x2={162} y2={178} />
        <SvgSym className="jf-lab" x={172} y={150} base="I" sub="R1" />
      </P>
      <P id={['R1', 'R2', 'VG']}>
        <W d={`M${L} 190 V340`} />
        <Pad x={L} y={cy} />
      </P>
      <P id={['VG', 'gate']}>
        <W d={`M${L} ${cy} H${X - 31}`} kind="node" />
        <Pad x={215} y={cy} tone="node" />
      </P>
      <P id="VG">
        <SvgSym className="jf-lab" x={215} y={332} base="V" sub="G" anchor="middle" />
      </P>
      <P id="R2">
        <path className="jf-halo" d={zigV(L, 340, 430)} />
        <path className="jf-w jf-w-ink" d={zigV(L, 340, 430)} pathLength={1} />
        <W d={`M${L} 430 V482`} />
        <Ground x={L} y={482} />
        <SvgSym className="jf-lab" x={110} y={392} base="R" sub="2" anchor="end" />
      </P>
      <P id="VR2">
        <text className="jf-pol" x={30} y={358} textAnchor="middle">+</text>
        <SvgSym className="jf-vlab" x={12} y={392} base="V" sub="R2" size={16} />
        <text className="jf-pol" x={30} y={430} textAnchor="middle">&#8722;</text>
      </P>
      <P id="IR2">
        <Arrow x1={162} y1={350} x2={162} y2={418} />
        <SvgSym className="jf-lab" x={172} y={392} base="I" sub="R2" />
      </P>

      <P id="RD">
        <W d={`M${X} 70 V95`} />
        <path className="jf-halo" d={zigV(X, 95, 175)} />
        <path className="jf-w jf-w-ink" d={zigV(X, 95, 175)} pathLength={1} />
        <SvgSym className="jf-lab" x={287} y={142} base="R" sub="D" anchor="end" />
      </P>
      <P id="ID">
        <Arrow x1={330} y1={102} x2={330} y2={168} />
        <SvgSym className="jf-lab" x={338} y={142} base="I" sub="D" />
      </P>
      <P id="VRD">
        <Drop x={374} yTop={108} yLabel={144} yBot={180} sub="RD" />
      </P>
      <P id={['VD', 'D', 'RD']}>
        <W d={`M${X} 175 V225`} />
      </P>
      <P id={['D', 'JFET']}>
        <W d={`M${X} 225 V${cy - 18} H${X - 16}`} />
      </P>
      <P id="VD">
        <W d={`M${X} 225 H390`} kind="node" />
        <SvgSym className="jf-lab" x={396} y={231} base="V" sub="D" />
      </P>
      <P id="D">
        <Pad x={X} y={225} />
        <Label x={290} y={220} anchor="end">D</Label>
      </P>
      <P id="JFET">
        <Jfet x={X} cy={cy} />
      </P>
      <P id={['G', 'gate']}>
        <Label x={246} y={287} anchor="end">G</Label>
      </P>
      <P id="VDS">
        <Drop x={374} yTop={270} yLabel={306} yBot={342} sub="DS" />
      </P>
      <P id={['S', 'JFET']}>
        <W d={`M${X - 16} ${cy + 18} H${X} V380`} />
      </P>
      <P id="VS">
        <W d={`M${X} 380 H390`} kind="node" />
        <SvgSym className="jf-lab" x={396} y={386} base="V" sub="S" />
      </P>
      <P id="S">
        <Pad x={X} y={380} />
        <Label x={290} y={392} anchor="end">S</Label>
      </P>
      <P id="RS">
        <W d={`M${X} 380 V405`} />
        <path className="jf-halo" d={zigV(X, 405, 475)} />
        <path className="jf-w jf-w-ink" d={zigV(X, 405, 475)} pathLength={1} />
        <W d={`M${X} 475 V500`} />
        <Ground x={X} y={500} />
        <SvgSym className="jf-lab" x={287} y={446} base="R" sub="S" anchor="end" />
      </P>
      <P id="IS">
        <Arrow x1={330} y1={410} x2={330} y2={472} />
        <SvgSym className="jf-lab" x={338} y={446} base="I" sub="S" />
      </P>
      <P id="VRS">
        <Drop x={374} yTop={414} yLabel={449} yBot={484} sub="RS" />
      </P>
    </Frame>
  )
}

export function SelfCircuit({ hot }: { hot: ReadonlySet<string> }) {
  const cy = 270
  const L = 130
  return (
    <Frame hot={hot} vb="0 0 440 490" title="FET self-bias circuit">
      <P id="VDD">
        <circle className="jf-term" cx={X} cy={28} r={6} />
        <SvgSym className="jf-lab" x={290} y={34} base="V" sub="DD" anchor="end" />
        <W d={`M${X} 34 V70`} />
      </P>
      <P id="RD">
        <path className="jf-halo" d={zigV(X, 70, 150)} />
        <path className="jf-w jf-w-ink" d={zigV(X, 70, 150)} pathLength={1} />
        <SvgSym className="jf-lab" x={287} y={116} base="R" sub="D" anchor="end" />
      </P>
      <P id="ID">
        <Arrow x1={330} y1={78} x2={330} y2={142} />
        <SvgSym className="jf-lab" x={338} y={116} base="I" sub="D" />
      </P>
      <P id="VRD">
        <Drop x={374} yTop={84} yLabel={118} yBot={152} sub="RD" />
      </P>
      <P id={['VD', 'D', 'RD']}>
        <W d={`M${X} 150 V195`} />
      </P>
      <P id={['D', 'JFET']}>
        <W d={`M${X} 195 V${cy - 18} H${X - 16}`} />
      </P>
      <P id="VD">
        <W d={`M${X} 195 H390`} kind="node" />
        <SvgSym className="jf-lab" x={396} y={201} base="V" sub="D" />
      </P>
      <P id="D">
        <Pad x={X} y={195} />
        <Label x={290} y={190} anchor="end">D</Label>
      </P>
      <P id="JFET">
        <Jfet x={X} cy={cy} />
      </P>
      <P id={['VG', 'gate', 'RG']}>
        <W d={`M${L} ${cy} H${X - 31}`} kind="node" />
        <Pad x={L} y={cy} />
      </P>
      <P id="VG">
        <Pad x={215} y={cy} tone="node" />
        <SvgSym className="jf-lab" x={215} y={302} base="V" sub="G" rest=" = 0" anchor="middle" />
      </P>
      <P id={['G', 'gate']}>
        <Label x={246} y={257} anchor="end">G</Label>
      </P>
      <P id="IG">
        <Arrow x1={140} y1={246} x2={196} y2={246} />
        <SvgSym className="jf-lab" x={140} y={234} base="I" sub="G" rest={" \u2248 0"} />
      </P>
      <P id="RG">
        <W d={`M${L} ${cy} V300`} />
        <path className="jf-halo" d={zigV(L, 300, 380)} />
        <path className="jf-w jf-w-ink" d={zigV(L, 300, 380)} pathLength={1} />
        <W d={`M${L} 380 V420`} />
        <Ground x={L} y={420} />
        <SvgSym className="jf-lab" x={150} y={346} base="R" sub="G" />
      </P>
      <P id="VDS">
        <Drop x={374} yTop={240} yLabel={276} yBot={312} sub="DS" />
      </P>
      <P id={['S', 'JFET']}>
        <W d={`M${X - 16} ${cy + 18} H${X} V345`} />
      </P>
      <P id="VS">
        <W d={`M${X} 345 H390`} kind="node" />
        <SvgSym className="jf-lab" x={396} y={351} base="V" sub="S" />
      </P>
      <P id="S">
        <Pad x={X} y={345} />
        <Label x={290} y={357} anchor="end">S</Label>
      </P>
      <P id="RS">
        <W d={`M${X} 345 V370`} />
        <path className="jf-halo" d={zigV(X, 370, 440)} />
        <path className="jf-w jf-w-ink" d={zigV(X, 370, 440)} pathLength={1} />
        <W d={`M${X} 440 V462`} />
        <Ground x={X} y={462} />
        <SvgSym className="jf-lab" x={287} y={411} base="R" sub="S" anchor="end" />
      </P>
      <P id="IS">
        <Arrow x1={330} y1={376} x2={330} y2={436} />
        <SvgSym className="jf-lab" x={338} y={411} base="I" sub="S" />
      </P>
      <P id="VRS">
        <Drop x={374} yTop={380} yLabel={414} yBot={448} sub="RS" />
      </P>
    </Frame>
  )
}

export function FixedCircuit({ hot }: { hot: ReadonlySet<string> }) {
  const cy = 285
  const B = 90
  return (
    <Frame hot={hot} vb="0 0 440 490" title="FET fixed-bias circuit">
      <P id="VDD">
        <circle className="jf-term" cx={X} cy={28} r={6} />
        <SvgSym className="jf-lab" x={290} y={34} base="V" sub="DD" anchor="end" />
        <W d={`M${X} 34 V80`} />
      </P>
      <P id="RD">
        <path className="jf-halo" d={zigV(X, 80, 160)} />
        <path className="jf-w jf-w-ink" d={zigV(X, 80, 160)} pathLength={1} />
        <SvgSym className="jf-lab" x={287} y={126} base="R" sub="D" anchor="end" />
      </P>
      <P id="ID">
        <Arrow x1={330} y1={88} x2={330} y2={152} />
        <SvgSym className="jf-lab" x={338} y={126} base="I" sub="D" />
      </P>
      <P id="VRD">
        <Drop x={374} yTop={94} yLabel={128} yBot={162} sub="RD" />
      </P>
      <P id={['VD', 'D', 'RD']}>
        <W d={`M${X} 160 V205`} />
      </P>
      <P id={['D', 'JFET']}>
        <W d={`M${X} 205 V${cy - 18} H${X - 16}`} />
      </P>
      <P id="VD">
        <W d={`M${X} 205 H390`} kind="node" />
        <SvgSym className="jf-lab" x={396} y={211} base="V" sub="D" />
      </P>
      <P id="D">
        <Pad x={X} y={205} />
        <Label x={290} y={200} anchor="end">D</Label>
      </P>
      <P id="JFET">
        <Jfet x={X} cy={cy} />
      </P>
      <P id={['G', 'gate']}>
        <Label x={250} y={268} anchor="end">G</Label>
      </P>
      <P id="VDS">
        <Drop x={374} yTop={254} yLabel={290} yBot={326} sub="DS" />
      </P>
      <P id={['S', 'src', 'JFET']}>
        <W d={`M${X - 16} ${cy + 18} H${X} V452`} />
        <Ground x={X} y={452} />
      </P>
      <P id={['S', 'src']}>
        <Label x={290} y={350} anchor="end">S</Label>
      </P>
      <P id={['VG', 'gate', 'VGG']}>
        <W d={`M${B} ${cy} H118`} />
        <W d={`M202 ${cy} H${X - 31}`} kind="node" />
        <Pad x={B} y={cy} />
      </P>
      <P id={['RG', 'VG']}>
        <path className="jf-halo" d={zigH(118, 202, cy)} />
        <path className="jf-w jf-w-ink" d={zigH(118, 202, cy)} pathLength={1} />
        <SvgSym className="jf-lab" x={160} y={318} base="R" sub="G" anchor="middle" />
      </P>
      <P id="VG">
        <Pad x={226} y={cy} tone="node" />
        <SvgSym className="jf-lab" x={226} y={316} base="V" sub="G" anchor="middle" />
      </P>
      <P id="IG">
        <Arrow x1={118} y1={256} x2={182} y2={256} />
        <SvgSym className="jf-lab" x={118} y={244} base="I" sub="G" rest={" \u2248 0"} />
      </P>
      <P id="VGG">
        <W d={`M${B} ${cy} V350`} />
        <path className="jf-halo" d={`M${B - 11} 350 H${B + 11} M${B - 22} 366 H${B + 22}`} />
        <path className="jf-cell" d={`M${B - 11} 350 H${B + 11}`} />
        <path className="jf-cell jf-cell-long" d={`M${B - 22} 366 H${B + 22}`} />
        <W d={`M${B} 366 V430`} />
        <Ground x={B} y={430} />
        <text className="jf-pol" x={B - 36} y={354} textAnchor="middle">&#8722;</text>
        <text className="jf-pol" x={B - 36} y={378} textAnchor="middle">+</text>
        <SvgSym className="jf-lab" x={B + 30} y={366} base="V" sub="GG" />
      </P>
    </Frame>
  )
}
