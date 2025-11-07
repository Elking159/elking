# RideShare - Professional & Affordable Ride Sharing App

A modern, full-stack ride-sharing application similar to Uber, built with React, Node.js, Express, and Socket.io.

## 🚀 Features

### For Riders
- 📍 Interactive map with real-time location tracking
- 💰 Transparent price estimation before booking
- 🔍 Instant driver matching
- 📊 Ride history and tracking
- 🔔 Real-time notifications

### For Drivers
- 💵 Higher earnings (85% of fare vs Uber's 70-75%)
- 📱 Simple online/offline toggle
- 🗺️ Location-based ride requests
- 📈 Earnings dashboard
- 📜 Complete ride history

### Cost-Effective Advantages
- **Lower Commission**: Only 15% vs competitors' 25-30%
- **Open-Source Maps**: Uses Leaflet (no Google Maps API costs)
- **Self-Hosted**: No third-party platform fees
- **Transparent Pricing**: Clear breakdown of all charges

## 🛠️ Tech Stack

### Frontend
- React 18
- Vite (fast build tool)
- Tailwind CSS (modern styling)
- Leaflet & React-Leaflet (interactive maps)
- Socket.io-client (real-time communication)

### Backend
- Node.js & Express
- Socket.io (WebSocket server)
- In-memory data storage (easily upgradable to MongoDB/PostgreSQL)

## 📦 Installation

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Setup

1. **Start the Backend Server**
```bash
cd server
npm install
npm start
```
Server will run on http://localhost:3001

2. **Start the Frontend Client** (in a new terminal)
```bash
cd client
npm install
npm run dev
```
Client will run on http://localhost:5173

## 🎯 How to Use

### As a Rider
1. Open http://localhost:5173
2. Sign up as a "Rider"
3. Select pickup and dropoff locations
4. View price estimate
5. Request a ride
6. Track your driver in real-time
7. Complete the ride

### As a Driver
1. Open http://localhost:5173 (in a different browser/incognito)
2. Sign up as a "Driver"
3. Toggle "Go Online"
4. Set your current location
5. Accept incoming ride requests
6. Start and complete rides
7. Track your earnings

## 💡 Testing the App

To test the full ride flow:

1. **Open two browser windows**:
   - Window 1: Register as a Rider
   - Window 2: Register as a Driver (use incognito/private mode)

2. **Driver Setup**:
   - Click "Go Online"
   - Select a location (e.g., "Times Square")

3. **Rider Setup**:
   - Select pickup location (e.g., "Times Square")
   - Select dropoff location (e.g., "Central Park")
   - View price estimate
   - Click "Request Ride"

4. **Driver Accepts**:
   - Driver will see the ride request
   - Click "Accept Ride"
   - Click "Start Ride" when ready
   - Click "Complete Ride" when finished

5. **View Results**:
   - Both users can view ride history
   - Driver can see earnings dashboard

## 🎨 Key Features Explained

### Real-Time Communication
- Uses WebSocket (Socket.io) for instant updates
- Driver location updates every movement
- Instant ride request notifications
- Live ride status changes

### Pricing Model
- Base fare: $2.50
- Per kilometer: $1.20
- Commission: 15% (vs Uber's 25-30%)
- Driver keeps 85% of fare

### Map Integration
- Uses Leaflet (open-source, free)
- No API keys required
- Custom markers for pickup/dropoff/driver
- Route visualization
- 10 pre-configured NYC locations for testing

## 🔧 Customization

### Add More Locations
Edit `client/src/utils/mapUtils.js`:
```javascript
export const sampleLocations = {
  'Your Location': [latitude, longitude],
  // Add more locations
};
```

### Change Pricing
Edit `server/index.js`:
```javascript
const baseFare = 2.50;      // Change base fare
const perKmRate = 1.20;     // Change per km rate
const commission = 0.15;    // Change commission (0.15 = 15%)
```

### Add Database
Replace in-memory storage with MongoDB:
```bash
npm install mongoose
```
Then update the data storage logic in `server/index.js`

## 📱 Production Deployment

### Backend
- Deploy to Heroku, Railway, or DigitalOcean
- Add environment variables for PORT
- Set up proper database (MongoDB/PostgreSQL)
- Add authentication (JWT tokens)

### Frontend
- Deploy to Vercel, Netlify, or Cloudflare Pages
- Update API_BASE_URL in `client/src/services/api.js`
- Update Socket.io URL in `client/src/context/AppContext.jsx`

## 🔐 Security Notes

For production, add:
- User authentication (JWT)
- Password hashing (bcrypt)
- HTTPS/SSL certificates
- Rate limiting
- Input validation
- CORS configuration
- Database security

## 📄 License

MIT License - Feel free to use for personal or commercial projects

## 🤝 Contributing

Contributions welcome! Feel free to submit issues and pull requests.

## 📞 Support

For issues or questions, please open a GitHub issue.

---

Built with ❤️ for affordable, transparent ride-sharing
