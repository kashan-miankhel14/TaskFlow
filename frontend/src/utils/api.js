import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Response interceptor to handle unauthorized access globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If we get an unauthorized error and we are not on the login page, redirect or clear profile
      if (!window.location.pathname.startsWith('/login')) {
        // We can let the AuthContext handle state updates, but a fallback page reload can clean up
        console.warn('Session expired or unauthorized.');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
