import axios from 'axios';

export const USE_MOCK = true;

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    timeout: 10000,
    headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
    try {
        const raw = localStorage.getItem('user');
        if (raw) {
            const user = JSON.parse(raw);
            if (user?.id) config.headers['X-User-Id'] = user.id;
            if (user?.role) config.headers['X-User-Role'] = user.role;
        }
    } catch {
        /* ignore */
    }
    return config;
});

api.interceptors.response.use(
    (res) => res,
    (error) => {
        const message =
            error.response?.data?.message ||
            error.message ||
            'Ошибка сети. Попробуйте позже.';
        return Promise.reject(new Error(message));
    }
);

export function delay(ms = 300) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export default api;