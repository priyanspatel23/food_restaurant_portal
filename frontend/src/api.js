import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api', // local backend
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('zomato_partner_token') || '';
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (res) => res,
    (err) => {
        const msg = err.response?.data?.message || 'Something went wrong';
        if (err.response?.status === 401) {
            localStorage.removeItem('zomato_partner_token');
            window.location.href = '/login';
        }
        return Promise.reject(new Error(msg));
    }
);

export default api;
