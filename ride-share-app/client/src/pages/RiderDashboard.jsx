import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import Map from '../components/Map';
import { sampleLocations, calculateDistance } from '../utils/mapUtils';

const RiderDashboard = () => {
  const { user, socket, currentRide, setCurrentRide, addNotification } = useApp();
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [pickupCoords, setPickupCoords] = useState(null);
  const [dropoffCoords, setDropoffCoords] = useState(null);
  const [priceEstimate, setPriceEstimate] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [rideHistory, setRideHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (socket) {
      socket.on('ride:accepted', (data) => {
        setCurrentRide(data.ride);
        setDriverLocation(data.driver.location);
        addNotification(`Driver ${data.driver.name} accepted your ride!`, 'success');
      });

      socket.on('ride:started', (ride) => {
        setCurrentRide(ride);
        addNotification('Your ride has started!', 'success');
      });

      socket.on('ride:completed', (ride) => {
        setCurrentRide(null);
        setPickup('');
        setDropoff('');
        setPickupCoords(null);
        setDropoffCoords(null);
        setPriceEstimate(null);
        setDriverLocation(null);
        addNotification('Ride completed! Thank you for using RideShare.', 'success');
        loadRideHistory();
      });

      socket.on('ride:driver-location', (data) => {
        setDriverLocation(data.location);
      });
    }

    return () => {
      if (socket) {
        socket.off('ride:accepted');
        socket.off('ride:started');
        socket.off('ride:completed');
        socket.off('ride:driver-location');
      }
    };
  }, [socket]);

  useEffect(() => {
    loadRideHistory();
  }, []);

  const loadRideHistory = async () => {
    try {
      const result = await api.getRideHistory(user.id);
      setRideHistory(result.rides || []);
    } catch (error) {
      console.error('Failed to load ride history:', error);
    }
  };

  const handleLocationSelect = (type, location) => {
    const coords = sampleLocations[location];
    if (type === 'pickup') {
      setPickup(location);
      setPickupCoords(coords);
    } else {
      setDropoff(location);
      setDropoffCoords(coords);
    }

    if (type === 'dropoff' && pickupCoords && coords) {
      const distance = calculateDistance(
        pickupCoords[0],
        pickupCoords[1],
        coords[0],
        coords[1]
      );
      calculatePrice(distance);
    } else if (type === 'pickup' && dropoffCoords && coords) {
      const distance = calculateDistance(
        coords[0],
        coords[1],
        dropoffCoords[0],
        dropoffCoords[1]
      );
      calculatePrice(distance);
    }
  };

  const calculatePrice = async (distance) => {
    try {
      const result = await api.calculatePrice(distance);
      setPriceEstimate(result);
    } catch (error) {
      console.error('Failed to calculate price:', error);
    }
  };

  const requestRide = () => {
    if (!pickup || !dropoff || !priceEstimate) {
      addNotification('Please select pickup and dropoff locations', 'error');
      return;
    }

    const rideData = {
      userId: user.id,
      name: user.name,
      pickup: pickupCoords,
      dropoff: dropoffCoords,
      distance: priceEstimate.distance,
      price: priceEstimate.total
    };

    socket.emit('rider:request-ride', rideData);
    setCurrentRide({ ...rideData, status: 'pending' });
    addNotification('Searching for nearby drivers...', 'info');
  };

  const cancelRide = () => {
    setCurrentRide(null);
    setPickup('');
    setDropoff('');
    setPickupCoords(null);
    setDropoffCoords(null);
    setPriceEstimate(null);
    addNotification('Ride cancelled', 'info');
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
                        Driver: {ride.driverName || 'N/A'}
                      </p>
                      <p className="text-sm text-gray-600">
                        Distance: {ride.distance?.toFixed(2)} km
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">${ride.price}</p>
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
            center={pickupCoords || [40.7128, -74.0060]}
            zoom={12}
            pickup={pickupCoords}
            dropoff={dropoffCoords}
            driverLocation={driverLocation}
            showRoute={pickupCoords && dropoffCoords}
          />
        </div>

        <div className="space-y-4 overflow-y-auto">
          <div className="card">
            <h2 className="text-2xl font-bold mb-4">Book a Ride</h2>

            {!currentRide ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Pickup Location</label>
                  <select
                    value={pickup}
                    onChange={(e) => handleLocationSelect('pickup', e.target.value)}
                    className="input-field"
                  >
                    <option value="">Select pickup location</option>
                    {Object.keys(sampleLocations).map((loc) => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Dropoff Location</label>
                  <select
                    value={dropoff}
                    onChange={(e) => handleLocationSelect('dropoff', e.target.value)}
                    className="input-field"
                  >
                    <option value="">Select dropoff location</option>
                    {Object.keys(sampleLocations).map((loc) => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>

                {priceEstimate && (
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <h3 className="font-bold text-lg mb-3">Price Estimate</h3>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Distance</span>
                      <span className="font-semibold">{priceEstimate.distance.toFixed(2)} km</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Base Fare</span>
                      <span className="font-semibold">${priceEstimate.baseFare}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Per km (${priceEstimate.perKmRate})</span>
                      <span className="font-semibold">${priceEstimate.subtotal}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Commission (15%)</span>
                      <span className="font-semibold">${priceEstimate.commission}</span>
                    </div>
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between">
                        <span className="font-bold text-lg">Total</span>
                        <span className="font-bold text-2xl">${priceEstimate.total}</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      💡 Driver earns ${priceEstimate.driverEarnings} (85% of fare)
                    </p>
                  </div>
                )}

                <button
                  onClick={requestRide}
                  disabled={!pickup || !dropoff}
                  className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Request Ride
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className={`text-center py-6 rounded-lg ${
                  currentRide.status === 'pending' ? 'bg-yellow-50' :
                  currentRide.status === 'accepted' ? 'bg-blue-50' :
                  'bg-green-50'
                }`}>
                  <div className="text-4xl mb-2">
                    {currentRide.status === 'pending' ? '🔍' :
                     currentRide.status === 'accepted' ? '🚗' : '✅'}
                  </div>
                  <h3 className="font-bold text-xl mb-1">
                    {currentRide.status === 'pending' ? 'Finding Driver...' :
                     currentRide.status === 'accepted' ? 'Driver On The Way' :
                     'Ride In Progress'}
                  </h3>
                  {currentRide.driverName && (
                    <p className="text-gray-600">Driver: {currentRide.driverName}</p>
                  )}
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex items-start space-x-2">
                      <span className="text-green-500 font-bold">P</span>
                      <span className="text-gray-600">{pickup}</span>
                    </div>
                    <div className="flex items-start space-x-2">
                      <span className="text-red-500 font-bold">D</span>
                      <span className="text-gray-600">{dropoff}</span>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex justify-between">
                      <span className="font-semibold">Total Fare</span>
                      <span className="font-bold text-xl">${currentRide.price}</span>
                    </div>
                  </div>
                </div>

                {currentRide.status === 'pending' && (
                  <button onClick={cancelRide} className="btn-danger w-full">
                    Cancel Ride
                  </button>
                )}
              </div>
            )}
          </div>

          <button onClick={() => setShowHistory(true)} className="btn-secondary w-full">
            View Ride History
          </button>
        </div>
      </div>
    </div>
  );
};

export default RiderDashboard;
