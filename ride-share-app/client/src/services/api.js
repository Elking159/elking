const API_BASE_URL = 'http://localhost:3001/api';

export const api = {
  async register(userData) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return response.json();
  },

  async login(email) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    return response.json();
  },

  async getRideHistory(userId) {
    const response = await fetch(`${API_BASE_URL}/rides/${userId}`);
    return response.json();
  },

  async calculatePrice(distance) {
    const response = await fetch(`${API_BASE_URL}/rides/calculate-price`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ distance })
    });
    return response.json();
  },

  async getAvailableDrivers() {
    const response = await fetch(`${API_BASE_URL}/drivers/available`);
    return response.json();
  }
};
