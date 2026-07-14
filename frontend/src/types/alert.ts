import type { DisasterEvent } from './disaster';

export interface AlertItem extends DisasterEvent {
  distance_km: number;
}
