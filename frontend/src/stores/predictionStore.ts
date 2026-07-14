import { create } from 'zustand';
import type { PredictionResult } from '../types/prediction';

interface PredictionState {
  result: PredictionResult | null;
  loading: boolean;
  currentStep: string;
  currentMessage: string;
  completedSteps: string[];
  error: string | null;
  setResult: (result: PredictionResult) => void;
  setLoading: (loading: boolean) => void;
  setCurrentStep: (step: string) => void;
  setCurrentMessage: (msg: string) => void;
  addCompletedStep: (step: string) => void;
  resetSteps: () => void;
  setError: (error: string | null) => void;
}

export const usePredictionStore = create<PredictionState>((set) => ({
  result: null,
  loading: false,
  currentStep: '',
  currentMessage: '',
  completedSteps: [],
  error: null,
  setResult: (result) => set({ result }),
  setLoading: (loading) => set({ loading }),
  setCurrentStep: (step) => set({ currentStep: step }),
  setCurrentMessage: (msg) => set({ currentMessage: msg }),
  addCompletedStep: (step) => set((s) => ({ completedSteps: [...s.completedSteps, step] })),
  resetSteps: () => set({ result: null, currentStep: '', currentMessage: '', completedSteps: [], error: null }),
  setError: (error) => set({ error }),
}));
