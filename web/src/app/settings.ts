import { create } from 'zustand'

interface Settings {
  verticalScale: number
  setVerticalScale: (value: number) => void
}

export const useSettings = create<Settings>()((set) => ({
  verticalScale: 2,
  setVerticalScale: (verticalScale) => set({ verticalScale }),
}))
