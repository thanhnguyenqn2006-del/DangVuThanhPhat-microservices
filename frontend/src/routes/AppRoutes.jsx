import { Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import ClientLayout from "../layouts/ClientLayout";
import CategoryManagePage from "../pages/admin/CategoryManagePage";
import DashboardPage from "../pages/admin/DashboardPage";
import InventoryManagePage from "../pages/admin/InventoryManagePage";
import OrderManagePage from "../pages/admin/OrderManagePage";
import ProductManagePage from "../pages/admin/ProductManagePage";
import ToppingManagePage from "../pages/admin/ToppingManagePage";
import HomePage from "../pages/client/HomePage";
import OrderSuccessPage from "../pages/client/OrderSuccessPage";
import OrderTrackingPage from "../pages/client/OrderTrackingPage";
import ProductDetailPage from "../pages/client/ProductDetailPage";
import ProductListPage from "../pages/client/ProductListPage";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import ForbiddenPage from "../pages/auth/ForbiddenPage";
import ProtectedRoute from "../components/ProtectedRoute";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<ClientLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/orders" element={<OrderTrackingPage />} />
        <Route path="/order-success" element={<OrderSuccessPage />} />
      </Route>

      <Route element={<ProtectedRoute role="ADMIN" />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="categories" element={<CategoryManagePage />} />
          <Route path="products" element={<ProductManagePage />} />
          <Route path="toppings" element={<ToppingManagePage />} />
          <Route path="orders" element={<OrderManagePage />} />
          <Route path="inventory" element={<InventoryManagePage />} />
        </Route>
      </Route>

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forbidden" element={<ForbiddenPage />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
