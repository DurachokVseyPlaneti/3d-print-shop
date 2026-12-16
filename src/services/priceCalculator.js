export function calcFinalPrice(basePrice, discountPercent = 0) {
    const base = Number(basePrice) || 0;
    const discount = Number(discountPercent) || 0;
    return Math.round(base * (1 - discount / 100) * 100) / 100;
}

export const PriceCalculator = {
    finalPrice(basePrice, discountPercent = 0) {
        return calcFinalPrice(basePrice, discountPercent);
    },

    lineTotal(basePrice, discountPercent, quantity) {
        return this.finalPrice(basePrice, discountPercent) * (Number(quantity) || 0);
    },

    isHighDiscount(discountPercent) {
        return Number(discountPercent) > 15;
    },

    isOutOfStock(totalStock) {
        return Number(totalStock) <= 0;
    },

    stockLabel(totalStock) {
        const n = Number(totalStock) || 0;
        if (n > 5) return 'много';
        if (n > 0) return 'мало';
        return 'нет';
    },
};

export default PriceCalculator;