import { create } from 'zustand';
import type { DisasterEvent } from '../types/disaster';

interface DisasterState {
  disasters: DisasterEvent[];
  loading: boolean;
  error: string | null;
  lastUpdated: string | null;
  isConnected: boolean;
  setDisasters: (disasters: DisasterEvent[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setLastUpdated: (ts: string) => void;
  setConnected: (v: boolean) => void;
}

export const useDisasterStore = create<DisasterState>((set) => ({
  disasters: [],
  loading: false,
  error: null,
  lastUpdated: null,
  isConnected: false,
  setDisasters: (disasters) => set({ disasters, lastUpdated: new Date().toISOString() }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setLastUpdated: (ts) => set({ lastUpdated: ts }),
  setConnected: (v) => set({ isConnected: v }),
}));
