export default function Filters({
    supplier,
    category,
    sortOrder,
    suppliers = [],
    categories = [],
    onSupplierChange,
    onCategoryChange,
    onSortChange,
}) {
    return (
        <div className="catalog-controls">
            <select
                className="filter-select"
                value={supplier}
                onChange={(e) => onSupplierChange(e.target.value)}
            >
                {suppliers.map((s) => (
                    <option key={s} value={s}>
                        {s}
                    </option>
                ))}
            </select>

            <select
                className="filter-select"
                value={category}
                onChange={(e) => onCategoryChange(e.target.value)}
            >
                {categories.map((c) => (
                    <option key={c} value={c}>
                        {c}
                    </option>
                ))}
            </select>

            <select
                className="filter-select"
                value={sortOrder}
                onChange={(e) => onSortChange(e.target.value)}
            >
                <option value="none">Сортировка</option>
                <option value="asc">Остаток ↑</option>
                <option value="desc">Остаток ↓</option>
            </select>
        </div>
    );
}