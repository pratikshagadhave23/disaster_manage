import { Severity, DisasterType } from '../types/disaster';

export const getTimeAgo = (dateStr: string): string => {
  if (!dateStr) return 'Unknown';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return 'Unknown';
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  return `${Math.floor(diffHrs / 24)}d ago`;
};

export const getSeverityColor = (severity: string): string => {
  switch (severity) {
    case Severity.CRITICAL: return 'var(--color-critical)';
    case Severity.HIGH: return 'var(--color-high)';
    case Severity.MEDIUM: return 'var(--color-medium)';
    case Severity.LOW: return 'var(--color-low)';
    default: return 'var(--color-low)';
  }
};

export const getSeverityHex = (severity: string): string => {
  switch (severity) {
    case 'CRITICAL': return '#EF4444';
    case 'HIGH': return '#F97316';
    case 'MEDIUM': return '#EAB308';
    case 'LOW': return '#3B82F6';
    default: return '#3B82F6';
  }
};

export const getDisasterEmoji = (type: string): string => {
  switch (type) {
    case DisasterType.EARTHQUAKE: return '🌍';
    case DisasterType.FLOOD: return '🌊';
    case DisasterType.CYCLONE: return '🌀';
    case DisasterType.WILDFIRE: return '🔥';
    case DisasterType.TSUNAMI: return '🌊';
    case DisasterType.DROUGHT: return '☀️';
    case DisasterType.LANDSLIDE: return '⛰️';
    default: return '⚠️';
  }
};

export const formatDistance = (km: number): string => {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${Math.round(km)} km`;
};

export const getSeverityRank = (severity: string): number => {
  switch (severity) {
    case 'CRITICAL': return 4;
    case 'HIGH': return 3;
    case 'MEDIUM': return 2;
    case 'LOW': return 1;
    default: return 0;
  }
};
