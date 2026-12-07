import { useMemo, useRef, useLayoutEffect } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import type { ElementData } from '../data/elements'
import { getCategoryInfo, neutronsOf } from '../data/elements'

let glowTexture: THREE.CanvasTexture | null = null

function getGlowTexture() {
  if (glowTexture) return glowTexture
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, 'rgba(255,255,255,1)')
  gradient.addColorStop(0.22, 'rgba(255,255,255,0.7)')
  gradient.addColorStop(0.55, 'rgba(255,255,255,0.16)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  glowTexture = new THREE.CanvasTexture(canvas)
  glowTexture.needsUpdate = true
  return glowTexture
}

interface Layout {
  nucleusRadius: number
  radii: number[]
  maxRadius: number
  nucleonSize: number
  electronSize: number
}

function buildLayout(element: ElementData): Layout {
  const neutrons = neutronsOf(element)
  const nucleons = element.number + neutrons
  const nucleusRadius = Math.min(1.55, 0.58 + Math.cbrt(nucleons) * 0.17)
  const shells = element.shells.length > 0 ? element.shells : [1]
  const base = nucleusRadius + 0.95
  const gap = 0.92
  const radii = shells.map((_, index) => base + index * gap)
  const maxRadius = radii[radii.length - 1]
  return {
    nucleusRadius,
    radii,
    maxRadius,
    nucleonSize: Math.min(0.3, (nucleusRadius * 1.45) / Math.cbrt(Math.max(1, nucleons))),
    electronSize: 0.085,
  }
}

const SHELL_HUES = [192, 207, 222, 238, 255, 274, 294]

function shellPalette(depth: number) {
  const hue = SHELL_HUES[depth % SHELL_HUES.length]
  return {
    ring: `hsl(${hue}, 76%, 70%)`,
    core: `hsl(${hue}, 88%, 86%)`,
    emissive: `hsl(${hue}, 86%, 58%)`,
    glow: `hsl(${hue}, 84%, 64%)`,
  }
}

function packNucleons(count: number, radius: number): [number, number, number][] {
  const points: [number, number, number][] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count
    const y = 1 - 2 * t
    const ring = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = golden * i
    const fill = Math.cbrt((i + 0.5) / count)
    const jitter = 1 + 0.07 * Math.sin(i * 12.9898)
    points.push([
      Math.cos(theta) * ring * fill * radius * jitter,
      y * fill * radius * jitter,
      Math.sin(theta) * ring * fill * radius * jitter,
    ])
  }
  return points
}

function Nucleus({
  protons,
  neutrons,
  radius,
  nucleonSize,
  accent,
}: {
  protons: number
  neutrons: number
  radius: number
  nucleonSize: number
  accent: string
}) {
  const protonRef = useRef<THREE.InstancedMesh>(null)
  const neutronRef = useRef<THREE.InstancedMesh>(null)
  const total = protons + neutrons

  useLayoutEffect(() => {
    const points = packNucleons(total, radius)
    const dummy = new THREE.Object3D()

    const isProton: boolean[] = new Array(total).fill(false)
    for (let i = 0; i < protons; i++) isProton[i] = true
    let seed = 1 + total * 7
    const random = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff
      return seed / 0x7fffffff
    }
    for (let i = total - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      const swap = isProton[i]
      isProton[i] = isProton[j]
      isProton[j] = swap
    }

    const protonMesh = protonRef.current
    const neutronMesh = neutronRef.current
    let protonIndex = 0
    let neutronIndex = 0

    for (let i = 0; i < total; i++) {
      const point = points[i]
      dummy.position.set(point[0], point[1], point[2])
      dummy.updateMatrix()
      if (isProton[i]) {
        protonMesh?.setMatrixAt(protonIndex, dummy.matrix)
        protonIndex++
      } else {
        neutronMesh?.setMatrixAt(neutronIndex, dummy.matrix)
        neutronIndex++
      }
    }

    if (protonMesh) {
      protonMesh.instanceMatrix.needsUpdate = true
      protonMesh.computeBoundingSphere()
    }
    if (neutronMesh) {
      neutronMesh.instanceMatrix.needsUpdate = true
      neutronMesh.computeBoundingSphere()
    }
  }, [protons, neutrons, total, radius])

  return (
    <group>
      <sprite scale={[radius * 3.2, radius * 3.2, 1]}>
        <spriteMaterial
          map={getGlowTexture()}
          color={accent}
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
      <instancedMesh ref={protonRef} args={[undefined, undefined, Math.max(1, protons)]} castShadow={false}>
        <sphereGeometry args={[nucleonSize, 14, 14]} />
        <meshStandardMaterial
          color="#ff6b81"
          emissive="#ff2d55"
          emissiveIntensity={1.1}
          roughness={0.35}
          metalness={0.15}
          toneMapped={false}
        />
      </instancedMesh>
      {neutrons > 0 && (
        <instancedMesh ref={neutronRef} args={[undefined, undefined, Math.max(1, neutrons)]} castShadow={false}>
          <sphereGeometry args={[nucleonSize, 14, 14]} />
          <meshStandardMaterial
            color="#7aa7ff"
            emissive="#3b82f6"
            emissiveIntensity={0.7}
            roughness={0.4}
            metalness={0.2}
            toneMapped={false}
          />
        </instancedMesh>
      )}
      <pointLight color={accent} intensity={radius * 6} distance={radius * 14} decay={2} />
    </group>
  )
}

