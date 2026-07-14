import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

interface AllClearProps {
  show: boolean;
  alertCount?: number;
  city?: string;
}

export const AllClear: React.FC<AllClearProps> = ({ show, alertCount = 0, city }) => {
  if (!show || alertCount > 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        textAlign: 'center',
        padding: '48px 24px',
        background: 'linear-gradient(145deg, rgba(34,197,94,0.04), rgba(15,23,42,0.4))',
        backdropFilter: 'blur(16px)',
        borderRadius: 'var(--radius-modal)',
        borderTop: '1px solid rgba(34,197,94,0.12)',
        borderRight: '1px solid rgba(34,197,94,0.08)',
        borderBottom: '1px solid rgba(34,197,94,0.08)',
        borderLeft: '1px solid rgba(34,197,94,0.08)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2), 0 0 32px rgba(34,197,94,0.05)',
      }}
    >
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
      >
        <ShieldCheck size={48} color="#22C55E" style={{ marginBottom: 16, filter: 'drop-shadow(0 0 12px rgba(34,197,94,0.3))' }} />
      </motion.div>
      <div style={{
        fontWeight: 700, fontSize: 18, marginBottom: 6,
        background: 'linear-gradient(135deg, #22C55E, #4ADE80)',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
      }}>All Clear</div>
      <div style={{ color: 'var(--color-text-secondary)', fontSize: 13 }}>
        No active disaster alerts near {city || 'your location'}
      </div>
    </motion.div>
  );
};
