import { useState, useEffect, useMemo } from 'react';
import ProductCard from '../components/ProductCard';
import { fetchProducts, getSupplierOptions, getCategoryOptions } from '../api/productsApi';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function CatalogPage() {
    const { isManager, isAdmin } = useAuth();
    const canFilter = isManager || isAdmin;

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState('');
    const [supplier, setSupplier] = useState('Все поставщики');
    const [category, setCategory] = useState('Все категории');
    const [sortOrder, setSortOrder] = useState('none');

    const suppliers = getSupplierOptions();
    const categories = getCategoryOptions();

    useEffect(() => {
        let cancelled = false;
        (async () => {
            setLoading(true);
            try {
                const data = await fetchProducts({});
                if (!cancelled) setItems(data);
            } catch (e) {
                if (!cancelled) toast.error(e.message || 'Ошибка загрузки каталога');
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    const filteredProducts = useMemo(() => {
        let result = [...items];

        if (search.trim()) {
            const q = search.toLowerCase();
            result = result.filter(
                (p) =>
                    p.name?.toLowerCase().includes(q) ||
                    p.description?.toLowerCase().includes(q) ||
                    p.category?.toLowerCase().includes(q) ||
                    p.material?.toLowerCase().includes(q) ||
                    p.manufacturer?.toLowerCase().includes(q) ||
                    p.supplier?.toLowerCase().includes(q) ||
                    p.print_type?.toLowerCase().includes(q)
            );
        }

        if (supplier !== 'Все поставщики') {
            result = result.filter((p) => p.supplier === supplier);
        }

        if (category !== 'Все категории') {
            result = result.filter((p) => p.category === category);
        }

        if (sortOrder === 'asc') {
            result.sort((a, b) => a.total_stock - b.total_stock);
        } else if (sortOrder === 'desc') {
            result.sort((a, b) => b.total_stock - a.total_stock);
        }

        return result;
    }, [items, search, supplier, category, sortOrder]);

    return (
        <div className="catalog-page">
            <div className="catalog-header">
                <h1>Каталог товаров</h1>
                <p>Изделия, напечатанные на 3D-принтере</p>
            </div>

            {/* Поиск, фильтры и сортировка — только для Менеджера и Админа */}
            {canFilter && (
                <div className="catalog-controls">
                    <input
                        type="text"
                        placeholder="Поиск по названию, описанию, материалу..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="search-input"
                    />

                    <select
                        value={supplier}
                        onChange={(e) => setSupplier(e.target.value)}
                        className="filter-select"
                    >
                        {suppliers.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>

                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="filter-select"
                    >
                        {categories.map((c) => (
                            <option key={c} value={c}>
                                {c}
                            </option>
                        ))}
                    </select>

                    <select
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value)}
                        className="filter-select"
                    >
                        <option value="none">Сортировка</option>
                        <option value="asc">Остаток ↑</option>
                        <option value="desc">Остаток ↓</option>
                    </select>
                </div>
            )}

            {loading ? (
                <p>Загрузка…</p>
            ) : (
                <div className="products-grid">
                    {filteredProducts.length === 0 ? (
                        <p className="no-results">Товары не найдены</p>
                    ) : (
                        filteredProducts.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
