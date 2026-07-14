import React from 'react';
import { Download } from 'lucide-react';
import { useDisasterStore } from '../../stores/disasterStore';
import { useLocationStore } from '../../stores/locationStore';
import { StatsBar } from './StatsBar';
import { DisasterCard } from './DisasterCard';
import { DisasterMap } from '../Map/DisasterMap';
import { getSeverityRank } from '../../utils/helpers';
import { downloadCsv } from '../../utils/exportCsv';

export const LiveMapTab: React.FC = () => {
  const { disasters, lastUpdated } = useDisasterStore();
  const { lat, lng } = useLocationStore();
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const sorted = [...disasters].sort((a, b) => {
    const sr = getSeverityRank(b.severity) - getSeverityRank(a.severity);
    if (sr !== 0) return sr;
    return new Date(b.start_time).getTime() - new Date(a.start_time).getTime();
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <StatsBar disasters={disasters} lastUpdated={lastUpdated} />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <div style={{
          width: 'var(--sidebar-width)', minWidth: 'var(--sidebar-min-width)',
          background: 'var(--color-bg-card)', borderRight: '1px solid var(--color-border)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}>
          <div style={{
            padding: '12px var(--space-lg)', borderBottom: '1px solid var(--color-border)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <div style={{
              fontSize: 11, fontFamily: 'var(--font-label)', color: 'var(--color-text-tertiary)',
              letterSpacing: '0.08em', fontWeight: 600,
            }}>
              DISASTER EVENTS
            </div>
            <button
              onClick={() => downloadCsv(sorted, 'DisasterWatch_LiveEvents')}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '4px 8px',
                background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)',
                borderRadius: 6, color: 'var(--color-primary)', fontSize: 10, cursor: 'pointer'
              }}
              title="Export as CSV"
            >
              <Download size={12} /> Export
            </button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-md)' }}>
            {sorted.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-tertiary)', fontSize: 13 }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>🛰️</div>
                Connecting to disaster feeds...
              </div>
            ) : sorted.map((d) => (
              <DisasterCard
                key={d.id}
                disaster={d}
                isSelected={d.id === selectedId}
                onClick={() => setSelectedId(d.id === selectedId ? null : d.id)}
              />
            ))}
          </div>
        </div>
        <div style={{ flex: 1, position: 'relative' }}>
          <DisasterMap
            disasters={disasters}
            userLat={lat}
            userLng={lng}
            onMarkerClick={(d) => setSelectedId(d.id)}
            style={{ height: '100%' }}
          />
        </div>
      </div>
    </div>
  );
};
