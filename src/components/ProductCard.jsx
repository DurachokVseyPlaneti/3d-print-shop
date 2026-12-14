import { Link } from 'react-router-dom';

export default function ProductCard({ product }) {
    const {
        id,
        name,
        category,
        description,
        material,
        supplier,
        base_price,
        discount_percent = 0,
        final_price,
        total_stock,
        stock_label,
        image_path,
    } = product;

    const hasDiscount = discount_percent > 0;
    const isHighDiscount = discount_percent > 15;
    const isOutOfStock = total_stock <= 0;

    let cardClass = 'product-card';
    if (isOutOfStock) cardClass += ' out-of-stock';
    else if (isHighDiscount) cardClass += ' high-discount';

    return (
        <Link to={`/product/${id}`} className={cardClass}>
            <div className="product-image">
                <img
                    src={image_path || '/images/picture.png'}
                    alt={name}
                    onError={(e) => {
                        e.target.src = '/images/picture.png';
                    }}
                />
            </div>

            <div className="product-info">
                <div className="product-category">{category}</div>
                <h3 className="product-name">{name}</h3>
                <p className="product-description">
                    {description?.length > 90 ? description.slice(0, 90) + '…' : description}
                </p>
                <div className="product-meta">
                    <span>Материал: {material}</span>
                    {supplier && <span> • {supplier}</span>}
                </div>

                <div className="product-price">
                    {hasDiscount ? (
                        <>
                            <span className="old-price">{Number(base_price).toFixed(2)} ₽</span>
                            <span className="new-price">{Number(final_price).toFixed(2)} ₽</span>
                            <span className="discount-badge">−{discount_percent}%</span>
                        </>
                    ) : (
                        <span className="current-price">{Number(base_price).toFixed(2)} ₽</span>
                    )}
                </div>

                <div className="product-stock">
                    Остаток: <strong>{stock_label}</strong>
                    {!isOutOfStock && ` (${total_stock} шт.)`}
                </div>
            </div>
        </Link>
    );
}