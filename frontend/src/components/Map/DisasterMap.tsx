import React from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import type { DisasterEvent } from '../../types/disaster';
import { PulsingMarker } from './PulsingMarker';
import { UserLocationMarker } from './UserLocationMarker';
import { AlertRadiusCircle } from './AlertRadiusCircle';
import { MapLegend } from './MapLegend';
import 'leaflet/dist/leaflet.css';

interface FlyToUserProps { lat: number; lng: number; }
const FlyToUser: React.FC<FlyToUserProps> = ({ lat, lng }) => {
  const map = useMap();
  React.useEffect(() => {
    map.flyTo([lat, lng], 8, { duration: 1.5 });
  }, [lat, lng, map]);
  return null;
};

interface DisasterMapProps {
  disasters: DisasterEvent[];
  userLat?: number | null;
  userLng?: number | null;
  alertRadius?: number;
  showRadius?: boolean;
  onMarkerClick?: (d: DisasterEvent) => void;
  style?: React.CSSProperties;
}

export const DisasterMap: React.FC<DisasterMapProps> = ({
  disasters, userLat, userLng, alertRadius = 250, showRadius = false, onMarkerClick, style
}) => {
  // Use user's location as center when available, otherwise fallback to India center
  const mapCenter: [number, number] = (userLat != null && userLng != null)
    ? [userLat, userLng]
    : [20.5937, 78.9629];
  const mapZoom = (userLat != null && userLng != null) ? 8 : 4;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', ...style }}>
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        style={{ width: '100%', height: '100%' }}
        zoomControl={true}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          subdomains="abcd"
          maxZoom={19}
        />

        {disasters.map((d) => (
          <PulsingMarker
            key={d.id}
            disaster={d}
            onClick={() => onMarkerClick?.(d)}
          />
        ))}

        {userLat != null && userLng != null && (
          <>
            <UserLocationMarker lat={userLat} lng={userLng} />
            {showRadius && (
              <AlertRadiusCircle lat={userLat} lng={userLng} radiusKm={alertRadius} />
            )}
            <FlyToUser lat={userLat} lng={userLng} />
          </>
        )}
      </MapContainer>
      <MapLegend />
    </div>
  );
};
