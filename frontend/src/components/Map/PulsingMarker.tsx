import React from 'react';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import type { DisasterEvent } from '../../types/disaster';
import { getDisasterEmoji, getTimeAgo } from '../../utils/helpers';

interface PulsingMarkerProps {
  disaster: DisasterEvent;
  onClick?: () => void;
}

export const PulsingMarker: React.FC<PulsingMarkerProps> = ({ disaster, onClick }) => {
  const typeClass = `marker-${disaster.type.toUpperCase()}`;

  const icon = L.divIcon({
    className: '',
    html: `<div class="marker-pin ${typeClass}"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });

  return (
    <Marker
      position={[disaster.latitude, disaster.longitude]}
      icon={icon}
      eventHandlers={{ click: () => onClick?.() }}
    >
      <Popup closeButton={false}>
        <div style={{ fontFamily: 'Inter, sans-serif', width: 220 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <span style={{ fontSize: 20 }}>{getDisasterEmoji(disaster.type)}</span>
            <strong style={{ color: '#F8FAFC', fontSize: 13, lineHeight: 1.3 }}>{disaster.title}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{
              background: `var(--color-${disaster.severity.toLowerCase()})`,
              color: '#000',
              padding: '2px 6px',
              borderRadius: 4,
              fontSize: 10,
              fontWeight: 800,
            }}>
              {disaster.severity}
            </span>
            <span style={{ color: '#94A3B8', fontSize: 11 }}>{getTimeAgo(disaster.start_time)}</span>
          </div>
        </div>
      </Popup>
    </Marker>
  );
};
