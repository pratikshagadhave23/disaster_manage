import React from 'react';
import { Navigation, Loader2 } from 'lucide-react';
import { useLocationStore } from '../../stores/locationStore';

export const LocationDisplay: React.FC = () => {
  const { city, lat, lng, permissionStatus } = useLocationStore();
  const [locating, setLocating] = React.useState(false);

  const handleLocateMe = () => {
    if (!navigator.geolocation) return;
    
    setLocating(true);
    useLocationStore.getState().setIsManual(false);
    
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const store = useLocationStore.getState();
        store.setLocation(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
        store.setPermission('granted');
        
        // Reverse geocode
        try {
          const revRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`
          );
          if (revRes.ok) {
            const data = await revRes.json();
            const addr = data.address || {};
            const cityName = addr.city || addr.town || addr.village || addr.county || 'Unknown';
            const country = addr.country || '';
            store.setCity(country ? `${cityName}, ${country}` : cityName);
          }
        } catch {
          store.setCity('Location acquired');
        }
        
        setLocating(false);
      },
      (err) => {
        const store = useLocationStore.getState();
        store.setLocation(19.0952, 74.7496, 1000);
        store.setCity('Ahilyanagar, India');
        // keep permission denied to show the warning, or set it to granted if we want to dismiss the error state
        alert('Location access denied. Falling back to Ahilyanagar.');
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 30000 }
    );
  };

  const getStatusText = () => {
    if (lat && lng && city) return city;
    if (lat && lng) return 'Location acquired';
    if (permissionStatus === 'denied') return 'Location access denied';
    if (permissionStatus === 'pending') return 'Waiting for location…';
    return 'Detecting location…';
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{
        width: 42, height: 42, borderRadius: 12,
        background: permissionStatus === 'denied'
          ? 'linear-gradient(135deg, rgba(239,68,68,0.15), rgba(239,68,68,0.1))'
          : 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(6,182,212,0.1))',
        borderTop: `1px solid ${permissionStatus === 'denied' ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.2)'}`,
        borderRight: `1px solid ${permissionStatus === 'denied' ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.2)'}`,
        borderBottom: `1px solid ${permissionStatus === 'denied' ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.2)'}`,
        borderLeft: `1px solid ${permissionStatus === 'denied' ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.2)'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `0 0 16px ${permissionStatus === 'denied' ? 'rgba(239,68,68,0.1)' : 'rgba(59,130,246,0.1)'}`,
      }}>
        {locating ? (
          <Loader2 size={18} color="var(--color-primary)" style={{ animation: 'spin 1s linear infinite' }} />
        ) : (
          <Navigation size={18} color={permissionStatus === 'denied' ? '#EF4444' : 'var(--color-primary)'} />
        )}
      </div>
      <div>
        <div style={{
          fontWeight: 700, fontSize: 15,
          color: 'var(--color-text-primary)',
        }}>
          {getStatusText()}
        </div>
        <div style={{ fontSize: 11, color: 'var(--color-text-tertiary)', fontFamily: 'var(--font-label)', marginTop: 2 }}>
          {lat && lng ? `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E` : 'GPS pending'}
          {permissionStatus === 'denied' && (
            <span style={{ color: '#EF4444', marginLeft: 8 }}>⚠ GPS denied</span>
          )}
          
          <button
            onClick={handleLocateMe}
            disabled={locating}
            style={{
              marginLeft: 12, padding: '2px 8px', borderRadius: 4,
              background: 'rgba(59,130,246,0.15)', color: 'var(--color-primary)',
              border: '1px solid rgba(59,130,246,0.3)', fontSize: 10, cursor: locating ? 'wait' : 'pointer'
            }}
          >
            {locating ? '⏳ Locating…' : '📍 Locate Me'}
          </button>
        </div>
      </div>
    </div>
  );
};
