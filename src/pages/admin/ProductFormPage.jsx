import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
    fetchProductById,
    createProduct,
    updateProduct,
    getCategoryOptions,
    getSupplierOptions,
} from '../../api/productsApi';
import { toast } from 'react-toastify';

const empty = {
    name: '',
    description: '',
    category: 'Фигурки',
    manufacturer: 'PrintLab',
    supplier: '3DFilament.ru',
    material: 'PLA',
    print_type: 'FDM',
    base_price: 0,
    discount_percent: 0,
    stock_quantity: 0,
    image_path: '',
};

export default function ProductFormPage() {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const navigate = useNavigate();

    const [form, setForm] = useState(empty);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const categories = getCategoryOptions().filter((c) => c !== 'Все категории');
    const suppliers = getSupplierOptions().filter((s) => s !== 'Все поставщики');

    useEffect(() => {
        if (!isEdit) return;
        setLoading(true);
        (async () => {
            try {
                const p = await fetchProductById(id);
                setForm({
                    name: p.name || '',
                    description: p.description || '',
                    category: p.category || 'Фигурки',
                    manufacturer: p.manufacturer || 'PrintLab',
                    supplier: p.supplier || '3DFilament.ru',
                    material: p.material || 'PLA',
                    print_type: p.print_type || 'FDM',
                    base_price: p.base_price ?? 0,
                    discount_percent: p.discount_percent ?? 0,
                    stock_quantity: p.total_stock ?? 0,
                    image_path: p.image_path || '',
                });
            } catch (e) {
                toast.error(e.message || 'Товар не найден');
                navigate('/admin/products');
            } finally {
                setLoading(false);
            }
        })();
    }, [id, isEdit, navigate]);

    const onChange = (e) => {
        const { name, value, type } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === 'number' ? Number(value) : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.name.trim()) {
            toast.error('Укажите наименование товара');
            return;
        }
        if (form.base_price < 0 || form.stock_quantity < 0) {
            toast.error('Цена и количество не могут быть отрицательными');
            return;
        }

        setSaving(true);
        try {
            if (isEdit) {
                await updateProduct(id, form);
                toast.success('Товар обновлён');
            } else {
                await createProduct(form);
                toast.success('Товар создан');
            }
            navigate('/admin/products');
        } catch (err) {
            toast.error(err.message || 'Ошибка сохранения');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <p>Загрузка…</p>;

    return (
        <div className="admin-product-form">
            <div className="page-header">
                <h1>{isEdit ? 'Редактирование товара' : 'Новый товар'}</h1>
                <Link to="/admin/products" className="btn-secondary">
                    Назад
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="product-form">
                <div className="form-group">
                    <label>Наименование *</label>
                    <input name="name" value={form.name} onChange={onChange} required />
                </div>

                <div className="form-group">
                    <label>Описание</label>
                    <textarea
                        name="description"
                        value={form.description}
                        onChange={onChange}
                        rows={3}
                    />
                </div>

                <div className="form-group">
                    <label>Категория</label>
                    <select name="category" value={form.category} onChange={onChange}>
                        {categories.map((c) => (
                            <option key={c} value={c}>
                                {c}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label>Поставщик</label>
                    <select name="supplier" value={form.supplier} onChange={onChange}>
                        {suppliers.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label>Производитель</label>
                    <input
                        name="manufacturer"
                        value={form.manufacturer}
                        onChange={onChange}
                    />
                </div>

                <div className="form-group">
                    <label>Материал</label>
                    <select name="material" value={form.material} onChange={onChange}>
                        <option value="PLA">PLA</option>
                        <option value="PETG">PETG</option>
                        <option value="ABS">ABS</option>
                        <option value="Resin">Resin</option>
                        <option value="TPU">TPU</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Тип печати</label>
                    <select name="print_type" value={form.print_type} onChange={onChange}>
                        <option value="FDM">FDM</option>
                        <option value="SLA">SLA</option>
                        <option value="SLS">SLS</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Цена (₽) *</label>
                    <input
                        type="number"
                        name="base_price"
                        min="0"
                        step="0.01"
                        value={form.base_price}
                        onChange={onChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Скидка (%)</label>
                    <input
                        type="number"
                        name="discount_percent"
                        min="0"
                        max="100"
                        value={form.discount_percent}
                        onChange={onChange}
                    />
                </div>

                <div className="form-group">
                    <label>Остаток (шт.)</label>
                    <input
                        type="number"
                        name="stock_quantity"
                        min="0"
                        value={form.stock_quantity}
                        onChange={onChange}
                    />
                </div>

                <div className="form-group">
                    <label>Путь к изображению</label>
                    <input
                        name="image_path"
                        value={form.image_path}
                        onChange={onChange}
                        placeholder="/images/picture.png"
                    />
                </div>

                <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                    <button type="submit" className="btn-primary" disabled={saving}>
                        {saving ? 'Сохранение…' : isEdit ? 'Сохранить' : 'Создать'}
                    </button>
                    <Link to="/admin/products" className="btn-secondary">
                        Отмена
                    </Link>
                </div>
            </form>
        </div>
    );
}