import React from 'react';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

interface UserLocationMarkerProps {
  lat: number;
  lng: number;
}

export const UserLocationMarker: React.FC<UserLocationMarkerProps> = ({ lat, lng }) => {
  const icon = L.divIcon({
    className: '',
    html: `<div class="user-location-dot"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });

  return (
    <Marker position={[lat, lng]} icon={icon}>
      <Popup>
        <div style={{ fontFamily: 'Inter, sans-serif', color: '#F8FAFC', fontSize: 13 }}>
          <strong>📍 Your Location</strong>
          <br />
          <span style={{ color: '#94A3B8', fontSize: 11 }}>
            {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
          </span>
        </div>
      </Popup>
    </Marker>
  );
};
