const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const apiService = {
  async getCompanies() {
    const response = await fetch(`${API_BASE_URL}/companies`);
    return response.json();
  },

  async getCarModels(company) {
    const response = await fetch(`${API_BASE_URL}/car_models/${company}`);
    return response.json();
  },

  async getFuelTypes() {
    const response = await fetch(`${API_BASE_URL}/fuel_types`);
    return response.json();
  },

  async predictPrice(data) {
    const response = await fetch(`${API_BASE_URL}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return response.json();
  }
};