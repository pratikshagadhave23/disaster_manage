import React from 'react';
import { Circle } from 'react-leaflet';

interface AlertRadiusCircleProps {
  lat: number;
  lng: number;
  radiusKm: number;
}

export const AlertRadiusCircle: React.FC<AlertRadiusCircleProps> = ({ lat, lng, radiusKm }) => {
  return (
    <Circle
      center={[lat, lng]}
      radius={radiusKm * 1000}
      pathOptions={{
        color: '#3B82F6',
        fillColor: '#3B82F6',
        fillOpacity: 0.06,
        weight: 1.5,
        dashArray: '6 4',
        opacity: 0.5,
      }}
    />
  );
};
