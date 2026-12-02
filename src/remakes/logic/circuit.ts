/**
 * Netlist of the evidence circuit, transcribed from source/main/image9.png (Logisim screenshot, 800x445).
 *
 * The screenshot has three unlabelled input pins and an unlabelled output wire. The names A, B, C
 * (pins top to bottom), F (output) and the designators U1..U8 are ours, added for teaching.
 *
 *   U1 NOT(A)          top inverter, fed from the first junction on A
 *   U2 NOT(B)          second inverter, fed from the junction on B
 *   U3 NOT(C)          bottom inverter, fed from the junction on C
 *   U4 NOR(B, C)       OR shape with output bubble; B from its junction, C straight from its pin
 *   U5 AND(U1, U2)     top AND
 *   U6 OR(U3, A)       bottom OR (no bubble); A arrives on the long vertical from its junction
 *   U7 NOR(U5, U4)     middle gate, OR shape with output bubble
 *   U8 AND(U7, U6)     final AND, drives the output wire F
 *
 * Unused stubs on the gate bodies are spare Logisim inputs and are not part of the netlist.
 * The screenshot shows A = B = C = 0, where light wires carry 1 and dark wires carry 0;
 * evaluating this netlist at 000 reproduces those shades (U1..U6 = 1, U7 = 0, F = 0).
 */

export type Bit = 0 | 1
export type InputId = 'A' | 'B' | 'C'
export type GateId = 'U1' | 'U2' | 'U3' | 'U4' | 'U5' | 'U6' | 'U7' | 'U8'
export type NetId = InputId | GateId
export type GateType = 'NOT' | 'AND' | 'OR' | 'NOR'
export type Gate = { id: GateId; type: GateType; inputs: readonly NetId[] }
export type Inputs = Record<InputId, Bit>
export type Values = Record<NetId, Bit>

export const INPUT_IDS: readonly InputId[] = ['A', 'B', 'C']

export const NETLIST: readonly Gate[] = [
  { id: 'U1', type: 'NOT', inputs: ['A'] },
  { id: 'U2', type: 'NOT', inputs: ['B'] },
  { id: 'U3', type: 'NOT', inputs: ['C'] },
  { id: 'U4', type: 'NOR', inputs: ['B', 'C'] },
  { id: 'U5', type: 'AND', inputs: ['U1', 'U2'] },
  { id: 'U6', type: 'OR', inputs: ['U3', 'A'] },
  { id: 'U7', type: 'NOR', inputs: ['U5', 'U4'] },
  { id: 'U8', type: 'AND', inputs: ['U7', 'U6'] },
]

export const OUTPUT_GATE: GateId = 'U8'

const isInput = (n: NetId): n is InputId => n === 'A' || n === 'B' || n === 'C'
const byId = new Map<GateId, Gate>(NETLIST.map((g) => [g.id, g]))
export const gateOf = (id: GateId): Gate => byId.get(id)!

/* Logic level of every net: inputs are 0, a gate is one more than its deepest input. */
const levelCache = new Map<NetId, number>()
function levelOf(n: NetId): number {
  if (isInput(n)) return 0
  const hit = levelCache.get(n)
  if (hit !== undefined) return hit
  const l = 1 + Math.max(...gateOf(n).inputs.map(levelOf))
  levelCache.set(n, l)
  return l
}
export const LEVEL = Object.fromEntries(
  [...INPUT_IDS, ...NETLIST.map((g) => g.id)].map((n) => [n, levelOf(n)]),
) as Record<NetId, number>

/** Evaluation order: by level, then netlist order. */
export const ORDER: readonly Gate[] = [...NETLIST].sort((a, b) => LEVEL[a.id] - LEVEL[b.id])
export const LEVEL_COUNT = Math.max(...NETLIST.map((g) => LEVEL[g.id]))

function apply(type: GateType, ins: Bit[]): Bit {
  switch (type) {
    case 'NOT':
      return ins[0] ? 0 : 1
    case 'AND':
      return ins.every((x) => x === 1) ? 1 : 0
    case 'OR':
      return ins.some((x) => x === 1) ? 1 : 0
    case 'NOR':
      return ins.some((x) => x === 1) ? 0 : 1
  }
}

export function evaluate(inp: Inputs): Values {
  const v = { ...inp } as Values
  for (const g of ORDER) v[g.id] = apply(g.type, g.inputs.map((n) => v[n]))
  return v
}

/* Boolean expressions (prime for NOT, middle dot for AND, plus for OR). */
const exprCache = new Map<NetId, string>()
export function exprOf(n: NetId): string {
  if (isInput(n)) return n
  const hit = exprCache.get(n)
  if (hit) return hit
  const g = gateOf(n)
  const parts = g.inputs.map(exprOf)
  let s: string
  switch (g.type) {
    case 'NOT':
      s = isInput(g.inputs[0]) ? `${parts[0]}'` : `(${parts[0]})'`
      break
    case 'AND':
      s = g.inputs.map((i, k) => (!isInput(i) && gateOf(i).type === 'OR' ? `(${parts[k]})` : parts[k])).join('·')
      break
    case 'OR':
      s = parts.join(' + ')
      break
    case 'NOR':
      s = `(${parts.join(' + ')})'`
      break
  }
  exprCache.set(n, s)
  return s
}

/** The gate's local rule with the actual values substituted, e.g. "(0 + 0)' = 1". */
export function valuesLine(g: Gate, v: Values): string {
  const ins = g.inputs.map((n) => v[n])
  const y = v[g.id]
  switch (g.type) {
    case 'NOT':
      return `${ins[0]}' = ${y}`
    case 'AND':
      return `${ins.join('·')} = ${y}`
    case 'OR':
      return `${ins.join(' + ')} = ${y}`
    case 'NOR':
      return `(${ins.join(' + ')})' = ${y}`
  }
}

export const F_EXPR = exprOf(OUTPUT_GATE)
/** Derived by Boolean algebra from F_EXPR (checked against every row below). */
export const F_SIMPLIFIED = "A·C + B·C'"

export type Row = Inputs & { F: Bit }
export const rowInputs = (i: number): Inputs => ({
  A: ((i >> 2) & 1) as Bit,
  B: ((i >> 1) & 1) as Bit,
  C: (i & 1) as Bit,
})
export const TRUTH: readonly Row[] = Array.from({ length: 8 }, (_, i) => {
  const inp = rowInputs(i)
  return { ...inp, F: evaluate(inp)[OUTPUT_GATE] }
})
export const SIMPLIFIED_OK = TRUTH.every((r) => r.F === ((r.A & r.C) | (r.B & (1 - r.C))))
export const rowIndex = (inp: Inputs) => (inp.A << 2) | (inp.B << 1) | inp.C
