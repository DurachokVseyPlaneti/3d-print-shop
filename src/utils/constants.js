export const ROLES = {
    CLIENT: 'Client',
    MANAGER: 'Manager',
    ADMIN: 'Admin',
};

export const ORDER_STATUSES = [
    'Новый',
    'В очереди на печать',
    'Печатается',
    'Постобработка',
    'Готов к выдаче',
    'Выдан',
    'Отменён',
];

export const UI = {
    HIGH_DISCOUNT_BG: '#2E8B57',
    FALLBACK_IMAGE: '/images/picture.png',
};

export const ROUTES = {
    HOME: '/',
    LOGIN: '/login',
    CART: '/cart',
    ORDERS: '/orders',
    PRODUCT: (id) => `/product/${id}`,
    ADMIN_PRODUCTS: '/admin/products',
    ADMIN_PRODUCT_CREATE: '/admin/products/create',
    ADMIN_PRODUCT_EDIT: (id) => `/admin/products/edit/${id}`,
    ADMIN_ORDERS: '/admin/orders',
};