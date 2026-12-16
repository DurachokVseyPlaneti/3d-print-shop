export function formatPrice(value) {
    const n = Number(value);
    if (Number.isNaN(n)) return '0.00 ₽';
    return `${n.toFixed(2)} ₽`;
}

export function stockLabel(qty) {
    if (qty > 5) return 'много';
    if (qty > 0) return 'мало';
    return 'нет';
}

export function calcFinalPrice(basePrice, discountPercent = 0) {
    return Math.round(Number(basePrice) * (1 - Number(discountPercent) / 100) * 100) / 100;
}

export function readJson(key, fallback = null) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}