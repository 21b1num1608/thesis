'use client'

import { useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import * as THREE from 'three'

export type LegoVoxel = {
  x: number
  y: number
  z: number
  color: string
}

// Shared geometries (browser-only, ssr:false ensures this)
const BRICK_GEO = new THREE.BoxGeometry(0.93, 0.93, 0.93)
const STUD_GEO = new THREE.CylinderGeometry(0.19, 0.19, 0.12, 12)

// Material cache keyed by hex color
const matCache = new Map<string, THREE.MeshStandardMaterial>()
function getMat(color: string) {
  if (!matCache.has(color)) {
    matCache.set(color, new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: 0.35,
      metalness: 0.05,
    }))
  }
  return matCache.get(color)!
}

function LegoBrick({ x, y, z, color }: LegoVoxel) {
  const mat = getMat(color)
  return (
    <group position={[x, y, z]}>
      <mesh castShadow receiveShadow geometry={BRICK_GEO} material={mat} />
      <mesh position={[0, 0.525, 0]} castShadow geometry={STUD_GEO} material={mat} />
    </group>
  )
}

export default function LegoViewer({ voxels }: { voxels: LegoVoxel[] }) {
  const bricks = useMemo(
    () => voxels.map((v, i) => <LegoBrick key={i} {...v} />),
    [voxels]
  )

  return (
    <Canvas
      shadows
      camera={{ position: [12, 10, 22], fov: 40 }}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[8, 20, 10]}
        intensity={1.3}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-8, 10, -8]} intensity={0.4} />
      {/* Slight fill from front */}
      <directionalLight position={[0, 5, 15]} intensity={0.3} />
      {/* Figure centered at x=-0.5, y=8 */}
      <group position={[0.5, 0, -0.5]}>
        {bricks}
      </group>
      <OrbitControls
        target={[0.5, 8, -0.5]}
        enablePan
        enableZoom
        enableRotate
        minDistance={8}
        maxDistance={60}
      />
      <Environment preset="city" />
    </Canvas>
  )
}
