import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Loader2 } from 'lucide-react';

interface ScanButtonProps {
  onClick: () => void;
  loading: boolean;
}

export const ScanButton: React.FC<ScanButtonProps> = ({ onClick, loading }) => (
  <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-xl) 0' }}>
    <motion.button
      onClick={onClick}
      disabled={loading}
      whileHover={!loading ? { scale: 1.04, y: -2 } : {}}
      whileTap={!loading ? { scale: 0.96, y: 1 } : {}}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        background: loading
          ? 'linear-gradient(135deg, #4C1D95, #5B21B6)'
          : 'linear-gradient(135deg, #7C3AED, #3B82F6)',
        color: '#fff',
        borderTop: 'none', borderRight: 'none', borderBottom: 'none', borderLeft: 'none',
        borderRadius: 14,
        padding: '18px 52px',
        fontSize: 15,
        fontWeight: 700,
        fontFamily: 'var(--font-headline)',
        cursor: loading ? 'wait' : 'pointer',
        opacity: loading ? 0.85 : 1,
        letterSpacing: '-0.01em',
        boxShadow: loading
          ? '0 4px 16px rgba(91,33,182,0.3)'
          : '0 4px 24px rgba(124,58,237,0.35), 0 0 48px rgba(59,130,246,0.15), inset 0 1px 0 rgba(255,255,255,0.1)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Shimmer overlay */}
      {!loading && (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(110deg, transparent 35%, rgba(255,255,255,0.08) 50%, transparent 65%)',
          backgroundSize: '200% 100%',
          animation: 'shimmer 3s linear infinite',
        }} />
      )}
      {loading
        ? <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
        : <Sparkles size={20} />
      }
      {loading ? 'AI Scanning…' : 'Run AI Prediction Scan'}
    </motion.button>
  </div>
);
