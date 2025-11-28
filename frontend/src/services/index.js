import api from './api';

export const authService = {
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  registerOperator: async (operatorData) => {
    const response = await api.post('/auth/register-operator', operatorData);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  }
};

export const searchService = {
  searchRoutes: async (params) => {
    const response = await api.get('/search', { params });
    return response.data;
  },

  getRouteDetails: async (id) => {
    const response = await api.get(`/search/${id}`);
    return response.data;
  }
};

export const bookingService = {
  getSeats: async (scheduleId) => {
    const response = await api.get(`/bookings/seats/${scheduleId}`);
    return response.data;
  },

  validateCoupon: async (code, amount) => {
    const response = await api.post('/bookings/validate-coupon', { code, amount });
    return response.data;
  },

  createBooking: async (bookingData) => {
    const response = await api.post('/bookings', bookingData);
    return response.data;
  },

  getBookingByPNR: async (pnr) => {
    const response = await api.get(`/bookings/pnr/${pnr}`);
    return response.data;
  },

  updatePayment: async (bookingId, paymentData) => {
    const response = await api.patch(`/bookings/${bookingId}/payment`, paymentData);
    return response.data;
  }
};

export const ticketService = {
  cancelBooking: async (pnr, reason) => {
    const response = await api.post(`/tickets/${pnr}/cancel`, { reason });
    return response.data;
  },

  modifyBooking: async (pnr, modificationData) => {
    const response = await api.post(`/tickets/${pnr}/modify`, modificationData);
    return response.data;
  }
};

export const userService = {
  getBookings: async () => {
    const response = await api.get('/user/bookings');
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/user/profile');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await api.patch('/user/profile', profileData);
    return response.data;
  }
};

export const adminService = {
  // Bus Management
  createBus: async (busData) => {
    const response = await api.post('/admin/buses', busData);
    return response.data;
  },

  getBuses: async () => {
    const response = await api.get('/admin/buses');
    return response.data;
  },

  updateBus: async (id, busData) => {
    const response = await api.patch(`/admin/buses/${id}`, busData);
    return response.data;
  },

  // Route Management
  createRoute: async (routeData) => {
    const response = await api.post('/admin/routes', routeData);
    return response.data;
  },

  getRoutes: async () => {
    const response = await api.get('/admin/routes');
    return response.data;
  },

  updateRoute: async (id, routeData) => {
    const response = await api.patch(`/admin/routes/${id}`, routeData);
    return response.data;
  },

  // Schedule Management
  createSchedule: async (scheduleData) => {
    const response = await api.post('/admin/schedules', scheduleData);
    return response.data;
  },

  getSchedules: async (params) => {
    const response = await api.get('/admin/schedules', { params });
    return response.data;
  },

  // Booking Management
  getBookings: async (params) => {
    const response = await api.get('/admin/bookings', { params });
    return response.data;
  },

  getManifest: async (scheduleId) => {
    const response = await api.get(`/admin/manifest/${scheduleId}`);
    return response.data;
  },

  // Coupon Management
  createCoupon: async (couponData) => {
    const response = await api.post('/admin/coupons', couponData);
    return response.data;
  },

  getCoupons: async () => {
    const response = await api.get('/admin/coupons');
    return response.data;
  },

  // Reports
  getSalesReport: async (params) => {
    const response = await api.get('/admin/reports/sales', { params });
    return response.data;
  },

  getMetrics: async (params) => {
    const response = await api.get('/admin/reports/metrics', { params });
    return response.data;
  },

  // Stats/Overview
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  // Delete operations
  deleteBus: async (id) => {
    const response = await api.delete(`/admin/buses/${id}`);
    return response.data;
  },

  deleteRoute: async (id) => {
    const response = await api.delete(`/admin/routes/${id}`);
    return response.data;
  },

  updateSchedule: async (id, scheduleData) => {
    const response = await api.patch(`/admin/schedules/${id}`, scheduleData);
    return response.data;
  },

  deleteCoupon: async (id) => {
    const response = await api.delete(`/admin/coupons/${id}`);
    return response.data;
  }
};
