import React, { useState } from 'react';
import { Sparkles, ExternalLink, ChevronDown, ChevronUp, Brain } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { getTimeAgo } from '../../utils/helpers';

interface AISummaryCardProps {
  summary: string;
  lastUpdated: string;
  sources: string[];
}

export const AISummaryCard: React.FC<AISummaryCardProps> = ({ summary, lastUpdated, sources }) => {
  const [sourcesOpen, setSourcesOpen] = useState(false);

  return (
    <div style={{
      background: 'linear-gradient(145deg, rgba(139,92,246,0.06), rgba(15,23,42,0.6))',
      backdropFilter: 'blur(16px)',
      borderTop: '1px solid rgba(139,92,246,0.15)',
      borderRight: '1px solid rgba(139,92,246,0.1)',
      borderBottom: '1px solid rgba(139,92,246,0.1)',
      borderLeft: '4px solid var(--color-secondary)',
      borderRadius: 'var(--radius-modal)',
      padding: 'var(--space-xl)',
      marginTop: 'var(--space-xl)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.3), 0 0 24px rgba(139,92,246,0.08)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Subtle shimmer */}
      <div style={{
        position: 'absolute', top: 0, right: 0, width: 200, height: 200,
        background: 'radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, position: 'relative' }}>
        <div style={{
          width: 40, height: 40, borderRadius: 12,
          background: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(59,130,246,0.15))',
          borderTop: '1px solid rgba(139,92,246,0.25)',
          borderRight: '1px solid rgba(139,92,246,0.25)',
          borderBottom: '1px solid rgba(139,92,246,0.25)',
          borderLeft: '1px solid rgba(139,92,246,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 16px rgba(139,92,246,0.15)',
        }}>
          <Brain size={20} color="var(--color-secondary)" />
        </div>
        <div>
          <div style={{
            fontWeight: 700, fontSize: 15,
            background: 'linear-gradient(135deg, #A78BFA, #60A5FA)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>AI Assessment</div>
          <div style={{ fontSize: 11, color: 'var(--color-text-tertiary)', fontFamily: 'var(--font-label)' }}>
            Updated {getTimeAgo(lastUpdated)}
          </div>
        </div>
      </div>

      <p style={{
        fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.75,
        marginBottom: 18, position: 'relative',
      }}>{summary}</p>

      {sources.length > 0 && (
        <div style={{ position: 'relative' }}>
          <button onClick={() => setSourcesOpen(v => !v)} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'rgba(139,92,246,0.08)',
            borderTop: '1px solid rgba(139,92,246,0.15)',
            borderRight: '1px solid rgba(139,92,246,0.15)',
            borderBottom: '1px solid rgba(139,92,246,0.15)',
            borderLeft: '1px solid rgba(139,92,246,0.15)',
            borderRadius: 8, padding: '6px 14px',
            color: 'var(--color-secondary)', fontSize: 12, fontWeight: 500,
            cursor: 'pointer', transition: 'var(--transition-hover)',
          }}>
            {sourcesOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            Sources ({sources.length})
          </button>

          <AnimatePresence>
            {sourcesOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                style={{ overflow: 'hidden', marginTop: 12 }}
              >
                <div style={{
                  display: 'flex', flexDirection: 'column', gap: 8,
                  background: 'rgba(15,23,42,0.4)',
                  borderRadius: 10, padding: 14,
                  borderTop: '1px solid rgba(148,163,184,0.06)',
                  borderRight: '1px solid rgba(148,163,184,0.06)',
                  borderBottom: '1px solid rgba(148,163,184,0.06)',
                  borderLeft: '1px solid rgba(148,163,184,0.06)',
                }}>
                  {sources.map((url, i) => (
                    <a key={i} href={url} target="_blank" rel="noopener noreferrer" style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      color: 'var(--color-primary)', fontSize: 11,
                      textDecoration: 'none', wordBreak: 'break-all',
                      transition: 'var(--transition-hover)',
                    }}>
                      <ExternalLink size={10} style={{ flexShrink: 0 }} />
                      {url}
                    </a>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
