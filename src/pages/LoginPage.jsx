import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginRequest } from '../api/authApi';
import { toast } from 'react-toastify';

export default function LoginPage() {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const { login: authLogin } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const user = await loginRequest({ login, password });
            authLogin(user);
            toast.success(`Добро пожаловать, ${user.fullName}!`);
            navigate('/');
        } catch (err) {
            toast.error(err.message || 'Неверный логин или пароль');
        } finally {
            setSubmitting(false);
        }
    };

    const handleGuest = () => {
        navigate('/');
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <h1>Вход в систему</h1>
                <p>3D Print Shop</p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Логин</label>
                        <input
                            type="text"
                            value={login}
                            onChange={(e) => setLogin(e.target.value)}
                            required
                            placeholder="Введите логин"
                            autoComplete="username"
                        />
                    </div>

                    <div className="form-group">
                        <label>Пароль</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="Введите пароль"
                            autoComplete="current-password"
                        />
                    </div>

                    <button type="submit" className="btn-primary" disabled={submitting}>
                        {submitting ? 'Вход…' : 'Войти'}
                    </button>
                </form>

                <button type="button" onClick={handleGuest} className="btn-guest">
                    Войти как гость
                </button>

                <div className="login-hint" style={{ marginTop: 16, fontSize: 13, opacity: 0.75 }}>
                    <div>admin / admin — Админ</div>
                    <div>manager / manager — Менеджер</div>
                    <div>client1 / client1 — Клиент</div>
                </div>
            </div>
        </div>
    );
}