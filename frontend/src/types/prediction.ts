export type ThreatStatus = 'ACTIVE' | 'PREDICTED' | 'WATCH' | 'WARNING';

export interface ThreatItem {
  id: string;
  type: string;
  title: string;
  description: string;
  severity: string;
  status: ThreatStatus;
  latitude: number;
  longitude: number;
  distance_km: number;
  source_url: string;
  confidence: number;
  estimated_impact_radius_km: number;
  timestamp: string;
  state?: string;
}

export interface UserLocation {
  city: string;
  lat: number;
  lng: number;
  country: string;
}

export interface PredictionResult {
  user_location: UserLocation;
  local_threats: ThreatItem[];
  global_threats: ThreatItem[];
  india_watch: ThreatItem[];
  summary: string;
  last_updated: string;
  search_sources: string[];
}

export type PredictionStep = 'geocoding' | 'searching_local' | 'searching_global' | 'searching_india' | 'analyzing' | 'done';
