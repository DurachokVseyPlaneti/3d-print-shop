import api, { USE_MOCK, delay } from './axios';
import { mockProducts, mockSuppliers, mockCategories } from '../data/mockProducts';

const STORAGE_KEY = '3d_shop_products';

function loadProducts() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) return JSON.parse(saved);
    } catch {
        // если в localStorage повреждённые данные — берём начальные
    }
    return mockProducts.map((p) => ({
        ...p,
        variants: [...(p.variants || [])],
    }));
}

function saveProducts(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

let productsStore = loadProducts();
let nextId = Math.max(...productsStore.map((p) => p.id), 0) + 1;

function recalcStock(product) {
    const total = (product.variants || [])
        .filter((v) => v.is_active !== false)
        .reduce((s, v) => s + (v.stock_quantity || 0), 0);
    product.total_stock = total;
    product.stock_label = total > 5 ? 'много' : total > 0 ? 'мало' : 'нет';
    product.final_price =
        Math.round(product.base_price * (1 - (product.discount_percent || 0) / 100) * 100) / 100;
    return product;
}

export async function fetchProducts(params = {}) {
    const { search = '', supplier, category, sort = 'none' } = params;

    if (USE_MOCK) {
        await delay(200);
        let result = productsStore
            .filter((p) => p.is_active !== false)
            .map((p) => recalcStock({ ...p }));

        if (search.trim()) {
            const q = search.toLowerCase();
            result = result.filter(
                (p) =>
                    p.name?.toLowerCase().includes(q) ||
                    p.description?.toLowerCase().includes(q) ||
                    p.category?.toLowerCase().includes(q) ||
                    p.material?.toLowerCase().includes(q) ||
                    p.supplier?.toLowerCase().includes(q)
            );
        }

        if (supplier && supplier !== 'Все поставщики') {
            result = result.filter((p) => p.supplier === supplier);
        }
        if (category && category !== 'Все категории') {
            result = result.filter((p) => p.category === category);
        }

        if (sort === 'asc') result.sort((a, b) => a.total_stock - b.total_stock);
        if (sort === 'desc') result.sort((a, b) => b.total_stock - a.total_stock);

        return result;
    }

    const { data } = await api.get('/products', { params });
    return data;
}

export async function fetchProductById(id) {
    if (USE_MOCK) {
        await delay(150);
        const p = productsStore.find((x) => x.id === Number(id));
        if (!p) throw new Error('Товар не найден');
        return recalcStock({ ...p, variants: [...(p.variants || [])] });
    }
    const { data } = await api.get(`/products/${id}`);
    return data;
}

export async function createProduct(dto) {
    if (!dto?.name?.trim()) throw new Error('Укажите наименование товара');
    if (dto.base_price < 0 || (dto.stock_quantity ?? 0) < 0) {
        throw new Error('Цена и количество не могут быть отрицательными');
    }

    if (USE_MOCK) {
        await delay(300);
        const product = recalcStock({
            id: nextId++,
            name: dto.name.trim(),
            description: dto.description || '',
            category: dto.category || 'Фигурки',
            manufacturer: dto.manufacturer || 'PrintLab',
            supplier: dto.supplier || '3DFilament.ru',
            material: dto.material || 'PLA',
            print_type: dto.print_type || 'FDM',
            base_price: Number(dto.base_price) || 0,
            discount_percent: Number(dto.discount_percent) || 0,
            unit: 'шт.',
            image_path: dto.image_path || null,
            is_active: true,
            variants: [
                {
                    id: Date.now(),
                    size_scale: 'стандарт',
                    color: 'стандарт',
                    stock_quantity: Number(dto.stock_quantity) || 0,
                    sku: `SKU-${nextId}`,
                },
            ],
        });
        productsStore.push(product);
        saveProducts(productsStore); 
        return product;
    }

    const { data } = await api.post('/products', dto);
    return data;
}

export async function updateProduct(id, dto) {
    if (!dto?.name?.trim()) throw new Error('Укажите наименование товара');
    if (dto.base_price < 0 || (dto.stock_quantity ?? 0) < 0) {
        throw new Error('Цена и количество не могут быть отрицательными');
    }

    if (USE_MOCK) {
        await delay(300);
        const idx = productsStore.findIndex((p) => p.id === Number(id));
        if (idx === -1) throw new Error('Товар не найден');

        const prev = productsStore[idx];
        const variants = [...(prev.variants || [])];
        if (variants[0]) {
            variants[0] = {
                ...variants[0],
                stock_quantity: Number(dto.stock_quantity) ?? variants[0].stock_quantity,
            };
        }

        const updated = recalcStock({
            ...prev,
            name: dto.name.trim(),
            description: dto.description ?? prev.description,
            category: dto.category ?? prev.category,
            manufacturer: dto.manufacturer ?? prev.manufacturer, // ИСПРАВЛЕНО: добавлено сохранение производителя
            supplier: dto.supplier ?? prev.supplier,
            material: dto.material ?? prev.material,
            print_type: dto.print_type ?? prev.print_type,       // ИСПРАВЛЕНО: добавлено сохранение типа печати
            image_path: dto.image_path ?? prev.image_path,       // ИСПРАВЛЕНО: добавлено сохранение картинки
            base_price: Number(dto.base_price),
            discount_percent: Number(dto.discount_percent) || 0,
            variants,
        });
        productsStore[idx] = updated;
        saveProducts(productsStore); 
        return updated;
    }

    const { data } = await api.put(`/products/${id}`, dto);
    return data;
}

export async function deleteProduct(id) {
    if (USE_MOCK) {
        await delay(200);
        const idx = productsStore.findIndex((p) => p.id === Number(id));
        if (idx === -1) throw new Error('Товар не найден');
        productsStore[idx] = { ...productsStore[idx], is_active: false };
        saveProducts(productsStore); 
        return;
    }
    await api.delete(`/products/${id}`);
}

export function getSupplierOptions() {
    return mockSuppliers;
}

export function getCategoryOptions() {
    return mockCategories;
}

export async function fetchStockReport({ category, supplier } = {}) {
    const list = await fetchProducts({ category, supplier });
    return {
        rows: list.map((p) => ({
            productId: p.id,
            name: p.name,
            category: p.category,
            supplier: p.supplier,
            totalStock: p.total_stock,
            stockLabel: p.stock_label,
        })),
        totalSku: list.length,
    };
}
