import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import Map from '../components/Map';
import { sampleLocations } from '../utils/mapUtils';

const DriverDashboard = () => {
  const { user, socket, currentRide, setCurrentRide, addNotification } = useApp();
  const [isOnline, setIsOnline] = useState(false);
  const [location, setLocation] = useState('Times Square');
  const [locationCoords, setLocationCoords] = useState(sampleLocations['Times Square']);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [rideHistory, setRideHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [earnings, setEarnings] = useState(0);

  useEffect(() => {
    loadRideHistory();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('ride:new-request', (ride) => {
        if (isOnline && !currentRide) {
          setPendingRequests((prev) => {
            if (!prev.find(r => r.id === ride.id)) {
              addNotification('New ride request available!', 'info');
              return [...prev, ride];
            }
            return prev;
          });
        }
      });

      socket.on('ride:taken', (data) => {
        setPendingRequests((prev) => prev.filter(r => r.id !== data.rideId));
      });
    }

    return () => {
      if (socket) {
        socket.off('ride:new-request');
        socket.off('ride:taken');
      }
    };
  }, [socket, isOnline, currentRide]);

  const loadRideHistory = async () => {
    try {
      const result = await api.getRideHistory(user.id);
      const rides = result.rides || [];
      setRideHistory(rides);
      
      const totalEarnings = rides
        .filter(r => r.status === 'completed')
        .reduce((sum, r) => sum + parseFloat(r.price) * 0.85, 0);
      setEarnings(totalEarnings);
    } catch (error) {
      console.error('Failed to load ride history:', error);
    }
  };

  const toggleOnline = () => {
    if (!isOnline) {
      socket.emit('driver:online', {
        userId: user.id,
        name: user.name,
        location: locationCoords
      });
      setIsOnline(true);
      addNotification('You are now online and available for rides', 'success');
    } else {
      socket.emit('driver:offline', { userId: user.id });
      setIsOnline(false);
      setPendingRequests([]);
      addNotification('You are now offline', 'info');
    }
  };

  const handleLocationChange = (newLocation) => {
    const coords = sampleLocations[newLocation];
    setLocation(newLocation);
    setLocationCoords(coords);
    
    if (isOnline) {
      socket.emit('driver:location-update', {
        userId: user.id,
        location: coords
      });
    }
  };

  const acceptRide = (ride) => {
    socket.emit('driver:accept-ride', {
      rideId: ride.id,
      driverId: user.id,
      driverName: user.name,
      driverLocation: locationCoords
    });
    setCurrentRide({ ...ride, status: 'accepted' });
    setPendingRequests([]);
    addNotification(`Ride accepted! Heading to pickup location.`, 'success');
  };

  const startRide = () => {
    socket.emit('driver:start-ride', { rideId: currentRide.id });
    setCurrentRide({ ...currentRide, status: 'in-progress' });
    addNotification('Ride started!', 'success');
  };

  const completeRide = () => {
    socket.emit('driver:complete-ride', {
      rideId: currentRide.id,
      driverId: user.id
    });
    const earning = parseFloat(currentRide.price) * 0.85;
    setEarnings(prev => prev + earning);
    setCurrentRide(null);
    addNotification(`Ride completed! You earned $${earning.toFixed(2)}`, 'success');
    loadRideHistory();
  };

  if (showHistory) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold">Ride History</h2>
            <button onClick={() => setShowHistory(false)} className="btn-secondary">
              Back to Dashboard
            </button>
          </div>

          <div className="card mb-6">
            <div className="text-center">
              <p className="text-gray-600 mb-2">Total Earnings</p>
              <p className="text-4xl font-bold text-green-600">${earnings.toFixed(2)}</p>
              <p className="text-sm text-gray-500 mt-2">
                {rideHistory.filter(r => r.status === 'completed').length} completed rides
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {rideHistory.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-gray-500 text-lg">No rides yet</p>
              </div>
            ) : (
              rideHistory.map((ride) => (
                <div key={ride.id} className="card">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          ride.status === 'completed' ? 'bg-green-100 text-green-800' :
                          ride.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {ride.status}
                        </span>
                        <span className="text-sm text-gray-500">
                          {new Date(ride.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">
                        Rider: {ride.riderName}
                      </p>
                      <p className="text-sm text-gray-600">
                        Distance: {ride.distance?.toFixed(2)} km
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">
                        ${(parseFloat(ride.price) * 0.85).toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500">Your earnings</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="grid lg:grid-cols-3 gap-6 p-6 h-[calc(100vh-4rem)]">
        <div className="lg:col-span-2 h-full">
          <Map
            center={locationCoords}
            zoom={12}
            pickup={currentRide?.pickup}
            dropoff={currentRide?.dropoff}
            driverLocation={locationCoords}
            showRoute={currentRide?.pickup && currentRide?.dropoff}
          />
        </div>

        <div className="space-y-4 overflow-y-auto">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold">Driver Status</h2>
                <p className="text-sm text-gray-600">
                  {isOnline ? '🟢 Online' : '🔴 Offline'}
                </p>
              </div>
              <button
                onClick={toggleOnline}
                className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                  isOnline
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : 'bg-green-500 text-white hover:bg-green-600'
                }`}
              >
                {isOnline ? 'Go Offline' : 'Go Online'}
              </button>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-green-600">${earnings.toFixed(2)}</p>
                  <p className="text-xs text-gray-600">Total Earnings</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{rideHistory.filter(r => r.status === 'completed').length}</p>
                  <p className="text-xs text-gray-600">Completed Rides</p>
                </div>
              </div>
            </div>
          </div>

          {isOnline && !currentRide && (
            <div className="card">
              <label className="block text-sm font-semibold mb-2">Your Current Location</label>
              <select
                value={location}
                onChange={(e) => handleLocationChange(e.target.value)}
                className="input-field"
              >
                {Object.keys(sampleLocations).map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-2">
                💡 Update your location to receive nearby ride requests
              </p>
            </div>
          )}

          {!currentRide && pendingRequests.length > 0 && (
            <div className="card">
              <h3 className="font-bold text-lg mb-4">Available Rides ({pendingRequests.length})</h3>
              <div className="space-y-3">
                {pendingRequests.map((ride) => (
                  <div key={ride.id} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-semibold">{ride.riderName}</p>
                        <p className="text-sm text-gray-600">
                          {ride.distance?.toFixed(2)} km
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold">${ride.price}</p>
                        <p className="text-xs text-green-600 font-semibold">
                          You earn: ${(parseFloat(ride.price) * 0.85).toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => acceptRide(ride)}
                      className="btn-success w-full"
                    >
                      Accept Ride
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentRide && (
            <div className="card">
              <div className={`text-center py-6 rounded-lg mb-4 ${
                currentRide.status === 'accepted' ? 'bg-blue-50' : 'bg-green-50'
              }`}>
                <div className="text-4xl mb-2">
                  {currentRide.status === 'accepted' ? '🚗' : '✅'}
                </div>
                <h3 className="font-bold text-xl mb-1">
                  {currentRide.status === 'accepted' ? 'Heading to Pickup' : 'Ride In Progress'}
                </h3>
                <p className="text-gray-600">Rider: {currentRide.riderName}</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-start space-x-2">
                    <span className="text-green-500 font-bold">P</span>
                    <span className="text-gray-600">Pickup Location</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="text-red-500 font-bold">D</span>
                    <span className="text-gray-600">Dropoff Location</span>
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Total Fare</span>
                    <span className="font-semibold">${currentRide.price}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Your Earnings (85%)</span>
                    <span className="font-bold text-xl text-green-600">
                      ${(parseFloat(currentRide.price) * 0.85).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {currentRide.status === 'accepted' && (
                <button onClick={startRide} className="btn-success w-full">
                  Start Ride
                </button>
              )}

              {currentRide.status === 'in-progress' && (
                <button onClick={completeRide} className="btn-primary w-full">
                  Complete Ride
                </button>
              )}
            </div>
          )}

          <button onClick={() => setShowHistory(true)} className="btn-secondary w-full">
            View Earnings & History
          </button>
        </div>
      </div>
    </div>
  );
};

export default DriverDashboard;
