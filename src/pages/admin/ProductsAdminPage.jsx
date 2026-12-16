import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchProducts, deleteProduct } from '../../api/productsApi';
import { toast } from 'react-toastify';

export default function ProductsAdminPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        setLoading(true);
        try {
            const data = await fetchProducts({});
            setProducts(data);
        } catch (e) {
            toast.error(e.message || 'Ошибка загрузки');
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Удалить товар «${name}»? Это действие нельзя отменить.`)) {
            return;
        }
        try {
            await deleteProduct(id);
            toast.success(`Товар «${name}» удалён`);
            load();
        } catch (e) {
            toast.error(e.message || 'Ошибка удаления');
        }
    };

    return (
        <div className="admin-products">
            <div className="page-header">
                <h1>Управление товарами</h1>
                <Link to="/admin/products/create" className="btn-primary">
                    + Добавить товар
                </Link>
            </div>

            {loading ? (
                <p>Загрузка…</p>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Наименование</th>
                            <th>Категория</th>
                            <th>Цена</th>
                            <th>Скидка</th>
                            <th>Остаток</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.length === 0 ? (
                            <tr>
                                <td colSpan={7}>Товаров нет</td>
                            </tr>
                        ) : (
                            products.map((p) => (
                                <tr key={p.id}>
                                    <td>{p.id}</td>
                                    <td>{p.name}</td>
                                    <td>{p.category}</td>
                                    <td>{Number(p.final_price).toFixed(2)} ₽</td>
                                    <td>{p.discount_percent}%</td>
                                    <td>{p.total_stock}</td>
                                    <td className="actions">
                                        <Link to={`/admin/products/edit/${p.id}`} className="btn-edit">
                                            Изменить
                                        </Link>
                                        <button
                                            className="btn-delete"
                                            onClick={() => handleDelete(p.id, p.name)}
                                        >
                                            Удалить
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            )}
        </div>
    );
}