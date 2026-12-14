import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

// Временные пользователи (потом замените на запрос к API)
const USERS = [
    { id: 1, login: 'admin', password: 'admin', role: 'Admin', fullName: 'Иванов Иван Иванович' },
    { id: 2, login: 'manager', password: 'manager', role: 'Manager', fullName: 'Петров Пётр Петрович' },
    { id: 3, login: 'client', password: 'client', role: 'Client', fullName: 'Сидорова Анна Сергеевна' },
];

export default function LoginPage() {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const { login: authLogin } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();

        const foundUser = USERS.find(
            (u) => u.login === login && u.password === password
        );

        if (foundUser) {
            const { password: _, ...userWithoutPassword } = foundUser;
            authLogin(userWithoutPassword);
            toast.success(`Добро пожаловать, ${foundUser.fullName}!`);
            navigate('/');
        } else {
            toast.error('Неверный логин или пароль');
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
                        />
                    </div>

                    <button type="submit" className="btn-primary">
                        Войти
                    </button>
                </form>

                <button onClick={handleGuest} className="btn-guest">
                    Войти как гость
                </button>
            </div>
        </div>
    );
}