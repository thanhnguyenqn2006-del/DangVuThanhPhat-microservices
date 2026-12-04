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
};

