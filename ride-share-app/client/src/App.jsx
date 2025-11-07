import { useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Notifications from './components/Notifications';
import Home from './pages/Home';
import RiderDashboard from './pages/RiderDashboard';
import DriverDashboard from './pages/DriverDashboard';

function App() {
  const { user } = useApp();

  return (
    <div className="min-h-screen bg-gray-50">
      {user && <Navbar />}
      <Notifications />
      
      {!user ? (
        <Home />
      ) : user.userType === 'rider' ? (
        <RiderDashboard />
      ) : (
        <DriverDashboard />
      )}
    </div>
  );
}

export default App;
