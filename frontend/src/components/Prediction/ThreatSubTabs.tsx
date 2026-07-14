import React from 'react';

interface ThreatSubTabsProps {
  activeTab: 'local' | 'global' | 'india';
  onTabChange: (tab: 'local' | 'global' | 'india') => void;
  localCount: number;
  globalCount: number;
  indiaCount: number;
}

const TABS = [
  { id: 'local' as const, label: 'Local Threats', emoji: '📍' },
  { id: 'global' as const, label: 'Global', emoji: '🌍' },
  { id: 'india' as const, label: 'India Watch', emoji: '🇮🇳' },
];

export const ThreatSubTabs: React.FC<ThreatSubTabsProps> = ({
  activeTab, onTabChange, localCount, globalCount, indiaCount,
}) => {
  const counts = { local: localCount, global: globalCount, india: indiaCount };

  return (
    <div style={{
      display: 'flex', gap: 6,
      background: 'rgba(15, 23, 42, 0.4)',
      backdropFilter: 'blur(12px)',
      borderTop: '1px solid rgba(148,163,184,0.06)',
      borderRight: '1px solid rgba(148,163,184,0.06)',
      borderBottom: '1px solid rgba(148,163,184,0.06)',
      borderLeft: '1px solid rgba(148,163,184,0.06)',
      borderRadius: 14,
      padding: 5,
    }}>
      {TABS.map(({ id, label, emoji }) => {
        const active = activeTab === id;
        const count = counts[id];
        return (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            style={{
              flex: 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              padding: '10px 14px',
              borderTop: 'none', borderRight: 'none', borderBottom: 'none', borderLeft: 'none',
              borderRadius: 10,
              background: active
                ? 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(139,92,246,0.1))'
                : 'transparent',
              color: active ? '#fff' : 'var(--color-text-secondary)',
              fontFamily: 'var(--font-body)',
              fontWeight: active ? 600 : 400,
              fontSize: 13,
              cursor: 'pointer',
              transition: 'var(--transition-hover)',
              boxShadow: active ? 'inset 0 1px 0 rgba(255,255,255,0.04), 0 0 12px rgba(59,130,246,0.1)' : 'none',
            }}
          >
            <span>{emoji}</span>
            {label}
            {count > 0 && (
              <span style={{
                background: active
                  ? 'linear-gradient(135deg, var(--color-primary), #6366F1)'
                  : 'rgba(148,163,184,0.15)',
                color: active ? '#fff' : 'var(--color-text-tertiary)',
                borderRadius: 'var(--radius-pill)',
                padding: '1px 8px', fontSize: 11, fontWeight: 700,
                fontFamily: 'var(--font-label)',
                boxShadow: active ? '0 0 8px rgba(59,130,246,0.2)' : 'none',
              }}>{count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
};
