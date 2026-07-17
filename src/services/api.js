import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:3000",
  headers: {
    "Content-Type": "application/json",
  },
});

// Get all products
export const getProducts = () => API.get("/products");

// Get single product by ID
export const getProductById = (id) => API.get(`/products/${id}`);

// Create new product
export const createProduct = (productData) =>
  API.post("/products", productData);

// Update product
export const updateProduct = (id, productData) =>
  API.put(`/products/${id}`, productData);

// Delete product
export const deleteProduct = (id) =>
  API.delete(`/products/${id}`);

export default API;