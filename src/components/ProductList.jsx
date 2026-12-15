import ProductCard from './ProductCard';

export default function ProductList({ products = [] }) {
    if (!products.length) {
        return <p className="no-results">Товары не найдены</p>;
    }

    return (
        <div className="products-grid">
            {products.map((product) => (
                <ProductCard key={product.id} product={product} />
            ))}
        </div>
    );
}