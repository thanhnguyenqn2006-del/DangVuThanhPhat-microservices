import { productApi } from "./api";

export const categoryService = {
  getAll: async () => {
    const response = await productApi.get("/categories");
    return response.data;
  },
  getById: async (id) => {
    const response = await productApi.get(`/categories/${id}`);
    return response.data;
  },
};

