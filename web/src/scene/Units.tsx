import { useMemo } from 'react'
import type { Heightfield } from '../engine/terrain'
import type { Scenario } from '../schema/scenario'
import { UnitView } from './UnitView'

interface UnitsProps {
  scenario: Scenario
  heightfield: Heightfield
  verticalScale: number
  menPerFigure: number
  figureScale: number
}

export function Units({
  scenario,
  heightfield,
  verticalScale,
  menPerFigure,
  figureScale,
}: UnitsProps) {
  const sides = useMemo(
    () => new Map(scenario.sides.map((s) => [s.id, s])),
    [scenario],
  )

  return scenario.units.map((unit) => {
    const side = sides.get(unit.sideId)
    if (!side) return null
    return (
      <UnitView
        key={unit.id}
        unit={unit}
        colour={side.colour}
        heightfield={heightfield}
        verticalScale={verticalScale}
        menPerFigure={menPerFigure}
        figureScale={figureScale}
      />
    )
  })
}
