import React from 'react';
import type { DisasterEvent } from '../../types/disaster';
import { getDisasterEmoji, getTimeAgo, getSeverityHex } from '../../utils/helpers';

interface DisasterCardProps {
  disaster: DisasterEvent;
  onClick: () => void;
  isSelected?: boolean;
}

const GLOW_MAP: Record<string, string> = {
  CRITICAL: 'rgba(239,68,68,0.12)',
  HIGH: 'rgba(249,115,22,0.10)',
  MEDIUM: 'rgba(234,179,8,0.08)',
  LOW: 'rgba(59,130,246,0.08)',
};

export const DisasterCard: React.FC<DisasterCardProps> = ({ disaster, onClick, isSelected }) => {
  const [hovered, setHovered] = React.useState(false);
  const color = getSeverityHex(disaster.severity);
  const glow = GLOW_MAP[disaster.severity] || GLOW_MAP.LOW;
  const lift = hovered || isSelected;

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: lift
          ? `linear-gradient(135deg, ${glow}, rgba(15,23,42,0.7))`
          : 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(12px)',
        borderTop: `1px solid ${lift ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.04)'}`,
        borderRight: `1px solid ${lift ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.04)'}`,
        borderBottom: `1px solid ${lift ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.04)'}`,
        borderLeft: `3px solid ${color}`,
        borderRadius: 'var(--radius-card)',
        padding: 'var(--card-padding)',
        cursor: 'pointer',
        transition: 'var(--transition-3d)',
        marginBottom: 8,
        transform: lift ? 'translateY(-2px) scale(1.01)' : 'translateY(0) scale(1)',
        boxShadow: lift
          ? `0 8px 24px rgba(0,0,0,0.3), 0 0 0 1px ${color}15, 0 0 20px ${glow}`
          : '0 2px 8px rgba(0,0,0,0.2)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <span style={{
          fontSize: 22, flexShrink: 0, marginTop: 2,
          filter: lift ? 'drop-shadow(0 0 6px rgba(255,255,255,0.2))' : 'none',
          transition: 'var(--transition-hover)',
        }}>{getDisasterEmoji(disaster.type)}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
            <div style={{
              fontWeight: 600, fontSize: 13, color: 'var(--color-text-primary)',
              lineHeight: 1.35, marginBottom: 3,
              overflow: 'hidden', textOverflow: 'ellipsis',
              display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
            }}>{disaster.title}</div>
            <span style={{
              background: `linear-gradient(135deg, ${color}, ${color}CC)`,
              color: '#000',
              borderRadius: 'var(--radius-pill)', padding: '2px 8px',
              fontSize: 9, fontWeight: 800,
              fontFamily: 'var(--font-label)', letterSpacing: '0.06em',
              whiteSpace: 'nowrap', flexShrink: 0,
              boxShadow: `0 0 8px ${GLOW_MAP[disaster.severity] || 'transparent'}`,
            }}>{disaster.severity}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 }}>
            <span style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>📍 {disaster.country}</span>
            <span style={{ fontSize: 10, color: 'var(--color-text-tertiary)', fontFamily: 'var(--font-label)' }}>
              {getTimeAgo(disaster.start_time)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
