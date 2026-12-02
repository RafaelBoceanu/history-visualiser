import { Canvas } from '@react-three/fiber'
import { useSettings } from './app/settings'
import cannae from './data/scenarios/cannae.json'
import { Scene } from './scene/Scene'
import { parseScenario } from './schema/scenario'
import { Toolbar } from './ui/Toolbar'
import { TimelineBar } from './ui/TimelineBar'
import { menPerFigure } from './engine/figures'

const FIGURE_BUDGET = 20000

const parsed = parseScenario(cannae)
const MEN_PER_FIGURE = parsed.ok
  ? menPerFigure(
      parsed.scenario.units
        .filter((u) => u.type !== 'commander')
        .reduce((sum, u) => sum + u.initialStrength.best, 0),
      FIGURE_BUDGET,
    )
  : 1

export default function App() {
  const verticalScale = useSettings((s) => s.verticalScale)
  const figureScale = useSettings((s) => s.figureScale)

  if (!parsed.ok) return <pre className="error">{parsed.error}</pre>

  return (
    <>
      <Canvas
        flat
        shadows
        dpr={[1, 1.5]}
        camera={{ fov: 45, near: 10, far: 60000 }}
      >
        <Scene scenario={parsed.scenario} menPerFigure={MEN_PER_FIGURE} />
      </Canvas>
      <Toolbar />
      <TimelineBar />
      <div className="overlay">
        Vertical scale {verticalScale}x
        <br />
        Figures {figureScale}x size, 1 figure = {MEN_PER_FIGURE} men
      </div>
    </>
  )
}
