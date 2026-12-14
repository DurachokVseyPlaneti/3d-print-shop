import { useAuth } from '../context/AuthContext';

// Временные данные заказов
const mockOrders = [
    {
        id: 1001,
        article: 'ORD-1001',
        status: 'В очереди на печать',
        clientName: 'Сидорова Анна Сергеевна',
        orderDate: '2026-11-20',
        deliveryDate: '2026-11-25',
        pickupAddress: 'ул. Примерная, 10, пункт выдачи №3',
        total: 2512,
    },
    {
        id: 1002,
        article: 'ORD-1002',
        status: 'Печатается',
        clientName: 'Иванов Иван Иванович',
        orderDate: '2026-11-18',
        deliveryDate: '2026-11-23',
        pickupAddress: 'ул. Центральная, 5',
        total: 990,
    },
];

export default function OrdersPage() {
    const { isAdmin, isManager, user } = useAuth();

    // Клиент видит только свои заказы (упрощённо)
    const orders =
        user?.role === 'Client'
            ? mockOrders.filter((o) => o.clientName.includes(user.fullName?.split(' ')[0] || ''))
            : mockOrders;

    return (
        <div className="orders-page">
            <div className="page-header">
                <h1>Заказы</h1>
                {isAdmin && (
                    <button className="btn-primary">+ Добавить заказ</button>
                )}
            </div>

            <div className="orders-table-wrapper">
                <table className="orders-table">
                    <thead>
                        <tr>
                            <th>Артикул</th>
                            <th>Статус</th>
                            <th>Клиент</th>
                            <th>Адрес пункта выдачи</th>
                            <th>Дата заказа</th>
                            <th>Дата поставки</th>
                            <th>Сумма</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((order) => (
                            <tr key={order.id}>
                                <td>{order.article}</td>
                                <td>
                                    <span className="status-badge">{order.status}</span>
                                </td>
                                <td>{order.clientName}</td>
                                <td>{order.pickupAddress}</td>
                                <td>{order.orderDate}</td>
                                <td>{order.deliveryDate}</td>
                                <td>{order.total.toFixed(2)} ₽</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}