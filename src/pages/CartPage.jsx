import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../api/ordersApi';
import { pickupPoints } from '../data/mockProducts';
import PickupMap from '../components/PickupMap';
import { toast } from 'react-toastify';

export default function CartPage() {
    const { items, removeFromCart, updateQuantity, clearCart, totalPrice, totalItems } =
        useCart();
    const { isAuthenticated, user } = useAuth();
    const navigate = useNavigate();

    const [pickupAddress, setPickupAddress] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(false);
    const [orderNumber, setOrderNumber] = useState(null);

    const handleSelectPoint = (point) => {
        setPickupAddress(point.address);
        toast.info(`Выбран: ${point.name}`);
    };

    const handlePlaceOrder = async () => {
        if (!isAuthenticated) {
            toast.warning('Для оформления заказа необходимо войти в систему');
            navigate('/login');
            return;
        }

        if (items.length === 0) {
            toast.error('Корзина пуста');
            return;
        }

        if (!pickupAddress.trim()) {
            toast.error('Укажите адрес пункта выдачи');
            return;
        }

        for (const item of items) {
            if (item.quantity > (item.maxStock || 0)) {
                toast.error(`Недостаточно товара «${item.name}» на складе`);
                return;
            }
        }

        setIsSubmitting(true);
        try {
            const result = await createOrder({
                items,
                pickupAddress: pickupAddress.trim(),
                user,
            });
            setOrderNumber(result.number);
            setOrderSuccess(true);
            clearCart();
            toast.success('Заказ успешно оформлен!');
        } catch (e) {
            toast.error(e.message || 'Не удалось оформить заказ');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (orderSuccess) {
        return (
            <div className="cart-page success-page">
                <div className="success-card">
                    <div className="success-icon">✓</div>
                    <h1>Заказ оформлен!</h1>
                    <p>
                        Номер вашего заказа: <strong>{orderNumber}</strong>
                    </p>
                    <p>Мы уведомим вас, когда заказ будет готов к выдаче.</p>
                    <div className="success-actions">
                        <Link to="/" className="btn-primary">
                            Вернуться в каталог
                        </Link>
                        <Link to="/orders" className="btn-secondary">
                            Мои заказы
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="cart-page empty-cart">
                <h1>Корзина</h1>
                <p>Ваша корзина пуста</p>
                <Link to="/" className="btn-primary">
                    Перейти в каталог
                </Link>
            </div>
        );
    }

    return (
        <div className="cart-page">
            <h1>Корзина ({totalItems})</h1>

            <div className="cart-layout">
                <div className="cart-items">
                    {items.map((item) => (
                        <div key={item.id} className="cart-item">
                            <img
                                src={item.image_path || '/images/picture.png'}
                                alt={item.name}
                                className="cart-item-image"
                                onError={(e) => {
                                    e.target.src = '/images/picture.png';
                                }}
                            />

                            <div className="cart-item-info">
                                <Link to={`/product/${item.id}`} className="cart-item-name">
                                    {item.name}
                                </Link>
                                <div className="cart-item-meta">{item.material}</div>
                                <div className="cart-item-price">
                                    {item.discount_percent > 0 ? (
                                        <>
                                            <span className="old-price">
                                                {Number(item.base_price).toFixed(2)} ₽
                                            </span>
                                            <span className="new-price">
                                                {Number(item.final_price).toFixed(2)} ₽
                                            </span>
                                        </>
                                    ) : (
                                        <span>{Number(item.final_price).toFixed(2)} ₽</span>
                                    )}
                                </div>
                            </div>

                            <div className="cart-item-qty">
                                <button
                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                    disabled={item.quantity <= 1}
                                >
                                    −
                                </button>
                                <input
                                    type="number"
                                    min="1"
                                    max={item.maxStock}
                                    value={item.quantity}
                                    onChange={(e) =>
                                        updateQuantity(item.id, Number(e.target.value) || 1)
                                    }
                                />
                                <button
                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                    disabled={item.quantity >= (item.maxStock || 99)}
                                >
                                    +
                                </button>
                            </div>

                            <div className="cart-item-total">
                                {(item.final_price * item.quantity).toFixed(2)} ₽
                            </div>

                            <button
                                className="cart-item-remove"
                                onClick={() => removeFromCart(item.id)}
                                title="Удалить"
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>

                <div className="cart-summary">
                    <h2>Оформление заказа</h2>

                    {!isAuthenticated && (
                        <div className="auth-warning">
                            <p>Для оформления заказа необходимо войти в систему</p>
                            <Link to="/login" className="btn-primary">
                                Войти
                            </Link>
                        </div>
                    )}

                    {isAuthenticated && (
                        <>
                            <div className="form-group">
                                <label>Пункты выдачи на карте</label>
                                <PickupMap onSelect={handleSelectPoint} />
                            </div>

                            <div className="form-group">
                                <label>Пункт выдачи *</label>
                                <select
                                    value={pickupAddress}
                                    onChange={(e) => setPickupAddress(e.target.value)}
                                >
                                    <option value="">Выберите пункт</option>
                                    {pickupPoints.map((p) => (
                                        <option key={p.id} value={p.address}>
                                            {p.name} — {p.address}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Или введите адрес вручную</label>
                                <input
                                    type="text"
                                    placeholder="Адрес пункта выдачи"
                                    value={pickupAddress}
                                    onChange={(e) => setPickupAddress(e.target.value)}
                                />
                            </div>

                            <div className="summary-row">
                                <span>Товаров:</span>
                                <span>{totalItems} шт.</span>
                            </div>
                            <div className="summary-row total">
                                <span>Итого:</span>
                                <span>{totalPrice.toFixed(2)} ₽</span>
                            </div>

                            <button
                                className="btn-primary btn-order"
                                onClick={handlePlaceOrder}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Оформляем...' : 'Оформить заказ'}
                            </button>

                            <button className="btn-clear" onClick={clearCart}>
                                Очистить корзину
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}