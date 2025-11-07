import { useApp } from '../context/AppContext';

const Navbar = () => {
  const { user, logout } = useApp();

  return (
    <nav className="bg-black text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="text-2xl font-bold">🚗</div>
            <div>
              <h1 className="text-xl font-bold">RideShare</h1>
              <p className="text-xs text-gray-400">Professional & Affordable</p>
            </div>
          </div>
          
          {user && (
            <div className="flex items-center space-x-6">
              <div className="text-right">
                <p className="font-semibold">{user.name}</p>
                <p className="text-xs text-gray-400 capitalize">{user.userType}</p>
              </div>
              <div className="flex items-center space-x-2">
                <div className="text-right">
                  <p className="text-sm font-semibold">⭐ {user.rating?.toFixed(1)}</p>
                  <p className="text-xs text-gray-400">{user.totalRides} rides</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="bg-white text-black px-4 py-2 rounded-lg font-semibold hover:bg-gray-200 transition-colors text-sm"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
