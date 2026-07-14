import React, { useState } from 'react';
import { MapPin, Navigation, ShieldAlert, Loader2 } from 'lucide-react';
import { useLocationStore } from '../stores/locationStore';
import { motion, AnimatePresence } from 'framer-motion';

export const LocationPermissionModal: React.FC = () => {
  const { permissionStatus, lat } = useLocationStore();
  const [requesting, setRequesting] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // Don't show if we already have location or user dismissed
  if (lat !== null || dismissed || permissionStatus === 'granted') return null;

  const handleRequestPermission = async () => {
    setRequesting(true);

    if (!navigator.geolocation) {
      useLocationStore.getState().setPermission('denied');
      setRequesting(false);
      return;
    }

    try {
      // Use getCurrentPosition to trigger the browser's permission prompt
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude, accuracy } = pos.coords;
          const store = useLocationStore.getState();
          store.setLocation(latitude, longitude, accuracy);
          store.setPermission('granted');
          store.setIsManual(false);

          // Reverse geocode to get city name
          try {
            const revRes = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
            );
            if (revRes.ok) {
              const data = await revRes.json();
              const addr = data.address || {};
              const city = addr.city || addr.town || addr.village || addr.county || 'Unknown';
              const country = addr.country || '';
              store.setCity(country ? `${city}, ${country}` : city);
            }
          } catch {
            store.setCity('Location acquired');
          }

          setRequesting(false);
        },
        (err) => {
          console.warn('Geolocation permission denied:', err.message);
          useLocationStore.getState().setPermission('denied');
          setRequesting(false);
        },
        { enableHighAccuracy: false, timeout: 30000 }
      );
    } catch {
      setRequesting(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 10000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          style={{
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(30, 41, 59, 0.95))',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(148, 163, 184, 0.1)',
            borderRadius: 20,
            padding: '40px 36px',
            maxWidth: 420,
            width: '90%',
            textAlign: 'center',
            boxShadow: '0 25px 60px rgba(0, 0, 0, 0.5), 0 0 40px rgba(59, 130, 246, 0.08)',
          }}
        >
          {/* Animated icon */}
          <motion.div
            animate={{
              boxShadow: [
                '0 0 20px rgba(59, 130, 246, 0.2)',
                '0 0 40px rgba(59, 130, 246, 0.4)',
                '0 0 20px rgba(59, 130, 246, 0.2)',
              ],
            }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(139, 92, 246, 0.15))',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
            }}
          >
            <MapPin size={32} color="#3B82F6" />
          </motion.div>

          <h2 style={{
            fontSize: 22,
            fontWeight: 800,
            color: 'var(--color-text-primary)',
            margin: '0 0 8px',
            fontFamily: 'var(--font-heading)',
          }}>
            Enable Your Location
          </h2>

          <p style={{
            fontSize: 14,
            color: 'var(--color-text-secondary)',
            margin: '0 0 8px',
            lineHeight: 1.6,
          }}>
            DisasterWatch needs your real-time location to show nearby disaster alerts and provide accurate predictions for your area.
          </p>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            marginBottom: 28,
            marginTop: 20,
          }}>
            {[
              { icon: <Navigation size={14} />, text: 'Real-time proximity alerts' },
              { icon: <ShieldAlert size={14} />, text: 'Personalized AI threat predictions' },
              { icon: <MapPin size={14} />, text: 'Auto-center map on your location' },
            ].map((item, i) => (
              <div key={i} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 14px',
                background: 'rgba(59, 130, 246, 0.06)',
                borderRadius: 10,
                border: '1px solid rgba(59, 130, 246, 0.1)',
              }}>
                <span style={{ color: '#3B82F6', flexShrink: 0 }}>{item.icon}</span>
                <span style={{ fontSize: 13, color: 'var(--color-text-secondary)', textAlign: 'left' }}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>

          {permissionStatus === 'denied' && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              borderRadius: 12,
              padding: '12px 16px',
              marginBottom: 20,
              fontSize: 12,
              color: '#EF4444',
              lineHeight: 1.5,
            }}>
              ⚠️ Location access was denied. Please enable it in your browser's site settings (click the lock icon in the address bar), then try again.
            </div>
          )}

          <button
            onClick={handleRequestPermission}
            disabled={requesting}
            style={{
              width: '100%',
              padding: '14px 24px',
              background: requesting
                ? 'rgba(59, 130, 246, 0.3)'
                : 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
              border: 'none',
              borderRadius: 14,
              color: '#fff',
              fontSize: 15,
              fontWeight: 700,
              cursor: requesting ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              transition: 'all 0.2s ease',
              boxShadow: requesting ? 'none' : '0 4px 20px rgba(59, 130, 246, 0.3)',
            }}
          >
            {requesting ? (
              <>
                <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                Requesting Access…
              </>
            ) : (
              <>
                <Navigation size={18} />
                Allow Location Access
              </>
            )}
          </button>

          <button
            onClick={() => setDismissed(true)}
            style={{
              marginTop: 12,
              padding: '10px 24px',
              background: 'transparent',
              border: '1px solid rgba(148, 163, 184, 0.15)',
              borderRadius: 12,
              color: 'var(--color-text-tertiary)',
              fontSize: 13,
              cursor: 'pointer',
              width: '100%',
              transition: 'all 0.2s ease',
            }}
          >
            Skip — I'll search manually
          </button>

          <p style={{
            fontSize: 11,
            color: 'var(--color-text-tertiary)',
            marginTop: 16,
            opacity: 0.7,
          }}>
            🔒 Your location is only used locally and never stored on our servers.
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
