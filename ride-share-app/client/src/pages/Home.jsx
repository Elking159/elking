import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

const Home = () => {
  const { login } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    userType: 'rider'
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (isLogin) {
        const result = await api.login(formData.email);
        if (result.success) {
          login(result.user);
        } else {
          setError(result.error || 'Login failed');
        }
      } else {
        const result = await api.register(formData);
        if (result.success) {
          login(result.user);
        } else {
          setError(result.error || 'Registration failed');
        }
      }
    } catch (err) {
      setError('Connection error. Please make sure the server is running.');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="text-6xl">🚗</div>
                <div>
                  <h1 className="text-5xl font-bold text-black">RideShare</h1>
                  <p className="text-xl text-gray-600">Professional & Affordable</p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="card">
                <div className="flex items-start space-x-4">
                  <div className="text-3xl">💰</div>
                  <div>
                    <h3 className="font-bold text-lg mb-1">Lower Fees</h3>
                    <p className="text-gray-600">Only 15% commission vs competitors' 25-30%</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-start space-x-4">
                  <div className="text-3xl">🗺️</div>
                  <div>
                    <h3 className="font-bold text-lg mb-1">Real-Time Tracking</h3>
                    <p className="text-gray-600">Live location updates and ETA</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-start space-x-4">
                  <div className="text-3xl">⚡</div>
                  <div>
                    <h3 className="font-bold text-lg mb-1">Instant Matching</h3>
                    <p className="text-gray-600">Quick driver-rider connections</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-start space-x-4">
                  <div className="text-3xl">🔒</div>
                  <div>
                    <h3 className="font-bold text-lg mb-1">Safe & Secure</h3>
                    <p className="text-gray-600">Verified drivers and secure payments</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card max-w-md mx-auto w-full">
            <div className="mb-6">
              <h2 className="text-2xl font-bold mb-2">
                {isLogin ? 'Welcome Back' : 'Get Started'}
              </h2>
              <p className="text-gray-600">
                {isLogin ? 'Login to continue' : 'Create your account'}
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="John Doe"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="+1 (555) 123-4567"
                      required
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-semibold mb-2">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="john@example.com"
                  required
                />
              </div>

              {!isLogin && (
                <div>
                  <label className="block text-sm font-semibold mb-2">I want to</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, userType: 'rider' })}
                      className={`py-3 px-4 rounded-lg font-semibold border-2 transition-all ${
                        formData.userType === 'rider'
                          ? 'bg-black text-white border-black'
                          : 'bg-white text-black border-gray-300 hover:border-black'
                      }`}
                    >
                      🧑 Ride
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, userType: 'driver' })}
                      className={`py-3 px-4 rounded-lg font-semibold border-2 transition-all ${
                        formData.userType === 'driver'
                          ? 'bg-black text-white border-black'
                          : 'bg-white text-black border-gray-300 hover:border-black'
                      }`}
                    >
                      🚗 Drive
                    </button>
                  </div>
                </div>
              )}

              <button type="submit" className="btn-primary w-full">
                {isLogin ? 'Login' : 'Create Account'}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                }}
                className="text-sm text-gray-600 hover:text-black font-semibold"
              >
                {isLogin
                  ? "Don't have an account? Sign up"
                  : 'Already have an account? Login'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
