export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (value) => {
  return (value * Math.PI) / 180;
};

export const defaultCenter = [40.7128, -74.0060];

export const sampleLocations = {
  'Times Square': [40.7580, -73.9855],
  'Central Park': [40.7829, -73.9654],
  'Brooklyn Bridge': [40.7061, -73.9969],
  'Empire State Building': [40.7484, -73.9857],
  'Statue of Liberty': [40.6892, -74.0445],
  'JFK Airport': [40.6413, -73.7781],
  'LaGuardia Airport': [40.7769, -73.8740],
  'Wall Street': [40.7074, -74.0113],
  'Madison Square Garden': [40.7505, -73.9934],
  'Grand Central': [40.7527, -73.9772]
};

export const createCustomIcon = (color) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="background-color: ${color}; width: 30px; height: 30px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15]
  });
};
