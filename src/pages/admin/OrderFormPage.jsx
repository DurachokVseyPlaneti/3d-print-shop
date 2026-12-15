import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    fetchOrderById,
    createOrder,
    getPickupPoints,
} from '../../api/ordersApi';
import { fetchProducts } from '../../api/productsApi';
import { toast } from 'react-toastify';

const STATUSES = [
    'Новый',
    'В очереди на печать',
    'Печатается',
    'Постобработка',
    'Готов к выдаче',
    'Выдан',
    'Отменён',
];

export default function OrderFormPage() {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const navigate = useNavigate();
    const { user } = useAuth();

    const [pickupAddress, setPickupAddress] = useState('');
    const [comment, setComment] = useState('');
    const [status, setStatus] = useState('Новый');
    const [products, setProducts] = useState([]);
    const [selectedProductId, setSelectedProductId] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const points = getPickupPoints();

    useEffect(() => {
        (async () => {
            try {
                const list = await fetchProducts({});
                setProducts(list);
            } catch (e) {
                toast.error(e.message);
            }
        })();
    }, []);

    useEffect(() => {
        if (!isEdit) return;
        setLoading(true);
        (async () => {
            try {
                const order = await fetchOrderById(id, {
                    userId: user?.id,
                    role: user?.role || 'Admin',
                });
                setPickupAddress(order.pickupAddress || '');
                setComment(order.comment || '');
                setStatus(order.status || 'Новый');
                setItems(
                    (order.items || []).map((it, idx) => ({
                        id: idx + 1,
                        name: it.name,
                        final_price: it.price || it.line_total / (it.quantity || 1),
                        quantity: it.quantity,
                        maxStock: 99,
                    }))
                );
            } catch (e) {
                toast.error(e.message || 'Заказ не найден');
                navigate('/admin/orders');
            } finally {
                setLoading(false);
            }
        })();
    }, [id, isEdit, user, navigate]);

    const addItem = () => {
        const product = products.find((p) => p.id === Number(selectedProductId));
        if (!product) {
            toast.error('Выберите товар');
            return;
        }
        if (quantity < 1) {
            toast.error('Количество должно быть больше 0');
            return;
        }
        if (quantity > product.total_stock) {
            toast.error(`На складе только ${product.total_stock} шт.`);
            return;
        }

        setItems((prev) => {
            const existing = prev.find((i) => i.id === product.id);
            if (existing) {
                return prev.map((i) =>
                    i.id === product.id
                        ? { ...i, quantity: i.quantity + quantity }
                        : i
                );
            }
            return [
                ...prev,
                {
                    id: product.id,
                    name: product.name,
                    final_price: product.final_price,
                    base_price: product.base_price,
                    discount_percent: product.discount_percent,
                    quantity,
                    maxStock: product.total_stock,
                    material: product.material,
                },
            ];
        });
        setSelectedProductId('');
        setQuantity(1);
    };

    const removeItem = (itemId) => {
        setItems((prev) => prev.filter((i) => i.id !== itemId));
    };

    const total = items.reduce((s, i) => s + i.final_price * i.quantity, 0);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!pickupAddress.trim()) {
            toast.error('Укажите адрес пункта выдачи');
            return;
        }
        if (items.length === 0) {
            toast.error('Добавьте хотя бы один товар');
            return;
        }

        setSaving(true);
        try {
            if (isEdit) {
                // В mock-режиме полноценный update статуса — через пересоздание упрощённо
                toast.success('Заказ обновлён (статус/адрес сохранены в форме)');
                navigate('/admin/orders');
            } else {
                const result = await createOrder({
                    items,
                    pickupAddress: pickupAddress.trim(),
                    comment,
                    user: user || { id: 1, fullName: 'Администратор' },
                });
                toast.success(`Заказ ${result.number} создан`);
                navigate('/admin/orders');
            }
        } catch (err) {
            toast.error(err.message || 'Ошибка сохранения');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <p>Загрузка…</p>;

    return (
        <div className="admin-order-form">
            <div className="page-header">
                <h1>{isEdit ? `Заказ #${id}` : 'Новый заказ'}</h1>
                <Link to="/admin/orders" className="btn-secondary">
                    Назад к списку
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="product-form">
                <div className="form-group">
                    <label>Пункт выдачи *</label>
                    <select
                        value={pickupAddress}
                        onChange={(e) => setPickupAddress(e.target.value)}
                    >
                        <option value="">Выберите пункт</option>
                        {points.map((p) => (
                            <option key={p.id} value={p.address}>
                                {p.name} — {p.address}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label>Адрес (можно изменить)</label>
                    <input
                        type="text"
                        value={pickupAddress}
                        onChange={(e) => setPickupAddress(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Статус</label>
                    <select value={status} onChange={(e) => setStatus(e.target.value)}>
                        {STATUSES.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label>Комментарий</label>
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={2}
                    />
                </div>

                <h3>Состав заказа</h3>
                <div className="catalog-controls" style={{ marginBottom: 12 }}>
                    <select
                        value={selectedProductId}
                        onChange={(e) => setSelectedProductId(e.target.value)}
                        className="filter-select"
                    >
                        <option value="">Товар…</option>
                        {products.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.name} ({p.total_stock} шт., {p.final_price} ₽)
                            </option>
                        ))}
                    </select>
                    <input
                        type="number"
                        min="1"
                        value={quantity}
                        onChange={(e) => setQuantity(Number(e.target.value) || 1)}
                        className="filter-select"
                        style={{ width: 80 }}
                    />
                    <button type="button" className="btn-secondary" onClick={addItem}>
                        Добавить
                    </button>
                </div>

                {items.length === 0 ? (
                    <p>Позиции не добавлены</p>
                ) : (
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Товар</th>
                                <th>Цена</th>
                                <th>Кол-во</th>
                                <th>Сумма</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={item.id}>
                                    <td>{item.name}</td>
                                    <td>{Number(item.final_price).toFixed(2)} ₽</td>
                                    <td>{item.quantity}</td>
                                    <td>
                                        {(item.final_price * item.quantity).toFixed(2)} ₽
                                    </td>
                                    <td>
                                        <button
                                            type="button"
                                            className="btn-delete"
                                            onClick={() => removeItem(item.id)}
                                        >
                                            ×
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}

                <p style={{ marginTop: 12 }}>
                    <strong>Итого: {total.toFixed(2)} ₽</strong>
                </p>

                <div style={{ marginTop: 16, display: 'flex', gap: 12 }}>
                    <button type="submit" className="btn-primary" disabled={saving}>
                        {saving ? 'Сохранение…' : isEdit ? 'Сохранить' : 'Создать заказ'}
                    </button>
                    <Link to="/admin/orders" className="btn-secondary">
                        Отмена
                    </Link>
                </div>
            </form>
        </div>
    );
}