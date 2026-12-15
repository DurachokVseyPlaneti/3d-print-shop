import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchOrderById } from '../api/ordersApi';
import { toast } from 'react-toastify';

export default function OrderDetailsPage() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            setLoading(true);
            try {
                const data = await fetchOrderById(id, {
                    userId: user?.id,
                    role: user?.role,
                });
                if (!cancelled) setOrder(data);
            } catch (e) {
                if (!cancelled) {
                    toast.error(e.message || 'Заказ не найден');
                    navigate('/orders');
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [id, user, navigate]);

    if (loading) return <p>Загрузка…</p>;
    if (!order) return null;

    const items = order.items || [];

    return (
        <div className="order-details-page">
            <div className="page-header">
                <h1>Заказ {order.order_number}</h1>
                <Link to="/orders" className="btn-secondary">
                    Назад к списку
                </Link>
            </div>

            <div className="order-meta">
                <p>
                    <strong>Статус:</strong> {order.status}
                </p>
                <p>
                    <strong>Клиент:</strong> {order.clientName}
                </p>
                <p>
                    <strong>Адрес выдачи:</strong> {order.pickupAddress}
                </p>
                <p>
                    <strong>Дата заказа:</strong> {order.orderDate}
                </p>
                <p>
                    <strong>Плановая дата:</strong> {order.deliveryDate || '—'}
                </p>
                {order.comment && (
                    <p>
                        <strong>Комментарий:</strong> {order.comment}
                    </p>
                )}
            </div>

            <h2>Состав заказа</h2>
            {items.length === 0 ? (
                <p>Позиции не указаны</p>
            ) : (
                <table className="orders-table">
                    <thead>
                        <tr>
                            <th>Товар</th>
                            <th>Размер</th>
                            <th>Цвет</th>
                            <th>Кол-во</th>
                            <th>Цена</th>
                            <th>Сумма</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item, idx) => (
                            <tr key={idx}>
                                <td>{item.name}</td>
                                <td>{item.size || '—'}</td>
                                <td>{item.color || '—'}</td>
                                <td>{item.quantity}</td>
                                <td>{Number(item.price || 0).toFixed(2)} ₽</td>
                                <td>
                                    {Number(item.line_total || item.price * item.quantity).toFixed(2)} ₽
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            <p style={{ marginTop: 16 }}>
                <strong>Итого: {Number(order.total).toFixed(2)} ₽</strong>
            </p>
        </div>
    );
}