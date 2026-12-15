import api, { USE_MOCK, delay } from './axios';
import { mockUsers } from '../data/mockProducts';

export async function loginRequest({ login, password }) {
    if (!login?.trim() || !password?.trim()) {
        throw new Error('Укажите логин и пароль');
    }

    if (USE_MOCK) {
        await delay(250);
        const user = mockUsers.find(
            (u) => u.login === login.trim() && u.password === password
        );
        if (!user) {
            throw new Error('Неверный логин или пароль');
        }
        const { password: _, ...safe } = user;
        return safe;
    }

    const { data } = await api.post('/auth/login', { login, password });
    return {
        id: data.id,
        login: data.login ?? login,
        fullName: data.fullName ?? data.full_name,
        role: data.role ?? data.Role,
        email: data.email,
    };
}

export async function logoutRequest() {
    if (USE_MOCK) {
        await delay(100);
        return;
    }
    await api.post('/auth/logout');
}

export async function getMe() {
    if (USE_MOCK) {
        await delay(100);
        const raw = localStorage.getItem('user');
        if (!raw) throw new Error('Не авторизован');
        return JSON.parse(raw);
    }
    const { data } = await api.get('/auth/me');
    return data;
}