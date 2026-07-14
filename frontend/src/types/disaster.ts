// Disaster types - using const objects instead of enums for erasableSyntaxOnly compatibility
export const DisasterType = {
  EARTHQUAKE: 'EARTHQUAKE',
  FLOOD: 'FLOOD',
  CYCLONE: 'CYCLONE',
  WILDFIRE: 'WILDFIRE',
  TSUNAMI: 'TSUNAMI',
  DROUGHT: 'DROUGHT',
  LANDSLIDE: 'LANDSLIDE',
  OTHER: 'OTHER',
} as const;
export type DisasterType = typeof DisasterType[keyof typeof DisasterType];

export const Severity = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
} as const;
export type Severity = typeof Severity[keyof typeof Severity];

export interface DisasterEvent {
  id: string;
  type: DisasterType;
  title: string;
  description: string;
  severity: Severity;
  latitude: number;
  longitude: number;
  country: string;
  affected_radius_km: number;
  start_time: string;
  source: string;
  source_url: string;
  active: boolean;
}
