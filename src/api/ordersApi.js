import api, { USE_MOCK, delay } from './axios';
import { mockOrders, pickupPoints } from '../data/mockProducts';

let ordersStore = [...mockOrders];
let nextOrderId = Math.max(...ordersStore.map((o) => o.id), 0) + 1;

export async function fetchOrders({ userId, role, dateFrom, dateTo, status } = {}) {
    if (USE_MOCK) {
        await delay(250);
        let list = [...ordersStore];

        if (role === 'Client' && userId) {
            list = list.filter((o) => o.user_id === userId);
        }
        if (dateFrom) list = list.filter((o) => o.orderDate >= dateFrom);
        if (dateTo) list = list.filter((o) => o.orderDate <= dateTo);
        if (status) list = list.filter((o) => o.status === status);

        return list.sort((a, b) => (a.orderDate < b.orderDate ? 1 : -1));
    }

    const { data } = await api.get('/orders', {
        params: { dateFrom, dateTo, statusId: status },
    });
    return data;
}

export async function fetchOrderById(id, { userId, role } = {}) {
    if (USE_MOCK) {
        await delay(150);
        const order = ordersStore.find((o) => o.id === Number(id));
        if (!order) throw new Error('Заказ не найден');
        if (role === 'Client' && order.user_id !== userId) {
            throw new Error('Недостаточно прав');
        }
        return order;
    }
    const { data } = await api.get(`/orders/${id}`);
    return data;
}

export async function createOrder({ items, pickupAddress, comment, user }) {
    if (!user?.id) {
        throw new Error('Для оформления заказа необходимо войти в систему');
    }
    if (!items?.length) {
        throw new Error('Корзина пуста');
    }
    if (!pickupAddress?.trim()) {
        throw new Error('Укажите адрес пункта выдачи');
    }

    for (const item of items) {
        if (item.quantity > (item.maxStock || 0)) {
            throw new Error(`Недостаточно товара «${item.name}» на складе`);
        }
    }

    if (USE_MOCK) {
        await delay(500);
        const total = items.reduce((s, i) => s + i.final_price * i.quantity, 0);
        const orderNumber = `ORD-${Date.now().toString().slice(-8)}`;

        const order = {
            id: nextOrderId++,
            order_number: orderNumber,
            user_id: user.id,
            clientName: user.fullName,
            status: 'Новый',
            status_id: 1,
            pickupAddress: pickupAddress.trim(),
            orderDate: new Date().toISOString().slice(0, 10),
            deliveryDate: null,
            total,
            comment: comment || null,
            items: items.map((i) => ({
                name: i.name,
                quantity: i.quantity,
                price: i.final_price,
                line_total: i.final_price * i.quantity,
            })),
        };

        ordersStore = [order, ...ordersStore];
        return { orderId: order.id, number: orderNumber, total };
    }

    const { data } = await api.post('/orders', {
        items: items.map((i) => ({ variantId: i.variantId || i.id, quantity: i.quantity })),
        pickupAddress,
        comment,
    });
    return data;
}

export async function deleteOrder(id) {
    if (USE_MOCK) {
        await delay(200);
        const idx = ordersStore.findIndex((o) => o.id === Number(id));
        if (idx === -1) throw new Error('Заказ не найден');
        ordersStore.splice(idx, 1);
        return;
    }
    await api.delete(`/orders/${id}`);
}

export async function fetchOrdersReport({ dateFrom, dateTo, status, userId, role } = {}) {
    const list = await fetchOrders({ userId, role, dateFrom, dateTo, status });
    return {
        rows: list,
        ordersCount: list.length,
        sumTotal: list.reduce((s, o) => s + (o.total || 0), 0),
    };
}

export function getPickupPoints() {
    return pickupPoints;
}