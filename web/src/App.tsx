import { Canvas } from '@react-three/fiber'
import { useSettings } from './app/settings'
import cannae from './data/scenarios/cannae.json'
import { Scene } from './scene/Scene'
import { parseScenario } from './schema/scenario'

const parsed = parseScenario(cannae)

export default function App() {
  const verticalScale = useSettings((s) => s.verticalScale)

  if (!parsed.ok) return <pre className="error">{parsed.error}</pre>

  return (
    <>
      <Canvas
        camera={{ position: [0, 9000, 1], fov: 45, near: 10, far: 60000 }}
      >
        <Scene scenario={parsed.scenario} />
      </Canvas>
      <div className="overlay">Vertical scale {verticalScale}x</div>
    </>
  )
}
