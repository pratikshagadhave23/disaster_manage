import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  uiScale: number;
  setUiScale: (scale: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      uiScale: 1.2,
      setUiScale: (scale) => set({ uiScale: scale }),
    }),
    {
      name: 'disaster-watch-settings',
    }
  )
);
