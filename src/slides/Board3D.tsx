import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, Text } from '@react-three/drei'
import * as THREE from 'three'
import { slides } from '../data/slides'
import type { Net, Slide } from '../data/types'

type GoalData = Extract<Slide, { type: 'goal' }>
const goals = slides.filter((s): s is GoalData => s.type === 'goal')

const NET_HEX: Record<Net, string> = { 1: '#3f8f31', 2: '#1b7fb5', 3: '#c41f27', 4: '#8a6239' }
const FONT = '/fonts/martian-mono-600.woff'

const BOARD = { w: 9.6, d: 6.2, h: 0.14 }
const TOP = BOARD.h / 2
const LANE_Z = [-1.95, -0.65, 0.65, 1.95]
const CHIP_X = -3.55
const TRACE_X0 = -2.85
const TRACE_X1 = 3.25
const RAIL_X = 3.62

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1)
const easeOut = (v: number) => 1 - Math.pow(1 - clamp01(v), 4)
const easeOutBack = (v: number) => {
  const x = clamp01(v)
  const c1 = 1.5
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
}
/** progress of a phase between t0 and t1 seconds */
const ph = (t: number, t0: number, t1: number) => clamp01((t - t0) / (t1 - t0))

const copper = new THREE.MeshStandardMaterial({ color: '#c27a3f', metalness: 0.75, roughness: 0.3 })
const gold = new THREE.MeshStandardMaterial({ color: '#d9ad4c', metalness: 1, roughness: 0.22 })
const pkg = new THREE.MeshStandardMaterial({ color: '#1d211f', metalness: 0.1, roughness: 0.55 })
const pin = new THREE.MeshStandardMaterial({ color: '#c9ccc8', metalness: 0.9, roughness: 0.3 })
const mask = new THREE.MeshStandardMaterial({ color: '#eef2ea', metalness: 0, roughness: 0.62 })
const ceramic = new THREE.MeshStandardMaterial({ color: '#b99a6a', metalness: 0.1, roughness: 0.6 })

function Lane({ g, i, clock }: { g: GoalData; i: number; clock: React.MutableRefObject<number> }) {
  const z = LANE_Z[i]
  const n = g.items.length
  const trace = useRef<THREE.Mesh>(null)
  const chip = useRef<THREE.Group>(null)
  const pads = useRef<(THREE.Mesh | null)[]>([])
  const pulses = useRef<(THREE.Mesh | null)[]>([])
  const len = TRACE_X1 - TRACE_X0
  const color = NET_HEX[g.net]
  const pulseMat = useMemo(() => new THREE.MeshBasicMaterial({ color, toneMapped: false }), [color])
  const pulseHalo = useMemo(() => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, toneMapped: false }), [color])
  const padXs = useMemo(() => Array.from({ length: n }, (_, k) => TRACE_X0 + 0.55 + (k * (len - 1.1)) / Math.max(n - 1, 1)), [n, len])

  useFrame(() => {
    const t = clock.current
    const s = 0.4 * i
    // copper trace grows from the chip toward the rail
    const p = easeOut(ph(t, 1.0 + s * 0.6, 2.2 + s * 0.6))
    if (trace.current) {
      trace.current.scale.x = Math.max(p, 0.0001)
      trace.current.position.x = TRACE_X0 + (len * p) / 2
    }
    // chip drops into place
    const c = easeOutBack(ph(t, 2.0 + s * 0.5, 2.75 + s * 0.5))
    if (chip.current) {
      chip.current.position.y = TOP + 0.09 + (1 - c) * 2.4
      chip.current.visible = t > 1.9 + s * 0.5
    }
    // pads pop
    pads.current.forEach((m, k) => {
      if (!m) return
      const q = easeOutBack(ph(t, 2.6 + s * 0.4 + k * 0.06, 3.0 + s * 0.4 + k * 0.06))
      m.scale.setScalar(Math.max(q, 0.0001))
    })
    // current pulses travelling into the Ijadah rail
    pulses.current.forEach((m, k) => {
      if (!m) return
      const start = 3.7 + i * 0.25
      if (t < start) {
        m.visible = false
        return
      }
      m.visible = true
      const cyc = ((t - start) * 0.32 + k / pulses.current.length) % 1
      m.position.x = TRACE_X0 + cyc * (RAIL_X - TRACE_X0)
    })
  })

  return (
    <group>
      <mesh ref={trace} material={copper} position={[TRACE_X0, TOP + 0.006, z]} castShadow={false}>
        <boxGeometry args={[len, 0.012, 0.075]} />
      </mesh>
      {padXs.map((x, k) => (
        <mesh key={k} ref={(m) => void (pads.current[k] = m)} position={[x, TOP + 0.014, z]} material={gold} rotation={[0, 0, 0]}>
          <cylinderGeometry args={[0.105, 0.105, 0.024, 28]} />
        </mesh>
      ))}
      {[0, 1].map((k) => (
        <group key={k} position={[0, TOP + 0.06, z]}>
          <mesh ref={(m) => void (pulses.current[k] = m)} material={pulseMat}>
            <sphereGeometry args={[0.07, 20, 20]} />
          </mesh>
        </group>
      ))}
      <group ref={chip} position={[CHIP_X, TOP + 2.5, z]}>
        <mesh material={pkg} castShadow>
          <boxGeometry args={[1.0, 0.16, 0.9]} />
        </mesh>
        {Array.from({ length: 5 }, (_, k) => (
          <group key={k}>
            <mesh material={pin} position={[-0.36 + k * 0.18, -0.05, 0.5]}>
              <boxGeometry args={[0.07, 0.04, 0.16]} />
            </mesh>
            <mesh material={pin} position={[-0.36 + k * 0.18, -0.05, -0.5]}>
              <boxGeometry args={[0.07, 0.04, 0.16]} />
            </mesh>
          </group>
        ))}
        <mesh position={[-0.36, 0.083, -0.3]} material={pulseHalo}>
          <cylinderGeometry args={[0.06, 0.06, 0.004, 20]} />
        </mesh>
        <Text font={FONT} fontSize={0.2} color="#e9ede7" position={[0.06, 0.082, 0.04]} rotation={[-Math.PI / 2, 0, 0]} anchorX="center" anchorY="middle">
          {g.code}
        </Text>
      </group>
      {/* decoupling capacitors beside each chip */}
      <mesh material={ceramic} position={[CHIP_X + 0.85, TOP + 0.04, z - 0.32]}>
        <boxGeometry args={[0.16, 0.08, 0.09]} />
      </mesh>
      <mesh material={ceramic} position={[CHIP_X + 0.85, TOP + 0.04, z + 0.32]}>
        <boxGeometry args={[0.16, 0.08, 0.09]} />
      </mesh>
    </group>
  )
}