function ElectronShell({
  index,
  depth,
  radius,
  count,
  size,
}: {
  index: number
  depth: number
  radius: number
  count: number
  size: number
}) {
  const spinRef = useRef<THREE.Group>(null)
  const glow = getGlowTexture()
  const palette = shellPalette(depth)
  const tilt = useMemo<[number, number, number]>(() => {
    const a = index * 1.37
    return [Math.sin(a) * 0.8, Math.cos(a * 1.6) * 0.55, Math.sin(a * 0.7) * 0.5]
  }, [index])
  const speed = 0.6 / (1 + index * 0.38)
  const positions = useMemo<[number, number, number][]>(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2
      return [Math.cos(angle) * radius, Math.sin(angle) * radius, 0]
    })
  }, [count, radius])

  useFrame((_, delta) => {
    if (spinRef.current) spinRef.current.rotation.z += delta * speed
  })

  return (
    <group rotation={tilt}>
      <mesh>
        <torusGeometry args={[radius, 0.007, 6, 160]} />
        <meshBasicMaterial color={palette.ring} transparent opacity={0.22} />
      </mesh>
      <group ref={spinRef}>
        {positions.map((position, i) => (
          <group key={i} position={position}>
            <mesh>
              <sphereGeometry args={[size, 12, 12]} />
              <meshStandardMaterial
                color={palette.core}
                emissive={palette.emissive}
                emissiveIntensity={1.8}
                roughness={0.25}
                metalness={0}
                toneMapped={false}
              />
            </mesh>
            <sprite scale={[size * 7, size * 7, 1]}>
              <spriteMaterial
                map={glow}
                color={palette.glow}
                transparent
                opacity={0.85}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </sprite>
          </group>
        ))}
      </group>
    </group>
  )
}

function Atom({ element, accent }: { element: ElementData; accent: string }) {
  const groupRef = useRef<THREE.Group>(null)
  const layout = useMemo(() => buildLayout(element), [element])
  const neutrons = neutronsOf(element)
  const shells = element.shells.length > 0 ? element.shells : [1]

  useFrame((state) => {
    if (!groupRef.current) return
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.14
    groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.09) * 0.16
  })

  return (
    <group ref={groupRef}>
      <Nucleus
        protons={element.number}
        neutrons={neutrons}
        radius={layout.nucleusRadius}
        nucleonSize={layout.nucleonSize}
        accent={accent}
      />
      {shells.map((count, index) => (
        <ElectronShell
          key={index}
          index={index}
          depth={shells.length - 1 - index}
          radius={layout.radii[index]}
          count={count}
          size={layout.electronSize}
        />
      ))}
    </group>
  )
}

function CameraRig({ distance }: { distance: number }) {
  const { camera } = useThree()
  useLayoutEffect(() => {
    camera.position.set(0, 0, distance)
    camera.updateProjectionMatrix()
  }, [camera, distance])
  return null
}

export default function AtomCanvas({ element }: { element: ElementData }) {
  const layout = useMemo(() => buildLayout(element), [element])
  const category = getCategoryInfo(element.category)
  const distance = layout.maxRadius * 2.05 + 2.7

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0, distance], fov: 45, near: 0.1, far: 400 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      <CameraRig distance={distance} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[6, 8, 6]} intensity={0.9} />
      <directionalLight position={[-6, -4, -6]} intensity={0.35} color="#7aa7ff" />
      <Stars radius={120} depth={60} count={900} factor={3} saturation={0} fade speed={0.4} />
      <Atom element={element} accent={category.color} />
      <OrbitControls
        makeDefault
        autoRotate
        autoRotateSpeed={0.7}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={layout.maxRadius * 0.7}
        maxDistance={layout.maxRadius * 4 + 8}
      />
    </Canvas>
  )
}
