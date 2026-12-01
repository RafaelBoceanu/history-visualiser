import { create } from 'zustand'

interface Settings {
  verticalScale: number
  setVerticalScale: (value: number) => void
  miniature: boolean
  setMiniature: (on: boolean) => void
}

export const useSettings = create<Settings>()((set) => ({
  verticalScale: 2,
  setVerticalScale: (verticalScale) => set({ verticalScale }),
  miniature: false,
  setMiniature: (miniature) => set({ miniature }),
}))
