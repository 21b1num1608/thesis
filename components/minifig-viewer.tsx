'use client'

import { useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import * as THREE from 'three'

export type ZoneColors = {
  hair: string
  face: string
  skin: string
  shirt: string
  pants: string
  shoes: string
}

// ─── Individual body parts ─────────────────────────────────────────────────────

function Minifigure({ colors }: { colors: ZoneColors }) {
  const skinMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: colors.face, roughness: 0.28, metalness: 0.04 }),
    [colors.face]
  )
  const hairMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: colors.hair, roughness: 0.68, metalness: 0.06 }),
    [colors.hair]
  )
  const shirtMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: colors.shirt, roughness: 0.42, metalness: 0.04 }),
    [colors.shirt]
  )
  const pantsMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: colors.pants, roughness: 0.44, metalness: 0.02 }),
    [colors.pants]
  )
  const shoesMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: colors.shoes, roughness: 0.58, metalness: 0.02 }),
    [colors.shoes]
  )

  // Head center at y=5.55, radius=0.6, height=1.4 → top=6.25, bottom=4.85
  // Face front at z=+0.60 (cylinder surface at x=0)

  return (
    <group>

      {/* ── SHOES (y 0–0.38) ── */}
      <mesh position={[-0.33, 0.19, 0.12]} castShadow receiveShadow material={shoesMat}>
        <boxGeometry args={[0.58, 0.38, 1.08]} />
      </mesh>
      <mesh position={[0.33, 0.19, 0.12]} castShadow receiveShadow material={shoesMat}>
        <boxGeometry args={[0.58, 0.38, 1.08]} />
      </mesh>

      {/* ── LEGS / PANTS (y 0.38–2.38) ── */}
      <mesh position={[-0.33, 1.38, 0]} castShadow receiveShadow material={pantsMat}>
        <boxGeometry args={[0.56, 2.0, 0.88]} />
      </mesh>
      <mesh position={[0.33, 1.38, 0]} castShadow receiveShadow material={pantsMat}>
        <boxGeometry args={[0.56, 2.0, 0.88]} />
      </mesh>

      {/* ── HIP connector (y 2.38–2.88) ── */}
      <mesh position={[0, 2.63, 0]} castShadow receiveShadow material={pantsMat}>
        <boxGeometry args={[1.26, 0.5, 0.88]} />
      </mesh>

      {/* ── TORSO / SHIRT (y 2.88–4.58) ── */}
      <mesh position={[0, 3.73, 0]} castShadow receiveShadow material={shirtMat}>
        <boxGeometry args={[1.36, 1.7, 0.96]} />
      </mesh>

      {/* Shoulder joint spheres */}
      <mesh position={[-0.75, 4.42, 0]} castShadow material={shirtMat}>
        <sphereGeometry args={[0.24, 12, 10]} />
      </mesh>
      <mesh position={[0.75, 4.42, 0]} castShadow material={shirtMat}>
        <sphereGeometry args={[0.24, 12, 10]} />
      </mesh>

      {/* ── LEFT ARM ── */}
      <group position={[-0.93, 3.68, 0]} rotation={[0, 0, 0.13]}>
        <mesh castShadow material={shirtMat}>
          <cylinderGeometry args={[0.22, 0.2, 1.22, 10]} />
        </mesh>
        {/* Left hand */}
        <mesh position={[0, -0.8, 0]} castShadow material={skinMat}>
          <cylinderGeometry args={[0.18, 0.16, 0.4, 10]} />
        </mesh>
      </group>

      {/* ── RIGHT ARM ── */}
      <group position={[0.93, 3.68, 0]} rotation={[0, 0, -0.13]}>
        <mesh castShadow material={shirtMat}>
          <cylinderGeometry args={[0.22, 0.2, 1.22, 10]} />
        </mesh>
        {/* Right hand */}
        <mesh position={[0, -0.8, 0]} castShadow material={skinMat}>
          <cylinderGeometry args={[0.18, 0.16, 0.4, 10]} />
        </mesh>
      </group>

      {/* ── NECK (y 4.58–4.9) ── */}
      <mesh position={[0, 4.74, 0]} castShadow material={skinMat}>
        <cylinderGeometry args={[0.28, 0.31, 0.32, 12]} />
      </mesh>

      {/* ── HEAD — cylindrical, center y=5.55 ── */}
      <mesh position={[0, 5.55, 0]} castShadow receiveShadow material={skinMat}>
        <cylinderGeometry args={[0.6, 0.63, 1.4, 24]} />
      </mesh>

      {/* Head top stud */}
      <mesh position={[0, 6.38, 0]} castShadow material={skinMat}>
        <cylinderGeometry args={[0.24, 0.24, 0.26, 16]} />
      </mesh>

      {/* ── EYES  (just proud of cylinder surface z≈0.60) ── */}
      {/* Left eye */}
      <mesh position={[-0.21, 5.75, 0.6]} castShadow>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.35} />
      </mesh>
      {/* Right eye */}
      <mesh position={[0.21, 5.75, 0.6]} castShadow>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.35} />
      </mesh>
      {/* Shine dots (upper-right of each eye) */}
      <mesh position={[-0.16, 5.8, 0.67]}>
        <sphereGeometry args={[0.038, 6, 6]} />
        <meshStandardMaterial color="#ffffff" roughness={0.15} />
      </mesh>
      <mesh position={[0.26, 5.8, 0.67]}>
        <sphereGeometry args={[0.038, 6, 6]} />
        <meshStandardMaterial color="#ffffff" roughness={0.15} />
      </mesh>

      {/* ── SMILE — half torus, rotated π to curve downward ── */}
      <mesh position={[0, 5.32, 0.64]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.17, 0.04, 8, 22, Math.PI]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.4} />
      </mesh>

      {/* ── HAIR ── */}
      {/* Top dome */}
      <mesh position={[0, 6.48, 0.05]} castShadow material={hairMat}>
        <sphereGeometry args={[0.68, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
      </mesh>
      {/* Back fill — covers rear of head below the dome */}
      <mesh position={[0, 6.08, -0.25]} scale={[1.0, 0.74, 0.86]} castShadow material={hairMat}>
        <sphereGeometry args={[0.64, 14, 10]} />
      </mesh>
      {/* Side fills */}
      <mesh position={[-0.56, 6.0, 0.0]} scale={[0.38, 0.7, 0.7]} castShadow material={hairMat}>
        <sphereGeometry args={[0.68, 10, 8]} />
      </mesh>
      <mesh position={[0.56, 6.0, 0.0]} scale={[0.38, 0.7, 0.7]} castShadow material={hairMat}>
        <sphereGeometry args={[0.68, 10, 8]} />
      </mesh>

    </group>
  )
}

// ─── Canvas wrapper ────────────────────────────────────────────────────────────

export default function MinifigViewer({ colors }: { colors: ZoneColors }) {
  return (
    <Canvas
      shadows
      camera={{ position: [4, 4, 10], fov: 38 }}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[5, 12, 8]}
        intensity={1.35}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-6, 6, -4]} intensity={0.38} />
      {/* Front fill light so face features are visible */}
      <directionalLight position={[0, 3, 14]} intensity={0.42} />

      {/* Center figure vertically */}
      <group position={[0, -3.5, 0]}>
        <Minifigure colors={colors} />
      </group>

      <OrbitControls
        target={[0, 0, 0]}
        enablePan
        enableZoom
        enableRotate
        minDistance={4}
        maxDistance={28}
      />
      <Environment preset="city" />
    </Canvas>
  )
}
