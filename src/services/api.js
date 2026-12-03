import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:3000",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token automatically
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Get all products with pagination and search
export const getProducts = (page = 1, limit = 5, search = "") =>
  API.get("/products", {
    params: {
      page,
      limit,
      search,
    },
  });

// Get product by ID
export const getProductById = (id) =>
  API.get(`/products/${id}`);

// Create product
export const createProduct = (data) =>
  API.post("/products", data);

// Update product
export const updateProduct = (id, data) =>
  API.put(`/products/${id}`, data);

// Delete product
export const deleteProduct = (id) =>
  API.delete(`/products/${id}`);

export default API;