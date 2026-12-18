import axios from "axios";

// Kết nối Product Service (Port 8081)
export const productApi = axios.create({
  baseURL: import.meta.env.VITE_PRODUCT_API_URL || "http://localhost:8081/api",
  timeout: 10000,
});

// Kết nối Order Service (Port 8082)
export const orderApi = axios.create({
  baseURL: import.meta.env.VITE_ORDER_API_URL || "http://localhost:8082/api",
  timeout: 10000,
});

// Kết nối Inventory Service (Port 8083)
export const inventoryApi = axios.create({
  baseURL: import.meta.env.VITE_INVENTORY_API_URL || "http://localhost:8083/api",
  timeout: 10000,
});

// Kết nối Auth Service (Port 8084)
export const authApi = axios.create({
  baseURL: import.meta.env.VITE_AUTH_API_URL || "http://localhost:8084/api",
  timeout: 10000,
});

const attachToken = (config) => {
  try {
    const stored = JSON.parse(localStorage.getItem("milk_tea_auth"));
    if (stored?.token) {
      config.headers.Authorization = `Bearer ${stored.token}`;
    }
  } catch {
    // Không gửi Authorization nếu dữ liệu localStorage không hợp lệ.
  }
  return config;
};

[
  authApi,
  productApi,
  orderApi,
  inventoryApi
].forEach((client) => {
  client.interceptors.request.use(attachToken);
});

