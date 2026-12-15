import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { fetchOrders, deleteOrder } from '../../api/ordersApi';
import { toast } from 'react-toastify';

export default function OrdersAdminPage() {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        setLoading(true);
        try {
            const data = await fetchOrders({
                userId: user?.id,
                role: user?.role || 'Admin',
            });
            setOrders(data);
        } catch (e) {
            toast.error(e.message || 'Не удалось загрузить заказы');
            setOrders([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, [user?.id]);

    const handleDelete = async (id, number) => {
        if (!window.confirm(`Удалить заказ «${number}»? Это действие нельзя отменить.`)) {
            return;
        }
        try {
            await deleteOrder(id);
            toast.success(`Заказ «${number}» удалён`);
            load();
        } catch (e) {
            toast.error(e.message || 'Ошибка удаления');
        }
    };

    return (
        <div className="admin-orders">
            <div className="page-header">
                <h1>Управление заказами</h1>
                <Link to="/admin/orders/create" className="btn-primary">
                    + Добавить заказ
                </Link>
            </div>

            {loading ? (
                <p>Загрузка…</p>
            ) : (
                <div className="orders-table-wrapper">
                    <table className="admin-table orders-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Номер</th>
                                <th>Статус</th>
                                <th>Клиент</th>
                                <th>Адрес</th>
                                <th>Дата</th>
                                <th>Сумма</th>
                                <th>Действия</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.length === 0 ? (
                                <tr>
                                    <td colSpan={8}>Заказов нет</td>
                                </tr>
                            ) : (
                                orders.map((o) => (
                                    <tr key={o.id}>
                                        <td>{o.id}</td>
                                        <td>{o.order_number}</td>
                                        <td>
                                            <span className="status-badge">{o.status}</span>
                                        </td>
                                        <td>{o.clientName}</td>
                                        <td>{o.pickupAddress}</td>
                                        <td>{o.orderDate}</td>
                                        <td>{Number(o.total).toFixed(2)} ₽</td>
                                        <td className="actions">
                                            <Link
                                                to={`/admin/orders/edit/${o.id}`}
                                                className="btn-edit"
                                            >
                                                Изменить
                                            </Link>
                                            <button
                                                className="btn-delete"
                                                onClick={() => handleDelete(o.id, o.order_number)}
                                            >
                                                Удалить
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}