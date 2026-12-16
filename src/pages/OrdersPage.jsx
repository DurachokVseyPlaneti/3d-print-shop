import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchOrders, fetchOrdersReport } from '../api/ordersApi';
import { toast } from 'react-toastify';

export default function OrdersPage() {
    const { isAdmin, isManager, user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [report, setReport] = useState(null);

    const load = async () => {
        setLoading(true);
        try {
            const data = await fetchOrders({
                userId: user?.id,
                role: user?.role,
                dateFrom: dateFrom || undefined,
                dateTo: dateTo || undefined,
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.id, user?.role]);

    const handleReport = async () => {
        try {
            const data = await fetchOrdersReport({
                userId: user?.id,
                role: user?.role,
                dateFrom: dateFrom || undefined,
                dateTo: dateTo || undefined,
            });
            setReport(data);
            toast.info(
                `Заказов: ${data.ordersCount}, сумма: ${Number(data.sumTotal).toFixed(2)} ₽`
            );
        } catch (e) {
            toast.error(e.message);
        }
    };

    return (
        <div className="orders-page">
            <div className="page-header">
                <h1>Заказы</h1>
                {isAdmin && (
                    <Link to="/admin/orders/create" className="btn-primary">
                        + Добавить заказ
                    </Link>
                )}
            </div>

            {(isAdmin || isManager) && (
                <div className="catalog-controls" style={{ marginBottom: 16 }}>
                    <input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        className="filter-select"
                    />
                    <input
                        type="date"
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        className="filter-select"
                    />
                    <button type="button" className="btn-secondary" onClick={load}>
                        Применить
                    </button>
                    <button type="button" className="btn-primary" onClick={handleReport}>
                        Отчёт за период
                    </button>
                </div>
            )}

            {report && (
                <p style={{ marginBottom: 12 }}>
                    Отчёт: <strong>{report.ordersCount}</strong> заказов на сумму{' '}
                    <strong>{Number(report.sumTotal).toFixed(2)} ₽</strong>
                </p>
            )}

            {loading ? (
                <p>Загрузка…</p>
            ) : (
                <div className="orders-table-wrapper">
                    <table className="orders-table">
                        <thead>
                            <tr>
                                <th>Номер</th>
                                <th>Статус</th>
                                <th>Клиент</th>
                                <th>Адрес пункта выдачи</th>
                                <th>Дата заказа</th>
                                <th>Дата поставки</th>
                                <th>Сумма</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.length === 0 ? (
                                <tr>
                                    <td colSpan={7}>Заказов нет</td>
                                </tr>
                            ) : (
                                orders.map((order) => (
                                    <tr key={order.id}>
                                        <td>
                                            <Link to={`/orders/${order.id}`}>
                                                {order.order_number || order.article}
                                            </Link>
                                        </td>
                                        <td>
                                            <span className="status-badge">{order.status}</span>
                                        </td>
                                        <td>{order.clientName}</td>
                                        <td>{order.pickupAddress}</td>
                                        <td>{order.orderDate}</td>
                                        <td>{order.deliveryDate || '—'}</td>
                                        <td>{Number(order.total).toFixed(2)} ₽</td>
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