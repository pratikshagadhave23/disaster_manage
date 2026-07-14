import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { fetchAlerts } from '../utils/api';
import { useLocationStore } from '../stores/locationStore';
import { useAlertStore } from '../stores/alertStore';
import { getDisasterEmoji, formatDistance } from '../utils/helpers';

const playBeep = () => {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    osc.start();
    osc.stop(ctx.currentTime + 0.8);
  } catch {}
};

export const useAlerts = () => {
  const { lat, lng, alertRadius } = useLocationStore();
  // Get setter via ref so it never triggers the effect
  const setAlertsRef = useRef(useAlertStore.getState().setAlerts);
  const prevAlertIds = useRef<Set<string>>(new Set());
  // Track the previous alert IDs string to avoid re-running for same data
  const prevIdsKey = useRef<string>('');

  const { data: alerts = [] } = useQuery({
    queryKey: ['alerts', lat, lng, alertRadius],
    queryFn: () => fetchAlerts(lat!, lng!, alertRadius),
    enabled: lat !== null && lng !== null,
    refetchInterval: 60000,
    staleTime: 30000,
  });

  useEffect(() => {
    // Stable key — only run when actual IDs change
    const idsKey = alerts.map((a) => a.id).sort().join(',');
    if (idsKey === prevIdsKey.current) return;
    prevIdsKey.current = idsKey;

    // Update store without triggering this effect again
    setAlertsRef.current(alerts);

    const newAlerts = alerts.filter((a) => !prevAlertIds.current.has(a.id));
    newAlerts.forEach((alert) => {
      const emoji = getDisasterEmoji(alert.type);
      const dist = formatDistance(alert.distance_km);

      toast.error(`${emoji} ${alert.title} — ${dist} away`, {
        duration: 6000,
        style: {
          background: '#1a0a0a',
          border: '1px solid #EF4444',
          color: '#F8FAFC',
        },
      });

      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`${emoji} ${alert.title}`, {
          body: `${dist} from your location`,
        });
      }

      if (alert.severity === 'CRITICAL') playBeep();
    });

    prevAlertIds.current = new Set(alerts.map((a) => a.id));
  }, [alerts]); // eslint-disable-line react-hooks/exhaustive-deps

  return { alerts };
};
