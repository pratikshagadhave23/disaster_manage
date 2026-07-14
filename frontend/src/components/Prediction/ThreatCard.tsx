import React from 'react';
import type { ThreatItem } from '../../types/prediction';
import { getDisasterEmoji, getSeverityHex, formatDistance } from '../../utils/helpers';
import { MapPin, Ruler, ExternalLink, ShieldAlert } from 'lucide-react';

interface ThreatCardProps {
  threat: ThreatItem;
}

const GLOW: Record<string, string> = {
  CRITICAL: 'rgba(239,68,68,0.15)', HIGH: 'rgba(249,115,22,0.12)',
  MEDIUM: 'rgba(234,179,8,0.10)', LOW: 'rgba(59,130,246,0.10)',
};

const STATUS_STYLE: Record<string, React.CSSProperties> = {
  ACTIVE:    { background: 'linear-gradient(135deg, #EF4444, #DC2626)', color: '#fff', borderTop: 'none', borderRight: 'none', borderBottom: 'none', borderLeft: 'none', boxShadow: '0 0 10px rgba(239,68,68,0.3)' },
  PREDICTED: { background: 'linear-gradient(135deg, #F97316, #EA580C)', color: '#fff', borderTop: 'none', borderRight: 'none', borderBottom: 'none', borderLeft: 'none', boxShadow: '0 0 10px rgba(249,115,22,0.3)' },
  WATCH:     { background: 'transparent', color: '#EAB308', borderTop: '1.5px solid #EAB308', borderRight: '1.5px solid #EAB308', borderBottom: '1.5px solid #EAB308', borderLeft: '1.5px solid #EAB308', boxShadow: 'none' },
  WARNING:   { background: 'transparent', color: '#EF4444', borderTop: '1.5px solid #EF4444', borderRight: '1.5px solid #EF4444', borderBottom: '1.5px solid #EF4444', borderLeft: '1.5px solid #EF4444', boxShadow: 'none' },
};

export const ThreatCard: React.FC<ThreatCardProps> = ({ threat }) => {
  const [hov, setHov] = React.useState(false);
  const color = getSeverityHex(threat.severity);
  const glow = GLOW[threat.severity] || GLOW.LOW;
  const statusStyle = STATUS_STYLE[threat.status] || STATUS_STYLE.WATCH;

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: hov
          ? `linear-gradient(145deg, ${glow}, rgba(15,23,42,0.65))`
          : 'rgba(15, 23, 42, 0.5)',
        backdropFilter: 'blur(14px)',
        borderTop: `1px solid ${hov ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.05)'}`,
        borderRight: `1px solid ${hov ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.05)'}`,
        borderBottom: `1px solid ${hov ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.05)'}`,
        borderLeft: `4px solid ${color}`,
        borderRadius: 'var(--radius-modal)',
        padding: '18px',
        transition: 'var(--transition-3d)',
        transform: hov ? 'translateY(-4px) scale(1.015)' : 'none',
        boxShadow: hov
          ? `0 12px 32px rgba(0,0,0,0.4), 0 0 24px ${glow}`
          : '0 2px 12px rgba(0,0,0,0.25)',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            fontSize: 22,
            filter: hov ? 'drop-shadow(0 0 8px rgba(255,255,255,0.25))' : 'none',
            transition: 'var(--transition-hover)',
          }}>{getDisasterEmoji(threat.type)}</span>
          <span style={{
            fontSize: 10, color: 'var(--color-text-tertiary)',
            fontFamily: 'var(--font-label)', fontWeight: 600, letterSpacing: '0.08em',
          }}>{threat.type}</span>
        </div>
        <span style={{
          ...statusStyle,
          borderRadius: 'var(--radius-pill)', padding: '3px 11px',
          fontSize: 9, fontWeight: 800, fontFamily: 'var(--font-label)', letterSpacing: '0.08em',
        }}>{threat.status}</span>
      </div>

      {/* Title */}
      <div style={{
        fontWeight: 700, fontSize: 14, color: 'var(--color-text-primary)',
        lineHeight: 1.4, marginBottom: 12,
      }}>{threat.title}</div>

      {/* Divider — gradient */}
      <div style={{
        height: 1, marginBottom: 12,
        background: `linear-gradient(90deg, ${color}40, transparent)`,
      }} />

      {/* Info rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--color-text-secondary)' }}>
          <MapPin size={11} /> {threat.latitude.toFixed(2)}° N, {threat.longitude.toFixed(2)}°
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--color-text-secondary)' }}>
          <Ruler size={11} /> {formatDistance(threat.distance_km)} from you
        </div>
      </div>

      {/* Confidence bar — gradient fill */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 10, color: 'var(--color-text-tertiary)', fontFamily: 'var(--font-label)', fontWeight: 600 }}>CONFIDENCE</span>
          <span style={{ fontSize: 11, fontWeight: 700,
            background: 'linear-gradient(135deg, #22C55E, #16A34A)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>{Math.round(threat.confidence * 100)}%</span>
        </div>
        <div style={{
          height: 5, background: 'rgba(148,163,184,0.1)', borderRadius: 3,
          overflow: 'hidden', position: 'relative',
        }}>
          <div style={{
            height: '100%', borderRadius: 3,
            width: `${Math.min(100, Math.max(0, threat.confidence * 100))}%`,
            background: 'linear-gradient(90deg, #22C55E, #16A34A)',
            boxShadow: '0 0 8px rgba(34,197,94,0.3)',
            transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
          }} />
        </div>
      </div>

      {/* Severity badge */}
      <div style={{ marginBottom: 12 }}>
        <span style={{
          background: `linear-gradient(135deg, ${color}, ${color}CC)`, color: '#000',
          borderRadius: 'var(--radius-pill)', padding: '3px 12px',
          fontSize: 9, fontWeight: 800, fontFamily: 'var(--font-label)', letterSpacing: '0.06em',
          boxShadow: `0 0 10px ${glow}`,
        }}>{threat.severity}</span>
      </div>

      {/* Description */}
      <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', lineHeight: 1.65, marginBottom: 14 }}>
        {threat.description}
      </p>

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {threat.source_url && (
          <a href={threat.source_url} target="_blank" rel="noopener noreferrer" style={{
            display: 'flex', alignItems: 'center', gap: 5,
            color: 'var(--color-primary)', fontSize: 11, textDecoration: 'none',
            transition: 'var(--transition-hover)',
          }}>
            <ExternalLink size={10} /> Source ↗
          </a>
        )}
        {threat.state && (
          <span style={{ fontSize: 11, color: 'var(--color-cyan)' }}>
            <ShieldAlert size={10} style={{ marginRight: 3 }} />
            {threat.state}
          </span>
        )}
      </div>
    </div>
  );
};
