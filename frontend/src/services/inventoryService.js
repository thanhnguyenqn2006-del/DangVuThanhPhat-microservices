import { inventoryApi } from "./api";

export const inventoryService = {
  getAllIngredients: async () => {
    const response = await inventoryApi.get("/ingredients");
    return response.data;
  },
  getLowStock: async () => {
    const response = await inventoryApi.get("/ingredients/low-stock");
    return response.data;
  },
  createIngredient: async (data) => {
    const response = await inventoryApi.post("/ingredients", data);
    return response.data;
  },
  updateIngredient: async (id, data) => {
    const response = await inventoryApi.put(`/ingredients/${id}`, data);
    return response.data;
  },
  removeIngredient: async (id) => {
    await inventoryApi.delete(`/ingredients/${id}`);
  },
  getAllTransactions: async () => {
    const response = await inventoryApi.get("/stock-transactions");
    return response.data;
  },
  createTransaction: async (data) => {
    const response = await inventoryApi.post("/stock-transactions", data);
    return response.data;
  },
};

