import React from 'react';
import { Shield, Map, Bell, Sparkles, Radio, Monitor } from 'lucide-react';
import { useSettingsStore } from '../../stores/settingsStore';

type Tab = 'map' | 'alerts' | 'prediction';

interface NavbarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  isConnected: boolean;
}

const tabs: { id: Tab; label: string; Icon: React.ElementType }[] = [
  { id: 'map', label: 'Live Map', Icon: Map },
  { id: 'alerts', label: 'Alerts', Icon: Bell },
  { id: 'prediction', label: 'AI Prediction', Icon: Sparkles },
];

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange, isConnected }) => {
  return (
    <nav style={{
      height: 'var(--navbar-height)',
      background: 'rgba(6, 13, 31, 0.85)',
      backdropFilter: 'blur(24px)',
      WebkitBackdropFilter: 'blur(24px)',
      borderBottom: '1px solid rgba(148, 163, 184, 0.06)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 var(--space-xl)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      flexShrink: 0,
      boxShadow: '0 4px 30px rgba(0, 0, 0, 0.3)',
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 220 }}>
        <div style={{
          width: 36, height: 36,
          borderRadius: 10,
          background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.2))',
          border: '1px solid rgba(59,130,246,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 20px rgba(59,130,246,0.15)',
        }}>
          <Shield size={20} color="var(--color-primary)" strokeWidth={2.5} />
        </div>
        <div>
          <span style={{
            fontFamily: 'var(--font-headline)',
            fontWeight: 800,
            fontSize: 17,
            background: 'linear-gradient(135deg, #60A5FA, #A78BFA)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.03em',
          }}>DisasterWatch</span>
          <div style={{
            fontSize: 9, fontFamily: 'var(--font-label)', fontWeight: 600,
            color: 'var(--color-text-tertiary)', letterSpacing: '0.12em', marginTop: -1,
          }}>EMERGENCY OPS CENTER</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: 4,
        background: 'rgba(15, 23, 42, 0.5)',
        borderRadius: 12,
        padding: 4,
        border: '1px solid rgba(148,163,184,0.06)',
      }}>
        {tabs.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                padding: '8px 18px',
                borderTop: 'none', borderRight: 'none', borderBottom: 'none', borderLeft: 'none',
                borderRadius: 8,
                background: active
                  ? 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.15))'
                  : 'transparent',
                color: active ? '#fff' : 'var(--color-text-secondary)',
                fontFamily: 'var(--font-body)',
                fontWeight: active ? 600 : 400,
                fontSize: 13,
                cursor: 'pointer',
                transition: 'var(--transition-hover)',
                boxShadow: active ? '0 0 16px rgba(59,130,246,0.15), inset 0 1px 0 rgba(255,255,255,0.05)' : 'none',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <Icon size={15} strokeWidth={active ? 2.5 : 2} />
              {label}
              {active && (
                <div style={{
                  position: 'absolute', bottom: 0, left: '20%', right: '20%', height: 2,
                  background: 'linear-gradient(90deg, transparent, var(--color-primary), transparent)',
                  borderRadius: 1,
                }} />
              )}
            </button>
          );
        })}
      </div>

      {/* Settings & Status */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 16, minWidth: 220, justifyContent: 'flex-end',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 4,
          background: 'rgba(15, 23, 42, 0.5)', borderRadius: 8, padding: 4,
          border: '1px solid rgba(148,163,184,0.06)'
        }}>
          <Monitor size={14} color="var(--color-text-tertiary)" style={{ margin: '0 4px' }} />
          {[0.8, 1.0, 1.2].map(scale => {
            const active = useSettingsStore(s => s.uiScale) === scale;
            return (
              <button
                key={scale}
                onClick={() => useSettingsStore.getState().setUiScale(scale)}
                style={{
                  padding: '4px 8px', borderRadius: 6, fontSize: 10, fontWeight: 700,
                  fontFamily: 'var(--font-label)', cursor: 'pointer',
                  background: active ? 'rgba(59,130,246,0.2)' : 'transparent',
                  color: active ? 'var(--color-primary)' : 'var(--color-text-tertiary)',
                  border: active ? '1px solid rgba(59,130,246,0.3)' : '1px solid transparent',
                  transition: 'var(--transition-hover)',
                }}
              >
                {scale * 100}%
              </button>
            )
          })}
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: isConnected ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)',
          borderTop: `1px solid ${isConnected ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
          borderRight: `1px solid ${isConnected ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
          borderBottom: `1px solid ${isConnected ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
          borderLeft: `1px solid ${isConnected ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
          borderRadius: 'var(--radius-pill)',
          padding: '5px 14px',
        }}>
          <Radio size={12} color={isConnected ? '#22C55E' : '#EF4444'}
            style={{ animation: isConnected ? 'pulse-live 2s infinite ease-in-out' : 'none' }} />
          <span style={{
            fontFamily: 'var(--font-label)', fontSize: 11, fontWeight: 600,
            color: isConnected ? '#22C55E' : '#EF4444', letterSpacing: '0.08em',
          }}>
            {isConnected ? 'LIVE' : 'OFFLINE'}
          </span>
        </div>
      </div>
    </nav>
  );
};
