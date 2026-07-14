import React from 'react';
import type { DisasterEvent } from '../../types/disaster';
import { getDisasterEmoji, getTimeAgo } from '../../utils/helpers';

const TYPE_COLORS: Record<string, string> = {
  EARTHQUAKE: '#3B82F6', FLOOD: '#06B6D4', CYCLONE: '#8B5CF6',
  WILDFIRE: '#F97316', TSUNAMI: '#0EA5E9', DROUGHT: '#EAB308',
  LANDSLIDE: '#78716C', OTHER: '#64748B',
};

interface StatsBarProps {
  disasters: DisasterEvent[];
  lastUpdated: string | null;
}

export const StatsBar: React.FC<StatsBarProps> = ({ disasters, lastUpdated }) => {
  const counts = disasters.reduce((acc, d) => {
    acc[d.type] = (acc[d.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div style={{
      height: 'var(--stats-bar-height)',
      background: 'rgba(6, 13, 31, 0.7)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(148,163,184,0.06)',
      display: 'flex', alignItems: 'center',
      padding: '0 var(--space-xl)', gap: 24,
      flexShrink: 0,
    }}>
      {/* Total count with glow */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
        <span style={{
          fontSize: 24, fontWeight: 800,
          background: 'linear-gradient(135deg, #60A5FA, #38BDF8)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>{disasters.length}</span>
        <span style={{
          fontSize: 10, color: 'var(--color-text-tertiary)',
          fontFamily: 'var(--font-label)', fontWeight: 600, letterSpacing: '0.1em',
        }}>ACTIVE</span>
      </div>

      <div style={{ width: 1, height: 24, background: 'rgba(148,163,184,0.1)' }} />

      {/* Type pills */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'nowrap', overflow: 'hidden' }}>
        {Object.entries(counts).map(([type, count]) => {
          const c = TYPE_COLORS[type] || '#64748B';
          return (
            <div key={type} style={{
              display: 'flex', alignItems: 'center', gap: 5,
              background: `${c}10`,
              borderTop: `1px solid ${c}25`,
              borderRight: `1px solid ${c}25`,
              borderBottom: `1px solid ${c}25`,
              borderLeft: `1px solid ${c}25`,
              borderRadius: 'var(--radius-pill)',
              padding: '3px 12px',
              fontSize: 11, fontFamily: 'var(--font-label)', fontWeight: 600,
              color: c, whiteSpace: 'nowrap',
              boxShadow: `0 0 10px ${c}10`,
            }}>
              <span>{getDisasterEmoji(type)}</span>
              <span>{type.charAt(0) + type.slice(1).toLowerCase()}</span>
              <span style={{
                background: c, color: '#000',
                borderRadius: 'var(--radius-pill)', padding: '0 6px',
                fontSize: 10, fontWeight: 700,
              }}>{count}</span>
            </div>
          );
        })}
      </div>

      <div style={{
        marginLeft: 'auto', fontSize: 10,
        color: 'var(--color-text-tertiary)', whiteSpace: 'nowrap',
        fontFamily: 'var(--font-label)', fontWeight: 500,
      }}>
        ⟳ {lastUpdated ? getTimeAgo(lastUpdated) : 'Connecting…'}
      </div>
    </div>
  );
};
