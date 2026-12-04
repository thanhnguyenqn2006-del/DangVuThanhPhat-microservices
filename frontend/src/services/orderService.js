import { orderApi } from "./api";

export const orderService = {
  getAll: async () => {
    const response = await orderApi.get("/orders");
    return response.data;
  },
  getById: async (id) => {
    const response = await orderApi.get(`/orders/${id}`);
    return response.data;
  },
  getByCode: async (orderCode) => {
    const response = await orderApi.get(`/orders/code/${orderCode}`);
    return response.data;
  },
  create: async (data) => {
    const response = await orderApi.post("/orders", data);
    return response.data;
  },
  updateStatus: async (id, payload) => {
    const response = await orderApi.patch(`/orders/${id}/status`, payload);
    return response.data;
  },
  remove: async (id) => {
    await orderApi.delete(`/orders/${id}`);
  },
};
