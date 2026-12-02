import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { Group, Mesh } from 'three'

/* A memory module assembling on a white solder-mask PCB: board, then packages, then gold fingers. */

const CHIPS = 8
const FINGERS = 40
const W = 5.6
const H = 1.45

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3)

function Module({ reduce }: { reduce: boolean }) {
  const t0 = useRef<number | null>(null)
  const pcb = useRef<Mesh>(null)
  const chips = useRef<(Mesh | null)[]>([])
  const traces = useRef<Group>(null)
  const fingers = useRef<Group>(null)

  useFrame((state) => {
    if (t0.current === null) t0.current = state.clock.elapsedTime
    const t = reduce ? 100 : state.clock.elapsedTime - t0.current
    const p = ease(t / 0.9)
    pcb.current?.scale.set(0.2 + 0.8 * p, p, 1)
    if (traces.current) traces.current.scale.set(1, ease((t - 0.7) / 0.6), 1)
    chips.current.forEach((m, i) => {
      if (!m) return
      const q = ease((t - 1.0 - i * 0.1) / 0.55)
      m.position.z = 0.08 + (1 - q) * 1.4
      m.scale.setScalar(Math.max(0.001, q))
    })
    if (fingers.current) {
      const q = ease((t - 2.0) / 0.6)
      fingers.current.position.y = -H / 2 + 0.17 - (1 - q) * 0.4
      fingers.current.scale.set(1, Math.max(0.001, q), 1)
    }
    if (t < 3) state.invalidate()
  })

  const chipW = 0.5
  const gap = (W - 0.6 - CHIPS * chipW) / (CHIPS - 1)
  return (
    <group rotation={[-0.55, 0.0, 0]}>
      <mesh ref={pcb}>
        <boxGeometry args={[W, H, 0.07]} />
        <meshStandardMaterial color="#eef2ea" roughness={0.55} />
      </mesh>
      <group ref={traces}>
        {Array.from({ length: CHIPS }, (_, i) => {
          const x = -W / 2 + 0.3 + chipW / 2 + i * (chipW + gap)
          return (
            <group key={i}>
              <mesh position={[x - 0.12, -0.42, 0.037]}>
                <boxGeometry args={[0.025, 0.36, 0.004]} />
                <meshStandardMaterial color="#b8743a" metalness={0.5} roughness={0.4} />
              </mesh>
              <mesh position={[x + 0.12, -0.42, 0.037]}>
                <boxGeometry args={[0.025, 0.36, 0.004]} />
                <meshStandardMaterial color="#b8743a" metalness={0.5} roughness={0.4} />
              </mesh>
            </group>
          )
        })}
      </group>
      {Array.from({ length: CHIPS }, (_, i) => {
        const x = -W / 2 + 0.3 + chipW / 2 + i * (chipW + gap)
        return (
          <mesh
            key={i}
            ref={(m) => {
              chips.current[i] = m
            }}
            position={[x, 0.16, 0.08]}
          >
            <boxGeometry args={[chipW, 0.66, 0.09]} />
            <meshStandardMaterial color="#1d211f" roughness={0.45} />
          </mesh>
        )
      })}
      <group ref={fingers} position={[0, -H / 2 + 0.17, 0]}>
        {Array.from({ length: FINGERS }, (_, i) => {
          const x = -W / 2 + 0.22 + i * ((W - 0.44) / (FINGERS - 1))
          if (Math.abs(x + 0.62) < 0.08) return null
          return (
            <mesh key={i} position={[x, 0, 0.0]}>
              <boxGeometry args={[0.075, 0.26, 0.078]} />
              <meshStandardMaterial color="#d2a646" metalness={0.75} roughness={0.3} />
            </mesh>
          )
        })}
      </group>
    </group>
  )
}

/** Keeps the whole module in frame at any aspect ratio (phones are narrow). */
function Fit() {
  const { camera, size, invalidate } = useThree()
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height)
    const half = Math.tan((36 / 2) * (Math.PI / 180))
    const z = Math.max(6.1, (W * 1.1) / 2 / half / aspect)
    camera.position.set(0, 0, z)
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, size, invalidate])
  return null
}

export default function Module3D({ reduce }: { reduce: boolean }) {
  return (
    <Canvas frameloop="demand" dpr={[1, 1.75]} camera={{ position: [0, 0, 6.1], fov: 36 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[2.5, 3, 5]} intensity={2.2} />
      <directionalLight position={[-3, -2, 3]} intensity={0.6} />
      <Fit />
      <Module reduce={reduce} />
      <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.6} minPolarAngle={Math.PI / 3} maxPolarAngle={(2 * Math.PI) / 3} minAzimuthAngle={-Math.PI / 3} maxAzimuthAngle={Math.PI / 3} />
    </Canvas>
  )
}
