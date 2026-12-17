import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchProductById } from '../api/productsApi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { toast } from 'react-toastify';

export default function ProductDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const { addToCart } = useCart();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            setLoading(true);
            try {
                const data = await fetchProductById(id);
                if (!cancelled) {
                    setProduct(data);
                    setQuantity(1);
                }
            } catch {
                if (!cancelled) setProduct(null);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [id]);

    if (loading) {
        return <p>Загрузка…</p>;
    }

    if (!product) {
        return (
            <div className="page">
                <h2>Товар не найден</h2>
                <button onClick={() => navigate('/')}>Вернуться в каталог</button>
            </div>
        );
    }

    const {
        name,
        description,
        category,
        manufacturer,
        supplier,
        material,
        print_type,
        base_price,
        discount_percent,
        final_price,
        total_stock,
        stock_label,
        image_path,
        print_time_hours,
        weight_grams,
    } = product;

    const handleAddToCart = () => {
        if (total_stock <= 0) {
            toast.error('Товара нет на складе');
            return;
        }
        if (quantity > total_stock) {
            toast.error(`Доступно только ${total_stock} шт.`);
            return;
        }

        addToCart(product, quantity);
        toast.success(`«${name}» добавлен в корзину (${quantity} шт.)`);
    };

    const handleBuyNow = () => {
        if (!isAuthenticated) {
            toast.warning('Для оформления заказа необходимо войти в систему');
            navigate('/login');
            return;
        }
        handleAddToCart();
        navigate('/cart');
    };

    return (
        <div className="product-details">
            <button className="btn-back" onClick={() => navigate(-1)}>
                ← Назад
            </button>

            <div className="details-content">
                <div className="details-image">
                    <img
                        src={image_path || '/images/picture.png'}
                        alt={name}
                        onError={(e) => {
                            e.target.src = '/images/picture.png';
                        }}
                    />
                </div>

                <div className="details-info">
                    <div className="category">{category}</div>
                    <h1>{name}</h1>
                    <p className="description">{description}</p>

                    <ul className="specs">
                        <li><strong>Производитель:</strong> {manufacturer}</li>
                        <li><strong>Поставщик:</strong> {supplier}</li>
                        <li><strong>Материал:</strong> {material}</li>
                        <li><strong>Тип печати:</strong> {print_type}</li>
                        {print_time_hours && (
                            <li><strong>Время печати:</strong> ~{print_time_hours} ч</li>
                        )}
                        {weight_grams && <li><strong>Вес:</strong> {weight_grams} г</li>}
                        <li>
                            <strong>Остаток:</strong> {stock_label}
                            {total_stock > 0 && ` (${total_stock} шт.)`}
                        </li>
                    </ul>

                    <div className="price-block">
                        {discount_percent > 0 ? (
                            <>
                                <span className="old-price">{Number(base_price).toFixed(2)} ₽</span>
                                <span className="new-price">{Number(final_price).toFixed(2)} ₽</span>
                                <span className="discount-badge">−{discount_percent}%</span>
                            </>
                        ) : (
                            <span className="current-price">{Number(base_price).toFixed(2)} ₽</span>
                        )}
                    </div>

                    {total_stock > 0 && (
                        <div className="quantity-row">
                            <label>Количество:</label>
                            <input
                                type="number"
                                min="1"
                                max={total_stock}
                                value={quantity}
                                onChange={(e) =>
                                    setQuantity(Math.max(1, Math.min(total_stock, Number(e.target.value) || 1)))
                                }
                            />
                        </div>
                    )}

                    <div className="actions-row">
                        <button
                            className="btn-primary"
                            onClick={handleAddToCart}
                            disabled={total_stock <= 0}
                        >
                            {total_stock <= 0 ? 'Нет в наличии' : 'В корзину'}
                        </button>

                        {total_stock > 0 && (
                            <button className="btn-secondary" onClick={handleBuyNow}>
                                Купить сейчас
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
