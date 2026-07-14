import React from 'react';
import { MapPin, Search, Globe, Shield, Brain, CheckCircle2 } from 'lucide-react';
import { usePredictionStore } from '../../stores/predictionStore';
import { motion, AnimatePresence } from 'framer-motion';

const STEPS = [
  { id: 'geocoding', label: 'Locating', Icon: MapPin },
  { id: 'searching_local', label: 'Local Scan', Icon: Search },
  { id: 'searching_global', label: 'Global Scan', Icon: Globe },
  { id: 'searching_india', label: 'India Watch', Icon: Shield },
  { id: 'analyzing', label: 'AI Analysis', Icon: Brain },
];

interface ProgressTrackerProps {
  currentStep: string;
  completedSteps: string[];
}

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({ currentStep, completedSteps }) => {
  const { currentMessage } = usePredictionStore();

  return (
    <div style={{
      background: 'rgba(15, 23, 42, 0.5)',
      backdropFilter: 'blur(16px)',
      borderTop: '1px solid rgba(148,163,184,0.06)',
      borderRight: '1px solid rgba(148,163,184,0.06)',
      borderBottom: '1px solid rgba(148,163,184,0.06)',
      borderLeft: '1px solid rgba(148,163,184,0.06)',
      borderRadius: 'var(--radius-modal)',
      padding: '20px 24px',
      marginBottom: 'var(--space-xl)',
      boxShadow: '0 4px 20px rgba(0,0,0,0.25)',
      display: 'flex', flexDirection: 'column', gap: 16,
    }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
        {STEPS.map(({ id, label, Icon }, i) => {
          const done = completedSteps.includes(id);
          const active = currentStep === id;
          const color = done ? '#22C55E' : active ? '#8B5CF6' : '#334155';

          return (
            <React.Fragment key={id}>
              <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flex: '0 0 auto',
              }}>
                <div style={{
                  width: 38, height: 38,
                  borderRadius: 10,
                  background: done
                    ? 'rgba(34,197,94,0.12)'
                    : active
                      ? 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(59,130,246,0.15))'
                      : 'rgba(30,41,59,0.4)',
                  borderTop: `1.5px solid ${color}50`,
                  borderRight: `1.5px solid ${color}50`,
                  borderBottom: `1.5px solid ${color}50`,
                  borderLeft: `1.5px solid ${color}50`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'var(--transition-3d)',
                  transform: active ? 'scale(1.1)' : 'scale(1)',
                  boxShadow: active ? '0 0 20px rgba(139,92,246,0.25)' : done ? '0 0 12px rgba(34,197,94,0.15)' : 'none',
                  animation: active ? 'pulse-glow 2s ease-in-out infinite' : 'none',
                }}>
                  {done ? <CheckCircle2 size={18} color="#22C55E" /> : <Icon size={16} color={active ? '#A78BFA' : '#475569'} />}
                </div>
                <span style={{
                  fontSize: 10, fontFamily: 'var(--font-label)', fontWeight: 600,
                  color: done ? '#22C55E' : active ? '#A78BFA' : '#475569',
                  letterSpacing: '0.06em',
                }}>{label}</span>
              </div>

              {i < STEPS.length - 1 && (
                <div style={{
                  flex: 1, height: 2, borderRadius: 1, marginTop: -18,
                  background: done ? 'linear-gradient(90deg, #22C55E, #22C55E80)' : 'rgba(30,41,59,0.6)',
                  transition: 'background 0.5s ease',
                }} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Realtime Action Message */}
      <div style={{
        textAlign: 'center',
        padding: '12px',
        background: 'rgba(15, 23, 42, 0.4)',
        borderRadius: 8,
        border: '1px dashed rgba(139,92,246,0.3)',
      }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentMessage}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2 }}
            style={{
              fontSize: 13,
              color: 'var(--color-primary-light)',
              fontFamily: 'var(--font-label)',
              fontWeight: 500,
              letterSpacing: '0.05em'
            }}
          >
            {currentMessage || 'Connecting to prediction matrix...'}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
