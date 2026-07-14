import { create } from 'zustand';

interface LocationState {
  lat: number | null;
  lng: number | null;
  city: string;
  accuracy: number | null;
  permissionStatus: 'granted' | 'denied' | 'pending';
  alertRadius: number;
  isManual: boolean;
  setLocation: (lat: number, lng: number, accuracy?: number) => void;
  setCity: (city: string) => void;
  setPermission: (status: 'granted' | 'denied' | 'pending') => void;
  setAlertRadius: (radius: number) => void;
  setIsManual: (manual: boolean) => void;
}

export const useLocationStore = create<LocationState>((set) => ({
  lat: null,
  lng: null,
  city: '',
  accuracy: null,
  permissionStatus: 'pending',
  alertRadius: 250,
  isManual: false,
  setLocation: (lat, lng, accuracy) => set({ lat, lng, accuracy: accuracy ?? null }),
  setCity: (city) => set({ city }),
  setPermission: (status) => set({ permissionStatus: status }),
  setAlertRadius: (radius) => set({ alertRadius: radius }),
  setIsManual: (manual) => set({ isManual: manual }),
}));
