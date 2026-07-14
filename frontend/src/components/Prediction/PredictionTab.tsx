import React, { useState } from 'react';
import { useLocationStore } from '../../stores/locationStore';
import { usePredictionStore } from '../../stores/predictionStore';
import { runPrediction } from '../../utils/api';
import { LocationDisplay } from '../Alerts/LocationDisplay';
import { RadiusSelector } from '../Alerts/RadiusSelector';
import { ScanButton } from './ScanButton';
import { ProgressTracker } from './ProgressTracker';
import { ThreatSubTabs } from './ThreatSubTabs';
import { ThreatCard } from './ThreatCard';
import { AISummaryCard } from './AISummaryCard';
import { DisasterMap } from '../Map/DisasterMap';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { downloadCsv } from '../../utils/exportCsv';

export const PredictionTab: React.FC = () => {
  const { lat, lng } = useLocationStore();
  const { result, loading, currentStep, completedSteps, setResult, setLoading, resetSteps, setError } = usePredictionStore();
  const [activeSubTab, setActiveSubTab] = useState<'local' | 'global' | 'india'>('local');

  /**
   * Get the user's fresh live GPS position before scanning.
   * Returns a promise of { latitude, longitude } or null if GPS fails.
   */
  const getFreshLocation = (): Promise<{ latitude: number; longitude: number } | null> => {
    return new Promise((resolve) => {
      const fallback = { latitude: 19.0952, longitude: 74.7496 }; // Ahilyanagar
      if (!navigator.geolocation) {
        resolve(fallback);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        },
        () => {
          // GPS denied or timed out — fall back to Ahilyanagar
          resolve(fallback);
        },
        { enableHighAccuracy: false, timeout: 30000, maximumAge: 30000 }
      );
    });
  };

  const handleScan = async () => {
    resetSteps();
    setLoading(true);

    try {
      // Always try to get fresh live GPS coordinates first
      toast('📍 Fetching your live location…', { duration: 2000, icon: '🛰️' });
      const freshPos = await getFreshLocation();

      let scanLat = lat;
      let scanLng = lng;

      if (freshPos) {
        // Update the store with fresh GPS coordinates
        scanLat = freshPos.latitude;
        scanLng = freshPos.longitude;
        useLocationStore.getState().setLocation(scanLat, scanLng);
        useLocationStore.getState().setPermission('granted');
        useLocationStore.getState().setIsManual(false);

        // Reverse geocode the fresh position to update city name
        try {
          const revRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${scanLat}&lon=${scanLng}`
          );
          if (revRes.ok) {
            const data = await revRes.json();
            const addr = data.address || {};
            const city = addr.city || addr.town || addr.village || addr.county || 'Unknown';
            const country = addr.country || '';
            useLocationStore.getState().setCity(country ? `${city}, ${country}` : city);
          }
        } catch {
          // Geocoding failed, city name stays as-is
        }

        toast.success(`Live location acquired: ${scanLat.toFixed(4)}°, ${scanLng.toFixed(4)}°`);
      } else if (scanLat && scanLng) {
        toast('Using last known location', { icon: '📌', duration: 2000 });
      } else {
        toast.error('Location required. Please allow GPS or enter a city.');
        setLoading(false);
        return;
      }

      // Run the AI prediction with the fresh/current coordinates
      const res = await runPrediction(scanLat, scanLng);
      // Fallback in case WS missed the done event
      if (!result) {
        setResult(res);
      }
      toast.success('AI analysis complete!');
    } catch (e: any) {
      const detail = e?.response?.data?.detail || e?.message || 'Unknown error';
      console.error('Prediction error:', detail, e);
      setError(detail);
      toast.error(`AI prediction failed: ${detail.slice(0, 120)}`, { duration: 8000 });
    } finally {
      setLoading(false);
    }
  };

  const threats = {
    local: result?.local_threats || [],
    global: result?.global_threats || [],
    india: result?.india_watch || [],
  };

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'transparent' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: 'var(--space-xl)' }}>
        {/* Header card */}
        <div style={{
          background: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(16px)',
          borderTop: '1px solid rgba(148,163,184,0.06)',
          borderRight: '1px solid rgba(148,163,184,0.06)',
          borderBottom: '1px solid rgba(148,163,184,0.06)',
          borderLeft: '1px solid rgba(148,163,184,0.06)',
          borderRadius: 'var(--radius-modal)',
          padding: 'var(--space-xl)',
          marginBottom: 'var(--space-xl)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.25)',
        }}>
          <LocationDisplay />
          <div style={{ marginTop: 12 }}>
            <RadiusSelector />
          </div>
        </div>

        {/* Scan Button */}
        <ScanButton onClick={handleScan} loading={loading} />

        {/* Progress Tracker */}
        <AnimatePresence>
          {(loading || completedSteps.length > 0) && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <ProgressTracker currentStep={currentStep} completedSteps={completedSteps} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results */}
        {result && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            {/* Mini map */}
            <div style={{
              height: 280, borderRadius: 'var(--radius-modal)', overflow: 'hidden',
              borderTop: '1px solid rgba(148,163,184,0.06)',
              borderRight: '1px solid rgba(148,163,184,0.06)',
              borderBottom: '1px solid rgba(148,163,184,0.06)',
              borderLeft: '1px solid rgba(148,163,184,0.06)',
              marginBottom: 'var(--space-xl)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            }}>
              <DisasterMap disasters={[]} userLat={lat} userLng={lng} showRadius style={{ height: '100%' }} />
            </div>

            {/* Sub-tabs & Export */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 'var(--space-xl)' }}>
              <div style={{ flex: 1 }}>
                <ThreatSubTabs
                  activeTab={activeSubTab} onTabChange={setActiveSubTab}
                  localCount={threats.local.length}
                  globalCount={threats.global.length}
                  indiaCount={threats.india.length}
                />
              </div>
              <button
                onClick={() => downloadCsv(threats[activeSubTab], `AI_Prediction_${activeSubTab}_Threats`)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6, padding: '10px 14px',
                  background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)',
                  borderRadius: 12, color: 'var(--color-primary)', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                  transition: 'var(--transition-hover)', whiteSpace: 'nowrap'
                }}
                title="Export active tab to CSV"
              >
                <Download size={14} /> Export CSV
              </button>
            </div>

            {/* Threat grid */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSubTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                  gap: 'var(--space-lg)',
                  marginBottom: 'var(--space-xl)',
                }}
              >
                {threats[activeSubTab].length === 0 ? (
                  <div style={{
                    gridColumn: '1/-1', textAlign: 'center', padding: 48,
                    background: 'rgba(15,23,42,0.3)',
                    backdropFilter: 'blur(12px)',
                    borderRadius: 'var(--radius-modal)',
                    borderTop: '1px solid rgba(148,163,184,0.06)',
                    borderRight: '1px solid rgba(148,163,184,0.06)',
                    borderBottom: '1px solid rgba(148,163,184,0.06)',
                    borderLeft: '1px solid rgba(148,163,184,0.06)',
                  }}>
                    <ShieldCheck size={36} color="#22C55E" style={{ marginBottom: 12, filter: 'drop-shadow(0 0 8px rgba(34,197,94,0.3))' }} />
                    <div style={{ color: 'var(--color-success)', fontSize: 15, fontWeight: 600, marginBottom: 4 }}>
                      All Clear
                    </div>
                    <div style={{ color: 'var(--color-text-tertiary)', fontSize: 12 }}>
                      No {activeSubTab} threats detected ✓
                    </div>
                  </div>
                ) : (
                  threats[activeSubTab].map((t) => (
                    <ThreatCard key={t.id} threat={t} />
                  ))
                )}
              </motion.div>
            </AnimatePresence>

            {/* AI Summary */}
            <AISummaryCard summary={result.summary} lastUpdated={result.last_updated} sources={result.search_sources} />
          </motion.div>
        )}
      </div>
    </div>
  );
};
