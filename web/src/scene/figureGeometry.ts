import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { FormationSlots } from '../engine/figures'
import type { UnitType } from '../schema/scenario'

// These values must match the figure shader
const PART = { body: 0, legA: 1, legB: 2, arm: 3 } as const
const MAT = {
  cloth: 0,
  skin: 1,
  metal: 2,
  wood: 3,
  horse: 4,
  shield: 5,
} as const

type Vec3 = [number, number, number]

interface PieceOptions {
  at: Vec3
  mat: number
  part?: number
  pivot?: Vec3
  rotateX?: number
}

function piece(
  g: THREE.BufferGeometry,
  { at, mat, part = PART.body, pivot = [0, 0, 0], rotateX = 0 }: PieceOptions,
) {
  if (rotateX) g.rotateX(rotateX)
  g.translate(...at)
  g.deleteAttribute('uv')
  const n = g.getAttribute('position').count
  const pivots = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) pivots.set(pivot, i * 3)
  g.setAttribute(
    'aPart',
    new THREE.BufferAttribute(new Float32Array(n).fill(part), 1),
  )
  g.setAttribute(
    'aMat',
    new THREE.BufferAttribute(new Float32Array(n).fill(mat), 1),
  )
  g.setAttribute('aPivot', new THREE.BufferAttribute(pivots, 3))
  return g
}

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d)
const head = () => new THREE.SphereGeometry(0.13, 8, 6)
const pole = (length: number) =>
  new THREE.CylinderGeometry(0.025, 0.025, length, 5)
const disc = (r: number) => new THREE.CylinderGeometry(r, r, 0.05, 12)

function merge(pieces: THREE.BufferGeometry[]) {
  const merged = mergeGeometries(pieces)
  pieces.forEach((p) => p.dispose())
  if (!merged) throw new Error('Could not merge figure geometry')
  return merged
}

interface FootOptions {
  shield: 'large' | 'small' | 'none'
  weapon: 'spear' | 'javelin' | 'bow'
}

function footFigure({ shield, weapon }: FootOptions) {
  const hip = 0.88
  const shoulder: Vec3 = [0.3, 1.45, 0]
  const pieces = [
    piece(box(0.17, 0.86, 0.2), {
      at: [-0.12, 0.43, 0],
      part: PART.legA,
      mat: MAT.skin,
      pivot: [-0.12, hip, 0],
    }),
    piece(box(0.17, 0.86, 0.2), {
      at: [0.12, 0.43, 0],
      part: PART.legB,
      mat: MAT.skin,
      pivot: [0.12, hip, 0],
    }),
    piece(box(0.46, 0.64, 0.28), { at: [0, 1.2, 0], mat: MAT.cloth }),
    piece(head(), { at: [0, 1.66, 0], mat: MAT.skin }),
    piece(box(0.3, 0.1, 0.32), { at: [0, 1.78, 0], mat: MAT.metal }),
    piece(box(0.12, 0.56, 0.12), {
      at: [0.3, 1.2, 0],
      part: PART.arm,
      mat: MAT.skin,
      pivot: shoulder,
    }),
  ]

  if (weapon === 'bow') {
    pieces.push(
      piece(box(0.04, 1.3, 0.06), {
        at: [0.3, 1.05, -0.12],
        part: PART.arm,
        mat: MAT.wood,
        pivot: shoulder,
      }),
    )
  } else {
    const length = weapon === 'spear' ? 2.4 : 1.6
    pieces.push(
      piece(pole(length), {
        at: [0.3, 0.95 + length * 0.3, -0.2],
        rotateX: -0.35,
        part: PART.arm,
        mat: MAT.wood,
        pivot: shoulder,
      }),
    )
  }

  if (shield === 'large') {
    pieces.push(
      piece(box(0.7, 1.1, 0.06), { at: [-0.3, 1.05, -0.22], mat: MAT.shield }),
    )
  } else if (shield === 'small') {
    pieces.push(
      piece(disc(0.32), {
        at: [-0.3, 1.15, -0.2],
        rotateX: Math.PI / 2,
        mat: MAT.shield,
      }),
    )
  }
  return merge(pieces)
}

function mountedFigure(withShield: boolean) {
  const leg = (x: number, z: number, part: number) =>
    piece(box(0.14, 1.0, 0.14), {
      at: [x, 0.5, z],
      part,
      mat: MAT.horse,
      pivot: [x, 1.0, z],
    })
  const shoulder: Vec3 = [0.28, 2.3, 0.1]
  const pieces = [
    piece(box(0.6, 0.7, 2.0), { at: [0, 1.35, 0], mat: MAT.horse }),
    piece(box(0.3, 0.7, 0.35), {
      at: [0, 1.85, -0.95],
      rotateX: -0.5,
      mat: MAT.horse,
    }),
    piece(box(0.25, 0.3, 0.55), { at: [0, 2.15, -1.25], mat: MAT.horse }),
    // Diagonal paris move together, like a tron
    leg(-0.2, -0.8, PART.legA),
    leg(0.2, 0.8, PART.legA),
    leg(0.2, -0.8, PART.legB),
    leg(-0.2, 0.8, PART.legB),
    piece(box(0.42, 0.6, 0.26), { at: [0, 2.05, 0.1], mat: MAT.cloth }),
    piece(head(), { at: [0, 2.5, 0.1], mat: MAT.skin }),
    piece(box(0.3, 0.1, 0.32), { at: [0, 2.62, 0.1], mat: MAT.metal }),
    piece(box(0.12, 0.5, 0.12), {
      at: [0.28, 2.05, 0.1],
      part: PART.arm,
      mat: MAT.skin,
      pivot: shoulder,
    }),
    piece(pole(2.2), {
      at: [0.28, 2.3, -0.4],
      rotateX: -0.9,
      part: PART.arm,
      mat: MAT.wood,
      pivot: shoulder,
    }),
  ]
  if (withShield) {
    pieces.push(
      piece(disc(0.3), {
        at: [-0.32, 2.05, 0],
        rotateX: Math.PI / 2,
        mat: MAT.shield,
      }),
    )
  }
  return merge(pieces)
}

function buildForType(type: UnitType): THREE.BufferGeometry {
  switch (type) {
    case 'heavy-infantry':
      return footFigure({ shield: 'large', weapon: 'spear' })
    case 'light-infantry':
      return footFigure({ shield: 'small', weapon: 'javelin' })
    case 'skirmishers':
      return footFigure({ shield: 'none', weapon: 'javelin' })
    case 'archers':
      return footFigure({ shield: 'none', weapon: 'bow' })
    case 'heavy-cavalry':
    case 'commander':
      return mountedFigure(true)
    case 'light-cavalry':
      return mountedFigure(false)
  }
}

const cache = new Map<UnitType, THREE.BufferGeometry>()

/** A figure geometry for one unit, with its per-figure seed and rank attached */
export function createFigureGeometry(
  type: UnitType,
  slots: FormationSlots,
): THREE.BufferGeometry {
  let base = cache.get(type)
  if (!base) {
    base = buildForType(type)
    cache.set(type, base)
  }
  const g = base.clone()
  g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(slots.seed, 1))
  g.setAttribute('aRow', new THREE.InstancedBufferAttribute(slots.row, 1))
  return g
}
