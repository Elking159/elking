import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const createCustomIcon = (color, label) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="position: relative;">
        <div style="
          background-color: ${color}; 
          width: 36px; 
          height: 36px; 
          border-radius: 50%; 
          border: 4px solid white; 
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          color: white;
          font-size: 14px;
        ">${label}</div>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18]
  });
};

const MapUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
};

const Map = ({ 
  center = [40.7128, -74.0060], 
  zoom = 13, 
  markers = [], 
  pickup, 
  dropoff,
  driverLocation,
  showRoute = false 
}) => {
  const mapRef = useRef();

  return (
    <div className="w-full h-full rounded-xl overflow-hidden shadow-lg">
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater center={center} />
        
        {pickup && (
          <Marker position={pickup} icon={createCustomIcon('#10B981', 'P')}>
            <Popup>
              <div className="font-semibold">Pickup Location</div>
            </Popup>
          </Marker>
        )}
        
        {dropoff && (
          <Marker position={dropoff} icon={createCustomIcon('#EF4444', 'D')}>
            <Popup>
              <div className="font-semibold">Dropoff Location</div>
            </Popup>
          </Marker>
        )}
        
        {driverLocation && (
          <Marker position={driverLocation} icon={createCustomIcon('#000000', '🚗')}>
            <Popup>
              <div className="font-semibold">Driver Location</div>
            </Popup>
          </Marker>
        )}
        
        {markers.map((marker, idx) => (
          <Marker key={idx} position={marker.position} icon={createCustomIcon(marker.color || '#3B82F6', marker.label || '•')}>
            <Popup>
              <div className="font-semibold">{marker.title}</div>
              {marker.description && <div className="text-sm text-gray-600">{marker.description}</div>}
            </Popup>
          </Marker>
        ))}
        
        {showRoute && pickup && dropoff && (
          <Polyline
            positions={[pickup, dropoff]}
            color="#000000"
            weight={3}
            opacity={0.7}
            dashArray="10, 10"
          />
        )}
      </MapContainer>
    </div>
  );
};

export default Map;
