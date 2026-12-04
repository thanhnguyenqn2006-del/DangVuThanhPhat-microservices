import { productApi } from "./api";

export const toppingService = {
  getAll: async () => {
    const response = await productApi.get("/toppings");
    return response.data;
  },
  getById: async (id) => {
    const response = await productApi.get(`/toppings/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await productApi.post("/toppings", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await productApi.put(`/toppings/${id}`, data);
    return response.data;
  },
  remove: async (id) => {
    await productApi.delete(`/toppings/${id}`);
  },
};
