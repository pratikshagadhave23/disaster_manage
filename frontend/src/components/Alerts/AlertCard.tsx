import React from 'react';
import type { AlertItem } from '../../types/alert';
import { getDisasterEmoji, getSeverityHex, formatDistance } from '../../utils/helpers';
import { MapPin, Ruler, ExternalLink } from 'lucide-react';

interface AlertCardProps {
  alert: AlertItem;
  onViewMap?: () => void;
}

const GLOW: Record<string, string> = {
  CRITICAL: 'rgba(239,68,68,0.12)', HIGH: 'rgba(249,115,22,0.10)',
  MEDIUM: 'rgba(234,179,8,0.08)', LOW: 'rgba(59,130,246,0.08)',
};

export const AlertCard: React.FC<AlertCardProps> = ({ alert, onViewMap }) => {
  const [hov, setHov] = React.useState(false);
  const color = getSeverityHex(alert.severity);
  const glow = GLOW[alert.severity] || GLOW.LOW;

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: hov
          ? `linear-gradient(135deg, ${glow}, rgba(15,23,42,0.65))`
          : 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(12px)',
        borderTop: `1px solid ${hov ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.04)'}`,
        borderRight: `1px solid ${hov ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.04)'}`,
        borderBottom: `1px solid ${hov ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.04)'}`,
        borderLeft: `4px solid ${color}`,
        borderRadius: 'var(--radius-card)',
        padding: 'var(--card-padding)',
        marginBottom: 10,
        transition: 'var(--transition-3d)',
        transform: hov ? 'translateY(-2px) scale(1.01)' : 'none',
        boxShadow: hov ? `0 8px 24px rgba(0,0,0,0.3), 0 0 20px ${glow}` : 'var(--shadow-sm)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <span style={{ fontSize: 24, flexShrink: 0, filter: hov ? 'drop-shadow(0 0 6px rgba(255,255,255,0.2))' : 'none' }}>
          {getDisasterEmoji(alert.type)}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--color-text-primary)' }}>{alert.title}</span>
            <span style={{
              background: `linear-gradient(135deg, ${color}, ${color}CC)`, color: '#000',
              borderRadius: 'var(--radius-pill)', padding: '1px 8px',
              fontSize: 9, fontWeight: 800, fontFamily: 'var(--font-label)',
              boxShadow: `0 0 8px ${glow}`,
            }}>{alert.severity}</span>
          </div>
          <div style={{ display: 'flex', gap: 16, marginBottom: 10, flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--color-text-secondary)' }}>
              <MapPin size={11} /> {alert.country}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--color-text-secondary)' }}>
              <Ruler size={11} /> {formatDistance(alert.distance_km)} away
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onViewMap} style={{
              display: 'flex', alignItems: 'center', gap: 5,
              background: 'rgba(59,130,246,0.1)',
              borderTop: '1px solid rgba(59,130,246,0.25)', borderRight: '1px solid rgba(59,130,246,0.25)',
              borderBottom: '1px solid rgba(59,130,246,0.25)', borderLeft: '1px solid rgba(59,130,246,0.25)',
              borderRadius: 8, padding: '6px 14px',
              color: 'var(--color-primary)', fontSize: 12, fontWeight: 500,
              cursor: 'pointer', transition: 'var(--transition-hover)',
              backdropFilter: 'blur(8px)',
            }}>
              <MapPin size={12} /> View on Map
            </button>
            {alert.source_url && (
              <a href={alert.source_url} target="_blank" rel="noopener noreferrer" style={{
                display: 'flex', alignItems: 'center', gap: 5,
                color: 'var(--color-text-tertiary)', fontSize: 12, textDecoration: 'none', padding: '6px 8px',
              }}>
                <ExternalLink size={11} /> Source
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
