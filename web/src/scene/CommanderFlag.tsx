export function CommanderFlag({ colour }: { colour: string }) {
  return (
    <>
      <mesh position={[0, 30, 0]} castShadow>
        <cylinderGeometry args={[3, 3, 60, 8]} />
        <meshStandardMaterial color="#e8e2d0" />
      </mesh>
      <mesh position={[20, 50, 0]} castShadow>
        <boxGeometry args={[40, 22, 1]} />
        <meshStandardMaterial color={colour} />
      </mesh>
    </>
  )
}
