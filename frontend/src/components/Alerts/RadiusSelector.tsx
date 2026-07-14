import React from 'react';
import { Ruler } from 'lucide-react';
import { useLocationStore } from '../../stores/locationStore';

const PRESETS = [100, 250, 500, 1000];

export const RadiusSelector: React.FC = () => {
  const { alertRadius, setAlertRadius } = useLocationStore();

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
      <span style={{
        display: 'flex', alignItems: 'center', gap: 5,
        fontSize: 12, color: 'var(--color-text-secondary)', fontWeight: 500,
      }}>
        <Ruler size={13} /> Radius
      </span>
      <div style={{
        display: 'flex', gap: 4,
        background: 'rgba(15,23,42,0.35)',
        borderRadius: 10, padding: 3,
        borderTop: '1px solid rgba(148,163,184,0.06)',
        borderRight: '1px solid rgba(148,163,184,0.06)',
        borderBottom: '1px solid rgba(148,163,184,0.06)',
        borderLeft: '1px solid rgba(148,163,184,0.06)',
      }}>
        {PRESETS.map((r) => {
          const active = alertRadius === r;
          return (
            <button key={r} onClick={() => setAlertRadius(r)} style={{
              padding: '5px 14px', borderRadius: 7,
              borderTop: 'none', borderRight: 'none', borderBottom: 'none', borderLeft: 'none',
              background: active
                ? 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.12))'
                : 'transparent',
              color: active ? '#fff' : 'var(--color-text-tertiary)',
              fontSize: 12, fontFamily: 'var(--font-label)', fontWeight: active ? 700 : 500,
              cursor: 'pointer', transition: 'var(--transition-hover)',
              boxShadow: active ? '0 0 10px rgba(59,130,246,0.12)' : 'none',
            }}>
              {r >= 1000 ? `${r / 1000}k` : r} km
            </button>
          );
        })}
      </div>
    </div>
  );
};
