import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Layout from './components/Layout/Layout';
import LoginPage from './pages/LoginPage';
import CatalogPage from './pages/CatalogPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage from './pages/CartPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailsPage from './pages/OrderDetailsPage';
import ProtectedRoute from './components/ProtectedRoute';

import ProductsAdminPage from './pages/admin/ProductsAdminPage';
import ProductFormPage from './pages/admin/ProductFormPage';
import OrdersAdminPage from './pages/admin/OrdersAdminPage';
import OrderFormPage from './pages/admin/OrderFormPage';

function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path="/login" element={<LoginPage />} />

                        <Route path="/" element={<Layout />}>
                            <Route index element={<CatalogPage />} />
                            <Route path="product/:id" element={<ProductDetailsPage />} />
                            <Route path="cart" element={<CartPage />} />

                            <Route
                                path="orders"
                                element={
                                    <ProtectedRoute roles={['Manager', 'Admin', 'Client']}>
                                        <OrdersPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="orders/:id"
                                element={
                                    <ProtectedRoute roles={['Manager', 'Admin', 'Client']}>
                                        <OrderDetailsPage />
                                    </ProtectedRoute>
                                }
                            />

                            <Route
                                path="admin/products"
                                element={
                                    <ProtectedRoute roles={['Admin']}>
                                        <ProductsAdminPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="admin/products/create"
                                element={
                                    <ProtectedRoute roles={['Admin']}>
                                        <ProductFormPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="admin/products/edit/:id"
                                element={
                                    <ProtectedRoute roles={['Admin']}>
                                        <ProductFormPage />
                                    </ProtectedRoute>
                                }
                            />

                            <Route
                                path="admin/orders"
                                element={
                                    <ProtectedRoute roles={['Admin']}>
                                        <OrdersAdminPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="admin/orders/create"
                                element={
                                    <ProtectedRoute roles={['Admin']}>
                                        <OrderFormPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="admin/orders/edit/:id"
                                element={
                                    <ProtectedRoute roles={['Admin']}>
                                        <OrderFormPage />
                                    </ProtectedRoute>
                                }
                            />
                        </Route>

                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </BrowserRouter>

                <ToastContainer position="top-right" autoClose={3000} />
            </CartProvider>
        </AuthProvider>
    );
}

export default App;