import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createProduct } from "../services/api";
import "./AddProduct.css";

function AddProduct() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    inStock: true,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      await createProduct(formData);

      alert("Product Added Successfully");

      navigate("/");
    } catch (error) {
      console.error(error);
      alert("Failed to add product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="form-card">

        <div className="form-header">
          <h1>Add Product</h1>
          <p>Create a new product for your inventory.</p>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="field">
            <label>Product Name</label>

            <input
              type="text"
              name="name"
              placeholder="Enter product name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="field">
            <label>Price</label>

            <input
              type="number"
              name="price"
              placeholder="Enter product price"
              value={formData.price}
              onChange={handleChange}
              required
            />
          </div>

          <div className="checkbox-field">
            <input
              type="checkbox"
              id="stock"
              name="inStock"
              checked={formData.inStock}
              onChange={handleChange}
            />

            <label htmlFor="stock">
              Product is available in stock
            </label>
          </div>

          <button
            className="save-btn"
            type="submit"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Product"}
          </button>

        </form>

      </div>
    </div>
  );
}

export default AddProduct;