import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// In-memory data storage
const users = new Map();
const rides = new Map();
const activeDrivers = new Map();
const activeRiders = new Map();

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'RideShare API is running' });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, phone, userType } = req.body;
  
  if (!name || !email || !userType) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const userId = uuidv4();
  const user = {
    id: userId,
    name,
    email,
    phone,
    userType,
    rating: 5.0,
    totalRides: 0,
    createdAt: new Date().toISOString()
  };

  users.set(userId, user);
  res.json({ success: true, user });
});

app.post('/api/auth/login', (req, res) => {
  const { email } = req.body;
  
  const user = Array.from(users.values()).find(u => u.email === email);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({ success: true, user });
});

app.get('/api/rides/:userId', (req, res) => {
  const { userId } = req.params;
  const userRides = Array.from(rides.values()).filter(
    ride => ride.riderId === userId || ride.driverId === userId
  );
  res.json({ rides: userRides });
});

app.post('/api/rides/calculate-price', (req, res) => {
  const { distance } = req.body;
  
  const baseFare = 2.50;
  const perKmRate = 1.20;
  const commission = 0.15;
  
  const subtotal = baseFare + (distance * perKmRate);
  const commissionAmount = subtotal * commission;
  const total = subtotal + commissionAmount;
  
  res.json({
    distance,
    baseFare,
    perKmRate,
    subtotal: subtotal.toFixed(2),
    commission: commissionAmount.toFixed(2),
    total: total.toFixed(2),
    driverEarnings: subtotal.toFixed(2)
  });
});

app.get('/api/drivers/available', (req, res) => {
  const availableDrivers = Array.from(activeDrivers.values()).filter(d => d.available);
  res.json({ drivers: availableDrivers });
});

// Socket.IO for real-time communication
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('driver:online', (data) => {
    const { userId, name, location } = data;
    activeDrivers.set(userId, {
      userId,
      socketId: socket.id,
      name,
      location,
      available: true,
      currentRide: null
    });
    io.emit('drivers:update', Array.from(activeDrivers.values()));
    console.log(`Driver ${name} is now online`);
  });

  socket.on('driver:offline', (data) => {
    const { userId } = data;
    activeDrivers.delete(userId);
    io.emit('drivers:update', Array.from(activeDrivers.values()));
    console.log(`Driver offline: ${userId}`);
  });

  socket.on('driver:location-update', (data) => {
    const { userId, location } = data;
    const driver = activeDrivers.get(userId);
    if (driver) {
      driver.location = location;
      activeDrivers.set(userId, driver);
      
      if (driver.currentRide) {
        const ride = rides.get(driver.currentRide);
        if (ride) {
          io.to(ride.riderSocketId).emit('ride:driver-location', { location });
        }
      }
    }
  });

  socket.on('rider:request-ride', (data) => {
    const { userId, name, pickup, dropoff, distance, price } = data;
    
    const rideId = uuidv4();
    const ride = {
      id: rideId,
      riderId: userId,
      riderName: name,
      riderSocketId: socket.id,
      pickup,
      dropoff,
      distance,
      price,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    
    rides.set(rideId, ride);
    activeRiders.set(userId, { ...ride, socketId: socket.id });
    
    const availableDrivers = Array.from(activeDrivers.values()).filter(d => d.available);
    availableDrivers.forEach(driver => {
      io.to(driver.socketId).emit('ride:new-request', ride);
    });
    
    console.log(`New ride request: ${rideId}`);
  });

  socket.on('driver:accept-ride', (data) => {
    const { rideId, driverId, driverName, driverLocation } = data;
    
    const ride = rides.get(rideId);
    if (ride && ride.status === 'pending') {
      ride.driverId = driverId;
      ride.driverName = driverName;
      ride.driverLocation = driverLocation;
      ride.status = 'accepted';
      ride.acceptedAt = new Date().toISOString();
      rides.set(rideId, ride);
      
      const driver = activeDrivers.get(driverId);
      if (driver) {
        driver.available = false;
        driver.currentRide = rideId;
        activeDrivers.set(driverId, driver);
      }
      
      io.to(ride.riderSocketId).emit('ride:accepted', {
        ride,
        driver: { id: driverId, name: driverName, location: driverLocation }
      });
      
      const otherDrivers = Array.from(activeDrivers.values()).filter(d => d.userId !== driverId);
      otherDrivers.forEach(d => {
        io.to(d.socketId).emit('ride:taken', { rideId });
      });
      
      console.log(`Ride ${rideId} accepted by driver ${driverName}`);
    }
  });

  socket.on('driver:start-ride', (data) => {
    const { rideId } = data;
    const ride = rides.get(rideId);
    if (ride) {
      ride.status = 'in-progress';
      ride.startedAt = new Date().toISOString();
      rides.set(rideId, ride);
      io.to(ride.riderSocketId).emit('ride:started', ride);
      console.log(`Ride ${rideId} started`);
    }
  });

  socket.on('driver:complete-ride', (data) => {
    const { rideId, driverId } = data;
    const ride = rides.get(rideId);
    if (ride) {
      ride.status = 'completed';
      ride.completedAt = new Date().toISOString();
      rides.set(rideId, ride);
      
      const driver = activeDrivers.get(driverId);
      if (driver) {
        driver.available = true;
        driver.currentRide = null;
        activeDrivers.set(driverId, driver);
      }
      
      const riderUser = users.get(ride.riderId);
      if (riderUser) {
        riderUser.totalRides++;
        users.set(ride.riderId, riderUser);
      }
      
      const driverUser = users.get(driverId);
      if (driverUser) {
        driverUser.totalRides++;
        users.set(driverId, driverUser);
      }
      
      io.to(ride.riderSocketId).emit('ride:completed', ride);
      io.emit('drivers:update', Array.from(activeDrivers.values()));
      
      console.log(`Ride ${rideId} completed`);
    }
  });

  socket.on('disconnect', () => {
    const driver = Array.from(activeDrivers.values()).find(d => d.socketId === socket.id);
    if (driver) {
      activeDrivers.delete(driver.userId);
      io.emit('drivers:update', Array.from(activeDrivers.values()));
    }
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`🚗 RideShare Server running on port ${PORT}`);
  console.log(`📡 WebSocket server ready for connections`);
});
