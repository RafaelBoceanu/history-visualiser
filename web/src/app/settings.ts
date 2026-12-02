import { create } from 'zustand'

interface Settings {
  verticalScale: number
  figureScale: number
  setVerticalScale: (value: number) => void
  miniature: boolean
  setMiniature: (on: boolean) => void
}

export const useSettings = create<Settings>()((set) => ({
  verticalScale: 2,
  figureScale: 2,
  setVerticalScale: (verticalScale) => set({ verticalScale }),
  miniature: false,
  setMiniature: (miniature) => set({ miniature }),
}))
