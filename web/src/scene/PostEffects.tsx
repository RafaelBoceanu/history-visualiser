import {
  BrightnessContrast,
  EffectComposer,
  HueSaturation,
  TiltShift2,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { useSettings } from '../app/settings'

export function PostEffects() {
  const miniature = useSettings((s) => s.miniature)

  return (
    <EffectComposer multisampling={4}>
      <TiltShift2 blur={miniature ? 0.06 : 0} taper={0.6} />
      <HueSaturation saturation={0} />
      <BrightnessContrast brightness={0} contrast={0.08} />
      <Vignette offset={0.35} darkness={0.3} />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
    </EffectComposer>
  )
}