function Scene({ reduced }: { reduced: boolean }) {
  const clock = useRef(reduced ? 99 : 0)
  const root = useRef<THREE.Group>(null)
  const boardRef = useRef<THREE.Mesh>(null)
  const rail = useRef<THREE.Mesh>(null)
  const label = useRef<THREE.Group>(null)

  useFrame((state, dt) => {
    if (!reduced) clock.current += Math.min(dt, 0.05)
    const t = clock.current
    const b = easeOut(ph(t, 0, 1.1))
    if (root.current) {
      root.current.rotation.y = 0.42 + (1 - b) * -0.6 + (reduced ? 0 : Math.sin(t * 0.25) * 0.03) + state.pointer.x * 0.05
      root.current.rotation.x = (1 - b) * 0.25 - state.pointer.y * 0.04
      root.current.position.y = (1 - b) * -1.2
    }
    if (boardRef.current) {
      const m = boardRef.current.material as THREE.MeshStandardMaterial
      m.opacity = b
    }
    const r = easeOut(ph(t, 3.1, 3.7))
    if (rail.current) rail.current.scale.z = Math.max(r, 0.0001)
    if (label.current) label.current.visible = t > 3.4
  })

  const boardMat = useMemo(() => {
    const m = mask.clone()
    m.transparent = true
    return m
  }, [])

  return (
    <group ref={root}>
      <mesh ref={boardRef} material={boardMat} receiveShadow>
        <boxGeometry args={[BOARD.w, BOARD.h, BOARD.d]} />
      </mesh>
      {/* mounting holes */}
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sz], k) => (
        <mesh key={k} material={gold} position={[sx * (BOARD.w / 2 - 0.32), TOP + 0.004, sz * (BOARD.d / 2 - 0.32)]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.13, 0.045, 12, 32]} />
        </mesh>
      ))}
      {goals.map((g, i) => (
        <Lane key={g.id} g={g} i={i} clock={clock} />
      ))}
      <mesh ref={rail} material={gold} position={[RAIL_X, TOP + 0.012, 0]}>
        <boxGeometry args={[0.16, 0.02, 4.4]} />
      </mesh>
      <group ref={label}>
        <mesh material={pkg} position={[RAIL_X + 0.5, TOP + 0.17, 0]} castShadow>
          <boxGeometry args={[0.46, 0.34, 1.5]} />
        </mesh>
        {Array.from({ length: 6 }, (_, k) => (
          <mesh key={k} material={gold} position={[RAIL_X + 0.5, TOP + 0.345, -0.55 + k * 0.22]}>
            <cylinderGeometry args={[0.05, 0.05, 0.01, 16]} />
          </mesh>
        ))}
        <Text font={FONT} fontSize={0.17} color="#18201b" position={[RAIL_X + 0.02, TOP + 0.004, 2.55]} rotation={[-Math.PI / 2, 0, 0]} anchorX="center">
          J1 IJADAH 2026
        </Text>
      </group>
      <Text font={FONT} fontSize={0.15} color="#5d6a61" position={[-BOARD.w / 2 + 0.75, TOP + 0.003, BOARD.d / 2 - 0.3]} rotation={[-Math.PI / 2, 0, 0]} anchorX="left">
        SVC-EE REV 2026
      </Text>
    </group>
  )
}

export default function Board3D({ reduced, onFailed }: { reduced: boolean; onFailed?: () => void }) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 8.2, 9.4], fov: 40 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ camera, gl }) => {
        camera.lookAt(0, -0.4, 0.4)
        gl.domElement.addEventListener('webglcontextlost', () => onFailed?.(), { once: true })
      }}
      aria-hidden
    >
      <hemisphereLight args={['#ffffff', '#dfe6da', 0.9]} />
      <directionalLight position={[4, 9, 5]} intensity={1.5} castShadow shadow-mapSize={[1024, 1024]} />
      <Environment resolution={128}>
        <Lightformer intensity={2.2} position={[0, 6, -3]} scale={[12, 4, 1]} rotation={[Math.PI / 3, 0, 0]} />
        <Lightformer intensity={1.2} position={[-6, 3, 2]} scale={[4, 8, 1]} rotation={[0, Math.PI / 2, 0]} />
        <Lightformer intensity={1} position={[6, 3, 2]} scale={[4, 8, 1]} rotation={[0, -Math.PI / 2, 0]} />
      </Environment>
      <Scene reduced={reduced} />
      <ContactShadows position={[0, -0.2, 0]} opacity={0.32} scale={14} blur={2.6} far={3} />
    </Canvas>
  )
}
