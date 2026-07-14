import React from 'react';
import { DisasterType } from '../../types/disaster';

export const MapLegend: React.FC = () => {
  const types = [
    { type: DisasterType.EARTHQUAKE, label: 'Earthquake', color: '#F97316' },
    { type: DisasterType.FLOOD, label: 'Flood', color: '#06B6D4' },
    { type: DisasterType.CYCLONE, label: 'Cyclone', color: '#8B5CF6' },
    { type: DisasterType.WILDFIRE, label: 'Wildfire', color: '#EF4444' },
    { type: DisasterType.TSUNAMI, label: 'Tsunami', color: '#3B82F6' },
    { type: DisasterType.DROUGHT, label: 'Drought', color: '#EAB308' },
    { type: DisasterType.LANDSLIDE, label: 'Landslide', color: '#A8A29E' },
    { type: DisasterType.OTHER, label: 'Other', color: '#64748B' },
  ];

  return (
    <div style={{
      position: 'absolute',
      bottom: 20,
      right: 20,
      background: 'rgba(15, 23, 42, 0.7)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(148, 163, 184, 0.1)',
      borderRadius: 'var(--radius-card)',
      padding: '12px 16px',
      zIndex: 1000,
      boxShadow: 'var(--shadow-md)',
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '8px 16px',
    }}>
      <div style={{
        gridColumn: '1 / -1',
        fontSize: 10,
        fontWeight: 600,
        color: 'var(--color-text-tertiary)',
        fontFamily: 'var(--font-label)',
        letterSpacing: '0.1em',
        marginBottom: 4,
        textTransform: 'uppercase',
      }}>
        Threat Types
      </div>
      
      {types.map(({ type, label, color }) => (
        <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            backgroundColor: color,
            boxShadow: `0 0 8px ${color}80`,
          }} />
          <span style={{ fontSize: 11, color: 'var(--color-text-secondary)', fontWeight: 500 }}>
            {label}
          </span>
        </div>
      ))}
    </div>
  );
};
