import { useState, useEffect, useCallback } from 'react';
import { fetchProducts, fetchProductById } from '../api/productsApi';

export function useProducts(initialFilters = {}) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState(initialFilters);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchProducts(filters);
            setProducts(data);
        } catch (e) {
            setError(e.message || 'Не удалось загрузить каталог');
            setProducts([]);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        load();
    }, [load]);

    return { products, loading, error, filters, setFilters, reload: load };
}

export function useProduct(id) {
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!id) return;
        let cancelled = false;
        (async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await fetchProductById(id);
                if (!cancelled) setProduct(data);
            } catch (e) {
                if (!cancelled) setError(e.message);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [id]);

    return { product, loading, error };
}

export default useProducts;