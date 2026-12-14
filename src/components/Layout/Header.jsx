import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function Header() {
    const { user, logout, isAdmin, isManager } = useAuth();
    const { totalItems } = useCart();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="header">
            <div className="header-left">
                <Link to="/" className="logo">
                    <img src="/images/logo.png" alt="3D Print Shop" height="40" />
                    <span>3D Print Shop</span>
                </Link>
            </div>

            <nav className="header-nav">
                <Link to="/">Каталог</Link>
                <Link to="/cart" className="cart-link">
                    Корзина
                    {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
                </Link>
                {(isManager || user?.role === 'Client') && (
                    <Link to="/orders">Заказы</Link>
                )}
                {isAdmin && <Link to="/admin/products">Управление товарами</Link>}
            </nav>

            <div className="header-right">
                {user ? (
                    <>
                        <span className="user-name">
                            {user.fullName || `${user.lastName} ${user.firstName}`}
                        </span>
                        <button onClick={handleLogout} className="btn-logout">
                            Выход
                        </button>
                    </>
                ) : (
                    <Link to="/login" className="btn-login">
                        Войти
                    </Link>
                )}
            </div>
        </header>
    );
}