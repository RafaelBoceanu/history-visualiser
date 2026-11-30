import { useMemo } from 'react'
import type { Heightfield } from '../engine/terrain'
import { keyframeAt } from '../engine/units'
import type { Scenario } from '../schema/scenario'
import { CommanderFlag } from './CommanderFlag'
import { FormationBlock } from './FormationBlock'
import { UnitLabel } from './UnitLabel'

interface UnitsProps {
  scenario: Scenario
  heightfield: Heightfield
  verticalScale: number
  time: number
}

export function Units({ scenario, heightfield, verticalScale, time }: UnitsProps) {
  const sides = useMemo(() => new Map(scenario.sides.map((s) => [s.id, s])), [scenario])

  return scenario.units.map((unit) => {
    const keyframe = keyframeAt(unit, time)
    const side = sides.get(unit.sideId)
    if (!keyframe || !side) return null
    const shared = { keyframe, colour: side.colour, heightfield, verticalScale }
    return (
      <group key={unit.id}>
        {unit.type === 'commander' ? <CommanderFlag {...shared} /> : <FormationBlock {...shared} />}
        <UnitLabel unit={unit} {...shared} />
      </group>
    )
  })
}