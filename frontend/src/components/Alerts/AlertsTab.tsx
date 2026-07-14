import React, { useEffect, useState } from 'react';
import { useLocationStore } from '../../stores/locationStore';
import { useAlertStore } from '../../stores/alertStore';
import { AlertCard } from './AlertCard';
import { AllClear } from './AllClear';
import { LocationDisplay } from './LocationDisplay';
import { RadiusSelector } from './RadiusSelector';
import { Bell, BellOff, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchAlerts } from '../../utils/api';

export const AlertsTab: React.FC = () => {
  const { city, lat, lng, alertRadius } = useLocationStore();
  const { alerts, setAlerts, notificationsEnabled, setNotificationsEnabled } = useAlertStore();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!lat || !lng) return;

    const loadAlerts = async () => {
      setLoading(true);
      try {
        const data = await fetchAlerts(lat, lng, alertRadius);
        
        // Filter by current date
        const today = new Date().toISOString().split('T')[0];
        const todaysAlerts = data.filter(a => {
           if (!a.start_time) return false;
           return a.start_time.startsWith(today);
        });

        setAlerts(todaysAlerts);

        // Notifications logic
        if (todaysAlerts.length > 0) {
           if (Notification.permission === 'granted') {
              new Notification('Disaster Alert!', {
                 body: `${todaysAlerts.length} active alert(s) today near ${city}`,
              });
           } else if (Notification.permission !== 'denied') {
              // Ask for permission if they haven't explicitly denied
              const perm = await Notification.requestPermission();
              if (perm === 'granted') {
                 setNotificationsEnabled(true);
                 new Notification('Disaster Alert!', {
                    body: `${todaysAlerts.length} active alert(s) today near ${city}`,
                 });
              }
           }
        }
      } catch (err) {
        console.error('Failed to fetch alerts:', err);
      } finally {
        setLoading(false);
      }
    };

    loadAlerts();
  }, [lat, lng, alertRadius, city, setAlerts, setNotificationsEnabled]);

  const toggleNotifications = () => {
    if (!notificationsEnabled && 'Notification' in window) {
      Notification.requestPermission().then(perm => {
         if (perm === 'granted') {
           setNotificationsEnabled(true);
         }
      });
    } else {
      setNotificationsEnabled(!notificationsEnabled);
    }
  };

  return (
    <div style={{ height: '100%', overflowY: 'auto' }}>
      <div style={{ maxWidth: 800, margin: '0 auto', padding: 'var(--space-xl)' }}>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
            <LocationDisplay />
            <button onClick={toggleNotifications} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: notificationsEnabled ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.08)',
              borderTop: `1px solid ${notificationsEnabled ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.15)'}`,
              borderRight: `1px solid ${notificationsEnabled ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.15)'}`,
              borderBottom: `1px solid ${notificationsEnabled ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.15)'}`,
              borderLeft: `1px solid ${notificationsEnabled ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.15)'}`,
              borderRadius: 10, padding: '8px 14px',
              color: notificationsEnabled ? '#22C55E' : '#EF4444',
              fontSize: 12, fontWeight: 500, cursor: 'pointer',
              transition: 'var(--transition-hover)',
            }}>
              {notificationsEnabled ? <Bell size={14} /> : <BellOff size={14} />}
              {notificationsEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
          <div style={{ marginTop: 12 }}>
            <RadiusSelector />
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
            <Loader2 size={32} color="var(--color-primary)" style={{ animation: 'spin 1s linear infinite' }} />
          </div>
        ) : (
          <>
            {/* Alert count */}
            {alerts.length > 0 && (
              <div style={{
                fontSize: 12, color: 'var(--color-text-secondary)', marginBottom: 12,
                fontFamily: 'var(--font-label)', fontWeight: 500,
              }}>
                <span style={{
                  background: 'linear-gradient(135deg, #EF4444, #F97316)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  fontWeight: 800, fontSize: 16,
                }}>{alerts.length}</span>
                <span style={{ marginLeft: 6 }}>alerts today within range</span>
              </div>
            )}

            {/* Alerts or AllClear */}
            <AnimatePresence>
              {alerts.length === 0 ? (
                <AllClear show city={city} />
              ) : (
                alerts.map((a, i) => (
                  <motion.div
                    key={a.id || i}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <AlertCard alert={a} />
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  );
};
