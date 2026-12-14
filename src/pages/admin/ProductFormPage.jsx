import { Link } from 'react-router-dom';
import { mockProducts } from '../../data/mockProducts';
import { toast } from 'react-toastify';

export default function ProductsAdminPage() {
    const handleDelete = (id, name) => {
        if (window.confirm(`Удалить товар «${name}»? Это действие нельзя отменить.`)) {
            toast.success(`Товар «${name}» удалён (демо)`);
            // Здесь будет вызов API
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
                    {mockProducts.map((p) => (
                        <tr key={p.id}>
                            <td>{p.id}</td>
                            <td>{p.name}</td>
                            <td>{p.category}</td>
                            <td>{p.final_price.toFixed(2)} ₽</td>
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
                    ))}
                </tbody>
            </table>
        </div>
    );
}