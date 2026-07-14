import { useEffect, useRef, useCallback } from 'react';
import { useLocationStore } from '../stores/locationStore';

const FALLBACK_LAT = 19.0952;
const FALLBACK_LNG = 74.7496;
const FALLBACK_CITY = 'Ahilyanagar, India';

export const useGeolocation = () => {
  const { setLocation, setCity, setPermission } = useLocationStore();
  const watchId = useRef<number | null>(null);
  const hasReversedGeocoded = useRef(false);

  const reverseGeocode = useCallback(async (latitude: number, longitude: number) => {
    try {
      const revRes = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
      );
      if (revRes.ok) {
        const data = await revRes.json();
        const addr = data.address || {};
        const city = addr.city || addr.town || addr.village || addr.county || 'Unknown';
        const country = addr.country || '';
        setCity(country ? `${city}, ${country}` : city);
      }
    } catch {
      setCity('Location acquired');
    }
  }, [setCity]);

  const applyFallbackLocation = useCallback(() => {
    const store = useLocationStore.getState();
    if (!store.isManual) {
      store.setLocation(FALLBACK_LAT, FALLBACK_LNG, 1000);
      store.setCity(FALLBACK_CITY);
      // We keep permission as 'denied' to show the warning, but we have valid fallback coords
    }
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      setPermission('denied');
      applyFallbackLocation();
      return;
    }

    // Check existing permission status via Permissions API (if available)
    if (navigator.permissions) {
      navigator.permissions.query({ name: 'geolocation' }).then((result) => {
        if (result.state === 'granted') {
          setPermission('granted');
        } else if (result.state === 'denied') {
          setPermission('denied');
          applyFallbackLocation();
          return;
        } else {
          setPermission('pending');
        }

        // Listen for permission changes (e.g., user changes setting in browser)
        result.addEventListener('change', () => {
          if (result.state === 'granted') {
            setPermission('granted');
            // Re-request position if permission was just granted
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                const { latitude, longitude, accuracy } = pos.coords;
                const store = useLocationStore.getState();
                if (!store.isManual) {
                  store.setLocation(latitude, longitude, accuracy);
                  reverseGeocode(latitude, longitude);
                }
              },
              () => {
                applyFallbackLocation();
              },
              { enableHighAccuracy: false, timeout: 30000 }
            );
          } else if (result.state === 'denied') {
            setPermission('denied');
            applyFallbackLocation();
          }
        });
      }).catch(() => {
        // Permissions API not fully supported, proceed with watchPosition
      });
    }

    setPermission('pending');

    watchId.current = navigator.geolocation.watchPosition(
      async (pos) => {
        if (useLocationStore.getState().isManual) return;

        const { latitude, longitude, accuracy } = pos.coords;
        setLocation(latitude, longitude, accuracy);
        setPermission('granted');

        // Only reverse geocode once per session to respect Nominatim rate limits
        if (!hasReversedGeocoded.current) {
          hasReversedGeocoded.current = true;
          await reverseGeocode(latitude, longitude);
        }
      },
      (err) => {
        console.warn('Geolocation error:', err.message);
        setPermission('denied');
        applyFallbackLocation();
      },
      { enableHighAccuracy: false, timeout: 30000, maximumAge: 60000 }
    );

    return () => {
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    };
  }, [setLocation, setCity, setPermission, reverseGeocode, applyFallbackLocation]);
};
